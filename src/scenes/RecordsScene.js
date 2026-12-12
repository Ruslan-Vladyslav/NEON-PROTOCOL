import difficulties from "../data/difficulties.js";
import SaveSystem from "../systems/SaveSystem.js";
import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton,
    formatTime
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class RecordsScene extends Phaser.Scene {
    constructor() {
        super("RecordsScene");
    }

    create() {
        const { width, height } = this.scale;
        drawTechBackground(this, 0xffdd33);

        createPanel(this, width / 2, height / 2, 820, 466, {
            fillColor: 0x08101f,
            fillAlpha: 0.94,
            borderColor: 0xffdd33,
            accentColor: 0x00eaff,
            depth: 5
        });

        this.add.text(width / 2, 68, "COMBAT RECORDS // HALL OF FAME", {
            fontFamily: UI_FONT,
            fontSize: "26px",
            fontStyle: "bold",
            color: "#ffdd33"
        }).setOrigin(0.5).setDepth(10);

        const records = SaveSystem.loadRecords();
        const overallBest = SaveSystem.getHighScore();

        this.add.text(width / 2, 96, `ALL-TIME BEST SCORE: ${overallBest}`, {
            fontFamily: MONO_FONT,
            fontSize: "13px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        this.add.text(105, 130, "РЕКОРДИ ЗА СКЛАДНІСТЮ", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#ff9b42"
        }).setDepth(10);

        difficulties.forEach((diff, i) => {
            const y = 166 + i * 48;
            const rec = records.bestByDifficulty[diff.id];
            this.add.rectangle(240, y, 270, 38, 0x0c1930, 0.9)
                .setStrokeStyle(1.5, diff.color, 0.7)
                .setDepth(8);

            this.add.text(118, y - 7, diff.name, {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: diff.colorHex
            }).setOrigin(0, 0.5).setDepth(10);

            this.add.text(118, y + 9, rec ? `${rec.victory ? "CLEARED" : rec.sector} • ${rec.kills} KILLS` : "NO RUNS YET", {
                fontFamily: MONO_FONT,
                fontSize: "10px",
                color: "#8fa7c7"
            }).setOrigin(0, 0.5).setDepth(10);

            this.add.text(364, y, rec ? `${rec.score}` : "0", {
                fontFamily: MONO_FONT,
                fontSize: "15px",
                fontStyle: "bold",
                color: rec ? "#ffffff" : "#4f627d"
            }).setOrigin(1, 0.5).setDepth(10);
        });

        this.add.text(412, 130, "ТОП ЗБЕРЕЖЕНИХ ЗАБІГІВ", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#d66bff"
        }).setDepth(10);

        if (records.history.length === 0) {
            this.add.text(625, 250, "Немає завершених забігів.\nПочніть гру та встановіть рекорд!", {
                fontFamily: UI_FONT,
                fontSize: "14px",
                color: "#768dad",
                align: "center"
            }).setOrigin(0.5).setDepth(10);
        } else {
            records.history.slice(0, 7).forEach((run, idx) => {
                const y = 162 + idx * 36;
                const statusCol = run.victory ? "#44ff88" : "#ff5577";
                const statusTag = run.victory ? "WIN" : "KIA";

                this.add.rectangle(630, y, 435, 30, 0x0b172c, 0.85)
                    .setStrokeStyle(1, 0x203a5e)
                    .setDepth(8);

                this.add.text(422, y, `#${idx + 1}`, {
                    fontFamily: MONO_FONT,
                    fontSize: "12px",
                    fontStyle: "bold",
                    color: idx === 0 ? "#ffdd33" : "#89a3c4"
                }).setOrigin(0, 0.5).setDepth(10);

                this.add.text(452, y, statusTag, {
                    fontFamily: MONO_FONT,
                    fontSize: "11px",
                    fontStyle: "bold",
                    color: statusCol
                }).setOrigin(0, 0.5).setDepth(10);

                this.add.text(488, y, `${run.difficultyName} | ${run.weaponName}`, {
                    fontFamily: MONO_FONT,
                    fontSize: "11px",
                    color: "#cfe0f5"
                }).setOrigin(0, 0.5).setDepth(10);

                this.add.text(838, y, `${run.score} pts (${formatTime(run.elapsedTime)})`, {
                    fontFamily: MONO_FONT,
                    fontSize: "11px",
                    fontStyle: "bold",
                    color: "#ffffff"
                }).setOrigin(1, 0.5).setDepth(10);
            });
        }

        createNeonButton(this, width / 2, 456, "BACK TO MENU", () => {
            this.scene.start("MenuScene");
        }, { width: 220, height: 38, accent: 0x00eaff, depth: 12 });

        this.time.delayedCall(150, () => {
            this.input.keyboard.once("keydown-ESC", () => this.scene.start("MenuScene"));
        });
    }
}
