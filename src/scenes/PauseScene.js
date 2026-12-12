import audioManager from "../systems/AudioManager.js";
import SaveSystem from "../systems/SaveSystem.js";
import {
    UI_FONT,
    MONO_FONT,
    createPanel,
    createNeonButton,
    formatTime
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class PauseScene extends Phaser.Scene {
    constructor() {
        super("PauseScene");
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;
        const gameScene = this.scene.get("GameScene");
        const player = gameScene?.player;

        this.add.rectangle(width / 2, height / 2, width, height, 0x040710, 0.8)
            .setInteractive()
            .setDepth(1);

        createPanel(this, width / 2, height / 2, 480, 462, {
            fillColor: 0x081020,
            fillAlpha: 0.96,
            borderColor: 0x00eaff,
            accentColor: 0xff9b42,
            depth: 5
        });

        this.add.text(width / 2, 72, "SYSTEM PAUSED", {
            fontFamily: UI_FONT,
            fontSize: "26px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        const levelName = gameScene?.levelConfig?.name || "SECTOR";
        const diffName = gameScene?.difficulty?.name || "OPERATIVE";
        const totalWaves = gameScene?.wavesTotal || 4;
        const roomTag = gameScene?.roomIndex === 2 ? "B" : "A";
        const waveText = gameScene?.bossActive ? "BOSS FIGHT" : `RM ${roomTag} • ${gameScene?.wave || 1}/${totalWaves}`;
        const hpText = player ? `${Math.ceil(player.health)} / ${player.maxHealth}` : "--";
        const scoreText = player ? `${player.score}` : "0";
        const weaponName = player?.getCurrentWeapon?.()?.name || "PULSE SMG";
        const timeText = gameScene ? formatTime(gameScene.elapsedTime) : "00:00";

        this.add.rectangle(width / 2, 132, 420, 66, 0x0b1930, 0.9)
            .setStrokeStyle(1, 0x1d476b)
            .setDepth(8);

        this.add.text(
            width / 2,
            116,
            `${levelName} (${diffName})  |  WAVE: ${waveText}`,
            {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: "#ff9b42"
            }
        ).setOrigin(0.5).setDepth(10);

        this.add.text(
            width / 2,
            135,
            `HP: ${hpText}  •  SCORE: ${scoreText}  •  TIME: ${timeText}`,
            {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                color: "#d4e4f7"
            }
        ).setOrigin(0.5).setDepth(10);

        this.add.text(
            width / 2,
            153,
            `WEAPON: ${weaponName}  •  CREDITS: ${player?.credits ?? 0} CR`,
            {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                color: "#89b4e0"
            }
        ).setOrigin(0.5).setDepth(10);

        const resumeGame = () => {
            this.scene.stop();
            this.scene.resume("GameScene");
        };

        const btnY = 198;
        const gap = 44;

        createNeonButton(this, width / 2, btnY, "RESUME", resumeGame, {
            width: 260,
            height: 36,
            accent: 0x44ff88,
            depth: 12
        });

        createNeonButton(this, width / 2, btnY + gap, "RESTART SECTOR (WAVE 1)", () => {
            const checkpoint = SaveSystem.loadSectorCheckpoint();
            this.scene.stop();
            this.scene.stop("GameScene");
            if (checkpoint) {
                this.registry.set("difficultyId", checkpoint.difficultyId);
                this.registry.set("currentLevel", checkpoint.currentLevel);
                this.registry.set("savedRun", { ...checkpoint, isSectorRestart: true });
            } else {
                this.registry.set("currentLevel", gameScene?.currentLevel || 1);
                this.registry.set("savedRun", null);
            }
            this.scene.start("GameScene");
        }, { width: 260, height: 36, accent: 0x00eaff, depth: 12 });

        createNeonButton(this, width / 2, btnY + gap * 2, "BONUSES & STATS", () => {
            this.scene.stop();
            this.scene.launch("BonusesScene", { returnTo: "PauseScene" });
            this.scene.bringToTop("BonusesScene");
        }, { width: 260, height: 36, accent: 0xd66bff, depth: 12 });

        createNeonButton(this, width / 2, btnY + gap * 3, "SETTINGS & KEYS", () => {
            this.scene.stop();
            this.scene.launch("SettingsScene", { returnTo: "PauseScene", overlay: true });
            this.scene.bringToTop("SettingsScene");
        }, { width: 260, height: 36, accent: 0xff9b42, depth: 12 });

        createNeonButton(this, width / 2, btnY + gap * 4, "HOW TO PLAY", () => {
            this.scene.stop();
            this.scene.launch("HowToPlayScene", { returnTo: "PauseScene", overlay: true });
            this.scene.bringToTop("HowToPlayScene");
        }, { width: 260, height: 36, accent: 0x00eaff, depth: 12 });

        createNeonButton(this, width / 2, btnY + gap * 5, "MAIN MENU", () => {
            if (gameScene?.saveCurrentProgress) {
                gameScene.saveCurrentProgress();
            }
            audioManager.stopMusic();
            this.scene.stop();
            this.scene.stop("GameScene");
            this.scene.start("MenuScene");
        }, { width: 260, height: 36, accent: 0xff4466, depth: 12 });

        const kb = SaveSystem.loadKeybinds();
        this.time.delayedCall(150, () => {
            this.input.keyboard.once("keydown-ESC", resumeGame);
            if (kb.pause !== "ESC") {
                this.input.keyboard.once(`keydown-${kb.pause}`, resumeGame);
            }
        });
    }
}
