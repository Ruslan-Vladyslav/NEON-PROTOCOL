import SaveSystem from "../systems/SaveSystem.js";
import audioManager from "../systems/AudioManager.js";
import { getDifficultyById } from "../data/difficulties.js";
import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createNeonButton,
    createPanel
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super("MenuScene");
    }

    create() {
        const { width, height } = this.scale;

        drawTechBackground(this, 0x00eaff);

        audioManager.playMusic(this, "music_level_1");
        this.input.once("pointerdown", () => {
            if (!audioManager.currentMusic || !audioManager.currentMusic.isPlaying) {
                audioManager.playMusic(this, "music_level_1");
            }
        });

        this.add.text(width / 2, 26, "YEAR 2147 // STATION OVERRIDE PROTOCOL", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            color: "#ff9b42",
            letterSpacing: 3
        }).setOrigin(0.5).setDepth(5);

        const logoGlow = this.add.text(width / 2, 60, "NEON PROTOCOL", {
            fontFamily: UI_FONT,
            fontSize: "44px",
            fontStyle: "bold",
            color: "#005c7a"
        }).setOrigin(0.5).setDepth(4).setAlpha(0.45);

        const logo = this.add.text(width / 2, 60, "NEON PROTOCOL", {
            fontFamily: UI_FONT,
            fontSize: "42px",
            fontStyle: "bold",
            color: "#00eaff",
            stroke: "#03263a",
            strokeThickness: 6
        }).setOrigin(0.5).setDepth(5);

        this.tweens.add({
            targets: [logo, logoGlow],
            alpha: 0.88,
            duration: 1600,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });

        const selectedDiff = getDifficultyById(SaveSystem.getSelectedDifficulty());
        this.add.text(
            width / 2,
            96,
            `5 SECTORS • 20 WAVES • ${selectedDiff.name} MODE • BEST: ${SaveSystem.getHighScore()}`,
            {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                color: selectedDiff.colorHex,
                letterSpacing: 1
            }
        ).setOrigin(0.5).setDepth(5);

        const savedRun = SaveSystem.loadProgress();

        createPanel(this, width / 2, 314, 336, 384, {
            fillColor: 0x081022,
            fillAlpha: 0.92,
            borderColor: 0x00eaff,
            accentColor: 0xd66bff,
            depth: 6
        });

        const btnStartY = 154;
        const gap = 44;

        createNeonButton(this, width / 2, btnStartY, "NEW GAME", () => {
            this.scene.start("DifficultyScene");
        }, { width: 264, height: 34, accent: 0x00eaff, depth: 10 });

        const continueLabel = savedRun
            ? `CONTINUE (SECTOR 0${savedRun.currentLevel})`
            : "CONTINUE";

        createNeonButton(this, width / 2, btnStartY + gap, continueLabel, () => {
            if (!savedRun) return;
            this.registry.set("difficultyId", savedRun.difficultyId || SaveSystem.getSelectedDifficulty());
            this.registry.set("currentLevel", savedRun.currentLevel);
            this.registry.set("savedRun", savedRun);
            this.scene.start("GameScene");
        }, {
            width: 264,
            height: 34,
            accent: 0x44ff88,
            disabled: !savedRun,
            depth: 10
        });

        createNeonButton(this, width / 2, btnStartY + gap * 2, "CUSTOMIZE OPERATOR", () => {
            this.scene.start("CustomizeScene");
        }, { width: 264, height: 34, accent: 0xd66bff, depth: 10 });

        createNeonButton(this, width / 2, btnStartY + gap * 3, "RECORDS", () => {
            this.scene.start("RecordsScene");
        }, { width: 264, height: 34, accent: 0xffdd33, depth: 10 });

        createNeonButton(this, width / 2, btnStartY + gap * 4, "HOW TO PLAY", () => {
            this.scene.start("HowToPlayScene", { returnTo: "MenuScene" });
        }, { width: 264, height: 34, accent: 0x00eaff, depth: 10 });

        createNeonButton(this, width / 2, btnStartY + gap * 5, "SETTINGS & KEYS", () => {
            this.scene.start("SettingsScene", { returnTo: "MenuScene" });
        }, { width: 264, height: 34, accent: 0xff9b42, depth: 10 });

        createNeonButton(this, width / 2, btnStartY + gap * 6, "CREDITS", () => {
            this.scene.start("CreditsScene");
        }, { width: 264, height: 34, accent: 0x88aaff, depth: 10 });

        createNeonButton(this, width / 2, btnStartY + gap * 7, "EXIT", () => {
            this.showExitOverlay();
        }, { width: 264, height: 34, accent: 0xff4466, depth: 10 });

        const kb = SaveSystem.loadKeybinds();
        this.add.text(
            width / 2,
            height - 14,
            `${kb.moveUp}${kb.moveLeft}${kb.moveDown}${kb.moveRight}: MOVE • MOUSE: SHOOT • ${kb.cycleWeapon}: WEAPON • ${kb.grenade}/${kb.cycleGrenade}: GRENADE • ${kb.dash}: DASH • ${kb.bonuses}: BONUSES`,
            {
                fontFamily: MONO_FONT,
                fontSize: "10px",
                color: "#6b809e"
            }
        ).setOrigin(0.5).setDepth(5);
    }

    showExitOverlay() {
        if (this.exitModal) return;

        const { width, height } = this.scale;
        const modal = this.add.container(0, 0).setDepth(100);

        const dim = this.add.rectangle(width / 2, height / 2, width, height, 0x04070e, 0.8)
            .setInteractive();
        const panel = createPanel(this, width / 2, height / 2, 430, 195, {
            borderColor: 0xff4466,
            accentColor: 0x00eaff,
            depth: 101
        });

        const title = this.add.text(width / 2, height / 2 - 52, "SESSION TERMINATED", {
            fontFamily: UI_FONT,
            fontSize: "22px",
            fontStyle: "bold",
            color: "#ff5577"
        }).setOrigin(0.5).setDepth(102);

        const body = this.add.text(
            width / 2,
            height / 2 - 8,
            "Дякуємо за гру в NEON PROTOCOL!\nВи можете закрити вкладку браузера або повернутися в меню.",
            {
                fontFamily: UI_FONT,
                fontSize: "14px",
                color: "#c5d4ea",
                align: "center",
                lineSpacing: 5
            }
        ).setOrigin(0.5).setDepth(102);

        const backBtn = createNeonButton(this, width / 2, height / 2 + 54, "RETURN TO MENU", () => {
            modal.destroy(true);
            this.exitModal = null;
        }, { width: 200, height: 36, accent: 0x00eaff, depth: 103 });

        modal.add([dim, panel, title, body, backBtn]);
        this.exitModal = modal;

        try {
            window.close();
        } catch {
            
        }
    }
}
