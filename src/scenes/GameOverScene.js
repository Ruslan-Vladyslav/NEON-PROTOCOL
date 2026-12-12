import SaveSystem from "../systems/SaveSystem.js";
import audioManager from "../systems/AudioManager.js";
import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton,
    formatTime
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class GameOverScene extends Phaser.Scene {
    constructor() {
        super("GameOverScene");
    }

    init(data) {
        this.finalScore = data?.score ?? 0;
        this.highScore = data?.highScore ?? this.finalScore;
        this.diffBest = data?.diffBest ?? this.finalScore;
        this.isNewRecord = Boolean(data?.isNewRecord);
        this.difficultyName = data?.difficultyName ?? "OPERATIVE";
        this.kills = data?.kills ?? 0;
        this.elapsedTime = data?.elapsedTime ?? 0;
        this.sector = data?.sector ?? "RESEARCH LAB";
        this.wave = data?.wave ?? "1/4";
    }

    create() {
        const { width, height } = this.scale;

        drawTechBackground(this, 0xff3355);

        createPanel(this, width / 2, height / 2, 560, 424, {
            fillColor: 0x0b0d1b,
            fillAlpha: 0.94,
            borderColor: 0xff3355,
            accentColor: 0xff9b42,
            depth: 5
        });

        this.add.text(width / 2, 100, "GAME OVER", {
            fontFamily: UI_FONT,
            fontSize: "40px",
            fontStyle: "bold",
            color: "#ff3355"
        }).setOrigin(0.5).setDepth(10);

        const sub = this.isNewRecord
            ? `NEW ${this.difficultyName} RECORD! // OPERATOR OFFLINE`
            : `SYSTEM FAILURE // DIFFICULTY: ${this.difficultyName}`;

        this.add.text(width / 2, 140, sub, {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: this.isNewRecord ? "#ffdd33" : "#ff9b42",
            letterSpacing: 1
        }).setOrigin(0.5).setDepth(10);

        const stats = [
            ["FINAL SCORE", `${this.finalScore}`],
            ["ROBOTS DESTROYED", `${this.kills}`],
            ["SURVIVAL TIME", formatTime(this.elapsedTime)],
            ["SECTOR / WAVE", `${this.sector} (${this.wave})`],
            [`${this.difficultyName} BEST`, `${this.diffBest}`],
            ["ALL-TIME BEST", `${this.highScore}`]
        ];

        stats.forEach(([label, val], i) => {
            const y = 184 + i * 28;
            this.add.text(width / 2 - 185, y, label, {
                fontFamily: MONO_FONT,
                fontSize: "13px",
                color: "#8fa7c7"
            }).setOrigin(0, 0.5).setDepth(10);

            this.add.text(width / 2 + 185, y, val, {
                fontFamily: MONO_FONT,
                fontSize: "14px",
                fontStyle: "bold",
                color: "#ffffff"
            }).setOrigin(1, 0.5).setDepth(10);
        });

        const checkpoint = SaveSystem.loadSectorCheckpoint();

        createNeonButton(this, width / 2 - 170, 398, "RESTART SECTOR", () => {
            if (checkpoint) {
                this.registry.set("difficultyId", checkpoint.difficultyId);
                this.registry.set("currentLevel", checkpoint.currentLevel);
                this.registry.set("savedRun", { ...checkpoint, isSectorRestart: true });
            } else {
                this.registry.set("currentLevel", 1);
                this.registry.set("savedRun", null);
            }
            this.scene.start("GameScene");
        }, { width: 162, height: 40, accent: 0x00eaff, fontSize: "13px", depth: 12 });

        createNeonButton(this, width / 2, 398, "NEW RUN (LVL 1)", () => {
            SaveSystem.clearProgress();
            SaveSystem.clearSectorCheckpoint();
            this.registry.set("currentLevel", 1);
            this.registry.set("savedRun", null);
            this.scene.start("GameScene");
        }, { width: 158, height: 40, accent: 0x44ff88, fontSize: "13px", depth: 12 });

        createNeonButton(this, width / 2 + 170, 398, "MAIN MENU", () => {
            audioManager.stopMusic();
            this.scene.start("MenuScene");
        }, { width: 154, height: 40, accent: 0xff9b42, fontSize: "13px", depth: 12 });
    }
}
