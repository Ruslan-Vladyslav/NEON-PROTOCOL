import SaveSystem from "../systems/SaveSystem.js";
import audioManager from "../systems/AudioManager.js";
import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

const SUITS = [
    { key: "player_body_1", label: "COBALT MK-I", color: 0x00eaff },
    { key: "player_body_2", label: "CRIMSON V2", color: 0xff4466 },
    { key: "player_body_3", label: "SOLAR EXO", color: 0xff9b42 }
];

const HEADS = [
    { key: "player_head_1", label: "CYBER VISOR" },
    { key: "player_head_5", label: "STRIKER" },
    { key: "player_head_6", label: "STEALTH OPS" },
    { key: "player_head_8", label: "CRIMSON HELM" },
    { key: "player_head_10", label: "GOLD RECON" }
];

const ACCENTS = [
    { color: 0x00eaff, hex: "#00eaff", label: "CYAN" },
    { color: 0x44ff88, hex: "#44ff88", label: "EMERALD" },
    { color: 0xff9b42, hex: "#ff9b42", label: "AMBER" },
    { color: 0xd66bff, hex: "#d66bff", label: "VIOLET" },
    { color: 0xff3355, hex: "#ff3355", label: "CRIMSON" }
];

export default class CustomizeScene extends Phaser.Scene {
    constructor() {
        super("CustomizeScene");
    }

    init() {
        this.custom = SaveSystem.loadCustomization();
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;

        drawTechBackground(this, this.custom.accentColor);

        createPanel(this, width / 2, height / 2, 810, 466, {
            fillColor: 0x08101f,
            fillAlpha: 0.95,
            borderColor: 0x00eaff,
            accentColor: 0xd66bff,
            depth: 5
        });

        this.add.text(width / 2, 66, "OPERATOR CUSTOMIZATION", {
            fontFamily: UI_FONT,
            fontSize: "26px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        this.add.text(width / 2, 94, "Налаштуйте броню, шолом та колір неонового шлейфу оператора", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            color: "#8fa7c7"
        }).setOrigin(0.5).setDepth(10);

        createPanel(this, 240, 265, 220, 270, {
            fillColor: 0x0a172e,
            fillAlpha: 0.92,
            borderColor: 0x1e4a6b,
            accentColor: 0x00eaff,
            depth: 8
        });

        this.previewRing = this.add.circle(240, 245, 58, this.custom.accentColor, 0.14)
            .setStrokeStyle(2, this.custom.accentColor, 0.9)
            .setDepth(10);

        this.previewWeapon = this.add.sprite(240 + 14, 245 + 32, "weapon_attach_1")
            .setScale(4.2)
            .setDepth(11);

        this.previewBody = this.add.sprite(240, 245, this.custom.bodyKey)
            .setScale(4.2)
            .setDepth(12);

        this.previewHead = this.add.sprite(240, 245 - 10, this.custom.headKey)
            .setScale(4.2)
            .setDepth(13);

        this.previewLabel = this.add.text(240, 368, "", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#e6f4ff",
            align: "center"
        }).setOrigin(0.5).setDepth(12);

        this.add.text(392, 136, "1. БРОНЕКОСТЮМ", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#ff9b42"
        }).setDepth(10);

        this.suitBtns = SUITS.map((suit, idx) => {
            return createNeonButton(this, 466 + idx * 144, 174, suit.label, () => {
                this.custom.bodyKey = suit.key;
                this.saveAndRefresh();
            }, { width: 134, height: 34, accent: suit.color, fontSize: "11px", depth: 12 });
        });

        this.add.text(392, 214, "2. ШОЛОМ / ГОЛОВА", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setDepth(10);

        this.headBtns = HEADS.map((head, idx) => {
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            return createNeonButton(this, 466 + col * 144, 252 + row * 40, head.label, () => {
                this.custom.headKey = head.key;
                this.saveAndRefresh();
            }, { width: 134, height: 32, accent: 0x00eaff, fontSize: "10px", depth: 12 });
        });

        this.add.text(392, 330, "3. КОЛІР НЕОНОВОГО ШЛЕЙФУ", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#d66bff"
        }).setDepth(10);

        this.accentBtns = ACCENTS.map((acc, idx) => {
            return createNeonButton(this, 434 + idx * 88, 368, acc.label, () => {
                this.custom.accentColor = acc.color;
                this.custom.accentHex = acc.hex;
                this.saveAndRefresh();
            }, { width: 82, height: 32, accent: acc.color, fontSize: "10px", depth: 12 });
        });

        this.refreshPreview();

        createNeonButton(this, width / 2, 456, "SAVE & BACK TO MENU", () => {
            this.scene.start("MenuScene");
        }, { width: 250, height: 38, accent: 0x44ff88, depth: 12 });

        this.time.delayedCall(150, () => {
            this.input.keyboard.once("keydown-ESC", () => this.scene.start("MenuScene"));
        });
    }

    saveAndRefresh() {
        SaveSystem.saveCustomization(this.custom);
        audioManager.playUpgradeSelect(this);
        this.refreshPreview();
    }

    refreshPreview() {
        this.previewBody.setTexture(this.custom.bodyKey);
        this.previewHead.setTexture(this.custom.headKey);
        this.previewRing.setFillStyle(this.custom.accentColor, 0.14);
        this.previewRing.setStrokeStyle(2, this.custom.accentColor, 0.95);

        const suitObj = SUITS.find(s => s.key === this.custom.bodyKey) || SUITS[0];
        const headObj = HEADS.find(h => h.key === this.custom.headKey) || HEADS[0];
        this.previewLabel.setText(`${suitObj.label}\n${headObj.label}`);

        SUITS.forEach((s, i) => {
            const active = s.key === this.custom.bodyKey;
            this.suitBtns[i].bg.setFillStyle(active ? 0x123a54 : 0x091d32, 0.96);
            this.suitBtns[i].labelText.setColor(active ? "#ffffff" : "#89b4d8");
        });

        HEADS.forEach((h, i) => {
            const active = h.key === this.custom.headKey;
            this.headBtns[i].bg.setFillStyle(active ? 0x123a54 : 0x091d32, 0.96);
            this.headBtns[i].labelText.setColor(active ? "#ffffff" : "#00eaff");
        });

        ACCENTS.forEach((a, i) => {
            const active = a.color === this.custom.accentColor;
            this.accentBtns[i].bg.setFillStyle(active ? 0x1a2c44 : 0x091d32, 0.96);
            this.accentBtns[i].labelText.setColor(active ? "#ffffff" : a.hex);
        });
    }
}
