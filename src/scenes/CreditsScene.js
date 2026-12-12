import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class CreditsScene extends Phaser.Scene {
    constructor() {
        super("CreditsScene");
    }

    create() {
        const { width, height } = this.scale;

        drawTechBackground(this, 0xd66bff);

        createPanel(this, width / 2, height / 2, 600, 410, {
            fillColor: 0x08101f,
            fillAlpha: 0.94,
            borderColor: 0xd66bff,
            accentColor: 0x00eaff,
            depth: 5
        });

        this.add.text(width / 2, 102, "CREDITS", {
            fontFamily: UI_FONT,
            fontSize: "28px",
            fontStyle: "bold",
            color: "#d66bff"
        }).setOrigin(0.5).setDepth(10);

        const blocks = [
            ["PROJECT", "NEON PROTOCOL — Top-Down Survival Roguelite"],
            ["ENGINE", "Phaser 3.90 (Arcade Physics & Web Audio)"],
            ["STATION TILES & PROPS", "Slopbot Pixel Quest — Sci-Fi Station Interiors"],
            ["CHARACTERS, ROBOTS & AUDIO", "Pixel-boy — Superpowers Top-Down Shooter Pack"],
            ["EFFECTS & ORBS", "Murphy's Dad — Sci-Fi Facility Asset Pack"]
        ];

        blocks.forEach(([title, value], idx) => {
            const y = 160 + idx * 46;
            this.add.text(width / 2, y, title, {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                fontStyle: "bold",
                color: "#ff9b42",
                letterSpacing: 2
            }).setOrigin(0.5).setDepth(10);

            this.add.text(width / 2, y + 17, value, {
                fontFamily: UI_FONT,
                fontSize: "14px",
                color: "#dce8f8"
            }).setOrigin(0.5).setDepth(10);
        });

        createNeonButton(this, width / 2, 428, "BACK TO MENU", () => {
            this.scene.start("MenuScene");
        }, { width: 220, height: 38, accent: 0x00eaff, depth: 12 });

        this.input.keyboard.once("keydown-ESC", () => {
            this.scene.start("MenuScene");
        });
    }
}
