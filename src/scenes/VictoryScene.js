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

export default class VictoryScene extends Phaser.Scene {
    constructor() {
        super("VictoryScene");
    }

    init(data) {
        this.finalScore = data?.score ?? 0;
        this.highScore = data?.highScore ?? this.finalScore;
        this.diffBest = data?.diffBest ?? this.finalScore;
        this.isNewRecord = Boolean(data?.isNewRecord);
        this.difficultyName = data?.difficultyName ?? "OPERATIVE";
        this.weaponName = data?.weaponName ?? "PULSE SMG";
        this.kills = data?.kills ?? 0;
        this.elapsedTime = data?.elapsedTime ?? 0;
        this.level = data?.level ?? 1;
    }

    create() {
        const { width, height } = this.scale;

        drawTechBackground(this, 0x44ff88);

        createPanel(this, width / 2, height / 2, 580, 424, {
            fillColor: 0x081322,
            fillAlpha: 0.94,
            borderColor: 0x44ff88,
            accentColor: 0x00eaff,
            depth: 5
        });

        this.add.text(width / 2, 96, "MISSION COMPLETED", {
            fontFamily: UI_FONT,
            fontSize: "36px",
            fontStyle: "bold",
            color: "#44ff88"
        }).setOrigin(0.5).setDepth(10);

        this.add.text(
            width / 2,
            136,
            this.isNewRecord
                ? `NEW ${this.difficultyName} RECORD! • ЦЕНТРАЛЬНЕ ЯДРО ВИМКНЕНО`
                : `DIFFICULTY: ${this.difficultyName} • СТАНЦІЮ ВРЯТОВАНО`,
            {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: this.isNewRecord ? "#ffdd33" : "#00eaff",
                align: "center"
            }
        ).setOrigin(0.5).setDepth(10);

        const stats = [
            ["FINAL SCORE", `${this.finalScore}`],
            ["ROBOTS DESTROYED", `${this.kills}`],
            ["COMPLETION TIME", formatTime(this.elapsedTime)],
            ["FINAL WEAPON", `${this.weaponName}`],
            ["OPERATOR LEVEL", `LVL ${this.level}`],
            [`${this.difficultyName} BEST`, `${this.diffBest}`],
            ["ALL-TIME BEST", `${this.highScore}`]
        ];

        stats.forEach(([label, val], i) => {
            const y = 178 + i * 28;
            this.add.text(width / 2 - 195, y, label, {
                fontFamily: MONO_FONT,
                fontSize: "13px",
                color: "#98b5d6"
            }).setOrigin(0, 0.5).setDepth(10);

            this.add.text(width / 2 + 195, y, val, {
                fontFamily: MONO_FONT,
                fontSize: "14px",
                fontStyle: "bold",
                color: "#ffffff"
            }).setOrigin(1, 0.5).setDepth(10);
        });

        createNeonButton(this, width / 2 - 120, 412, "NEW GAME", () => {
            SaveSystem.clearProgress();
            SaveSystem.clearSectorCheckpoint();
            this.scene.start("DifficultyScene");
        }, { width: 210, height: 42, accent: 0x44ff88, depth: 12 });

        createNeonButton(this, width / 2 + 120, 412, "MAIN MENU", () => {
            audioManager.stopMusic();
            this.scene.start("MenuScene");
        }, { width: 210, height: 42, accent: 0x00eaff, depth: 12 });
    }
}
