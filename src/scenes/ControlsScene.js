import SaveSystem, { DEFAULT_KEYBINDS, KEYBIND_LABELS } from "../systems/SaveSystem.js";
import audioManager from "../systems/AudioManager.js";
import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

function normalizeKeyFromEvent(event) {
    if (!event) return null;
    if (event.code === "Space" || event.key === " ") return "SPACE";
    if (event.key === "Escape") return "ESC";
    if (event.key === "Tab") return "TAB";
    if (event.key === "Enter") return "ENTER";
    if (event.key === "Shift") return "SHIFT";
    if (event.key === "ArrowUp") return "UP";
    if (event.key === "ArrowDown") return "DOWN";
    if (event.key === "ArrowLeft") return "LEFT";
    if (event.key === "ArrowRight") return "RIGHT";

    const code = event.code || "";
    if (code.startsWith("Key") && code.length === 4) {
        return code.slice(3).toUpperCase();
    }
    if (code.startsWith("Digit") && code.length === 6) {
        return code.slice(5);
    }

    const upper = (event.key || "").toUpperCase();
    if (/^[A-Z0-9]$/.test(upper)) return upper;
    return null;
}

export default class ControlsScene extends Phaser.Scene {
    constructor() {
        super("ControlsScene");
    }

    init(data) {
        this.returnTo = data?.returnTo || "SettingsScene";
        this.rootReturnTo = data?.rootReturnTo || "MenuScene";
        this.isOverlay = Boolean(data?.overlay);
        this.keybinds = SaveSystem.loadKeybinds();
        this.listeningAction = null;
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;

        if (this.isOverlay) {
            this.add.rectangle(width / 2, height / 2, width, height, 0x050812, 0.9)
                .setInteractive()
                .setDepth(1);
        } else {
            drawTechBackground(this, 0x00eaff);
        }

        createPanel(this, width / 2, height / 2, 820, 474, {
            fillColor: 0x08101f,
            fillAlpha: 0.96,
            borderColor: 0x00eaff,
            accentColor: 0xff9b42,
            depth: 5
        });

        this.add.text(width / 2, 64, "KEYBINDING CONFIGURATION", {
            fontFamily: UI_FONT,
            fontSize: "25px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        this.statusText = this.add.text(
            width / 2,
            92,
            "Натисніть на дію, щоб перепризначити клавішу",
            {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                color: "#98b5d6"
            }
        ).setOrigin(0.5).setDepth(10);

        const actions = Object.keys(KEYBIND_LABELS);
        this.actionButtons = {};

        actions.forEach((actionKey, idx) => {
            const col = idx < 6 ? 0 : 1;
            const row = idx % 6;
            const baseX = col === 0 ? 114 : 498;
            const y = 136 + row * 46;

            this.add.text(baseX, y, KEYBIND_LABELS[actionKey], {
                fontFamily: UI_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: "#dce8f8"
            }).setOrigin(0, 0.5).setDepth(10);

            const btn = createNeonButton(this, baseX + 286, y, this.keybinds[actionKey], () => {
                this.startListening(actionKey);
            }, {
                width: 112,
                height: 32,
                accent: 0x00eaff,
                fontSize: "12px",
                depth: 12
            });

            this.actionButtons[actionKey] = btn;
        });

        this.keyListener = (event) => {
            if (!this.listeningAction) return;
            event.preventDefault();

            const newKey = normalizeKeyFromEvent(event);
            if (!newKey) {
                this.statusText.setText("Цю клавішу не можна використати. Оберіть іншу (A-Z, SPACE, TAB, SHIFT...).");
                this.statusText.setColor("#ff9b42");
                return;
            }

            const conflictAction = Object.keys(this.keybinds).find(
                k => k !== this.listeningAction && this.keybinds[k] === newKey
            );

            if (conflictAction) {
                audioManager.playPlayerDamage(this);
                this.statusText.setText(
                    `УВАГА: Клавіша [${newKey}] вже зайнята дією "${KEYBIND_LABELS[conflictAction]}"!`
                );
                this.statusText.setColor("#ff4466");
                return;
            }

            this.keybinds[this.listeningAction] = newKey;
            SaveSystem.saveKeybinds(this.keybinds);
            audioManager.playUpgradeSelect(this);

            this.statusText.setText(
                `Призначено [${newKey}] для "${KEYBIND_LABELS[this.listeningAction]}"`
            );
            this.statusText.setColor("#44ff88");

            this.listeningAction = null;
            this.refreshButtons();
        };

        this.input.keyboard.on("keydown", this.keyListener);

        createNeonButton(this, width / 2 - 125, 452, "RESET DEFAULTS", () => {
            this.listeningAction = null;
            this.keybinds = { ...DEFAULT_KEYBINDS };
            SaveSystem.saveKeybinds(this.keybinds);
            this.statusText.setText("Клавіші скинуто до стандартних значень");
            this.statusText.setColor("#ffdd33");
            this.refreshButtons();
        }, { width: 205, height: 38, accent: 0xff9b42, depth: 12 });

        createNeonButton(this, width / 2 + 125, 452, "BACK", () => {
            this.goBack();
        }, { width: 205, height: 38, accent: 0x00eaff, depth: 12 });

        this.events.once("shutdown", () => {
            this.input.keyboard.off("keydown", this.keyListener);
        });
    }

    startListening(actionKey) {
        this.listeningAction = actionKey;
        this.statusText.setText(`Натисніть нову клавішу для "${KEYBIND_LABELS[actionKey]}"...`);
        this.statusText.setColor("#ffdd33");
        this.refreshButtons();
    }

    refreshButtons() {
        for (const [actionKey, btn] of Object.entries(this.actionButtons)) {
            if (this.listeningAction === actionKey) {
                btn.labelText.setText("PRESS KEY...");
                btn.labelText.setColor("#ffdd33");
                btn.bg.setFillStyle(0x2e230b, 0.96);
            } else {
                btn.labelText.setText(this.keybinds[actionKey]);
                btn.labelText.setColor("#00eaff");
                btn.bg.setFillStyle(0x091d32, 0.94);
            }
        }
    }

    goBack() {
        this.listeningAction = null;
        if (this.isOverlay) {
            this.scene.stop();
            this.scene.launch(this.returnTo, { returnTo: this.rootReturnTo, overlay: true });
            this.scene.bringToTop(this.returnTo);
        } else {
            this.scene.start(this.returnTo, { returnTo: this.rootReturnTo });
        }
    }
}
