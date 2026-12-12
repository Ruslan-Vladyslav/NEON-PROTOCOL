import audioManager from "../systems/AudioManager.js";
import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class SettingsScene extends Phaser.Scene {
    constructor() {
        super("SettingsScene");
    }

    init(data) {
        this.returnTo = data?.returnTo || "MenuScene";
        this.isOverlay = Boolean(data?.overlay);
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;

        if (this.isOverlay) {
            this.add.rectangle(width / 2, height / 2, width, height, 0x050812, 0.88)
                .setInteractive()
                .setDepth(1);
        } else {
            drawTechBackground(this, 0xff9b42);
        }

        createPanel(this, width / 2, height / 2, 540, 390, {
            fillColor: 0x08101f,
            fillAlpha: 0.96,
            borderColor: 0xff9b42,
            accentColor: 0x00eaff,
            depth: 5
        });

        this.add.text(width / 2, 114, "AUDIO SETTINGS", {
            fontFamily: UI_FONT,
            fontSize: "26px",
            fontStyle: "bold",
            color: "#ff9b42"
        }).setOrigin(0.5).setDepth(10);

        this.createVolumeControl({
            y: 195,
            label: "MUSIC VOLUME",
            color: 0x00eaff,
            getValue: () => audioManager.settings.musicVolume,
            isMuted: () => audioManager.settings.musicMuted,
            onChange: (val) => audioManager.setMusicVolume(val),
            onToggleMute: () => audioManager.toggleMusicMute()
        });

        this.createVolumeControl({
            y: 285,
            label: "SFX VOLUME",
            color: 0xd66bff,
            getValue: () => audioManager.settings.sfxVolume,
            isMuted: () => audioManager.settings.sfxMuted,
            onChange: (val) => audioManager.setSfxVolume(val),
            onToggleMute: () => audioManager.toggleSfxMute()
        });

        createNeonButton(this, width / 2 - 170, 385, "TEST SFX", () => {
            audioManager.playUpgradeSelect(this);
        }, { width: 150, height: 38, accent: 0xd66bff, depth: 12 });

        createNeonButton(this, width / 2, 385, "KEYBINDS", () => {
            if (this.isOverlay) {
                this.scene.stop();
                this.scene.launch("ControlsScene", {
                    returnTo: "SettingsScene",
                    rootReturnTo: this.returnTo,
                    overlay: true
                });
                this.scene.bringToTop("ControlsScene");
            } else {
                this.scene.start("ControlsScene", {
                    returnTo: "SettingsScene",
                    rootReturnTo: this.returnTo
                });
            }
        }, { width: 150, height: 38, accent: 0x44ff88, depth: 12 });

        const goBack = () => {
            if (this.isOverlay) {
                this.scene.stop();
                this.scene.launch(this.returnTo);
                this.scene.bringToTop(this.returnTo);
            } else {
                this.scene.start(this.returnTo);
            }
        };

        createNeonButton(this, width / 2 + 170, 385, "BACK", goBack, {
            width: 150,
            height: 38,
            accent: 0x00eaff,
            depth: 12
        });

        this.time.delayedCall(150, () => {
            this.input.keyboard.once("keydown-ESC", goBack);
        });
    }

    createVolumeControl(cfg) {
        const { width } = this.scale;
        const barX = width / 2 - 40;
        const barW = 240;
        const barH = 14;
        const y = cfg.y;

        this.add.text(barX - barW / 2, y - 28, cfg.label, {
            fontFamily: MONO_FONT,
            fontSize: "13px",
            fontStyle: "bold",
            color: "#c8d8ee"
        }).setOrigin(0, 0.5).setDepth(10);

        const percentText = this.add.text(barX + barW / 2, y - 28, "", {
            fontFamily: MONO_FONT,
            fontSize: "13px",
            fontStyle: "bold",
            color: "#ffffff"
        }).setOrigin(1, 0.5).setDepth(10);

        const track = this.add.rectangle(barX, y, barW, barH, 0x0d1c33)
            .setStrokeStyle(1.5, cfg.color, 0.8)
            .setInteractive({ useHandCursor: true })
            .setDepth(10);

        const fill = this.add.rectangle(barX - barW / 2, y, barW * cfg.getValue(), barH - 4, cfg.color)
            .setOrigin(0, 0.5)
            .setDepth(11);

        const knob = this.add.circle(barX - barW / 2 + barW * cfg.getValue(), y, 9, 0xffffff)
            .setStrokeStyle(2, cfg.color)
            .setInteractive({ useHandCursor: true, draggable: true })
            .setDepth(12);

        const muteBtn = createNeonButton(this, barX + barW / 2 + 78, y, "", () => {
            cfg.onToggleMute();
            refreshUI();
        }, { width: 92, height: 30, accent: cfg.color, fontSize: "12px", depth: 12 });

        const refreshUI = () => {
            const val = cfg.getValue();
            const muted = cfg.isMuted();
            fill.width = Math.max(0, barW * val);
            fill.setAlpha(muted ? 0.25 : 1);
            knob.x = barX - barW / 2 + barW * val;
            percentText.setText(muted ? "MUTED" : `${Math.round(val * 100)}%`);
            muteBtn.labelText.setText(muted ? "UNMUTE" : "MUTE");
        };

        const updateFromPointer = (pointerX) => {
            const left = barX - barW / 2;
            const ratio = Phaser.Math.Clamp((pointerX - left) / barW, 0, 1);
            cfg.onChange(ratio);
            refreshUI();
        };

        track.on("pointerdown", (pointer) => {
            updateFromPointer(pointer.x);
        });

        this.input.setDraggable(knob);
        knob.on("drag", (pointer) => {
            updateFromPointer(pointer.x);
        });

        refreshUI();
    }
}
