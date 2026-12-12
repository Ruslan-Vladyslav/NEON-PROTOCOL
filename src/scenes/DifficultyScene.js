import difficulties from "../data/difficulties.js";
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

export default class DifficultyScene extends Phaser.Scene {
    constructor() {
        super("DifficultyScene");
    }

    init() {
        this.selectedId = SaveSystem.getSelectedDifficulty();
    }

    create() {
        const { width, height } = this.scale;
        drawTechBackground(this, 0x00eaff);

        createPanel(this, width / 2, height / 2, 780, 468, {
            fillColor: 0x08101f,
            fillAlpha: 0.94,
            borderColor: 0x00eaff,
            accentColor: 0xff9b42,
            depth: 5
        });

        this.add.text(width / 2, 68, "SELECT DIFFICULTY PROTOCOL", {
            fontFamily: UI_FONT,
            fontSize: "26px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        this.add.text(width / 2, 96, "Оберіть один із 5 рівнів складності • Рекорди зберігаються окремо", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            color: "#8fa7c7"
        }).setOrigin(0.5).setDepth(10);

        const records = SaveSystem.loadRecords();
        this.cards = [];

        difficulties.forEach((diff, index) => {
            const y = 148 + index * 58;
            const best = records.bestByDifficulty[diff.id]?.score ?? 0;

            const card = this.add.rectangle(width / 2, y, 700, 48, 0x0b172c, 0.92)
                .setStrokeStyle(2, diff.color, 0.65)
                .setInteractive({ useHandCursor: true })
                .setDepth(10);

            const bar = this.add.rectangle(width / 2 - 344, y, 6, 40, diff.color).setDepth(11);

            const title = this.add.text(width / 2 - 328, y - 9, diff.label, {
                fontFamily: MONO_FONT,
                fontSize: "14px",
                fontStyle: "bold",
                color: diff.colorHex
            }).setOrigin(0, 0.5).setDepth(11);

            const desc = this.add.text(width / 2 - 328, y + 11, diff.description, {
                fontFamily: UI_FONT,
                fontSize: "12px",
                color: "#c5d8ef"
            }).setOrigin(0, 0.5).setDepth(11);

            const statsText = this.add.text(
                width / 2 + 332,
                y - 8,
                `HP x${diff.enemyHpMult}  |  SCORE x${diff.scoreMult}`,
                {
                    fontFamily: MONO_FONT,
                    fontSize: "11px",
                    color: "#e6f2ff"
                }
            ).setOrigin(1, 0.5).setDepth(11);

            const bestText = this.add.text(
                width / 2 + 332,
                y + 11,
                `BEST: ${best}`,
                {
                    fontFamily: MONO_FONT,
                    fontSize: "11px",
                    fontStyle: "bold",
                    color: best > 0 ? "#ffdd55" : "#627896"
                }
            ).setOrigin(1, 0.5).setDepth(11);

            card.on("pointerover", () => {
                if (this.selectedId !== diff.id) {
                    card.setFillStyle(0x112545, 0.98);
                }
            });

            card.on("pointerout", () => {
                this.refreshSelection();
            });

            card.on("pointerdown", () => {
                audioManager.playButtonClick(this);
                this.selectedId = diff.id;
                SaveSystem.setSelectedDifficulty(diff.id);
                this.refreshSelection();
            });

            this.cards.push({ diff, card, bar, title, statsText, bestText });
        });

        this.refreshSelection();

        createNeonButton(this, width / 2 - 120, 456, "BACK", () => {
            this.scene.start("MenuScene");
        }, { width: 190, height: 38, accent: 0x899bb5, depth: 12 });

        createNeonButton(this, width / 2 + 120, 456, "DEPLOY MISSION", () => {
            SaveSystem.setSelectedDifficulty(this.selectedId);
            SaveSystem.clearProgress();
            SaveSystem.clearSectorCheckpoint();
            this.registry.set("difficultyId", this.selectedId);
            this.registry.set("currentLevel", 1);
            this.registry.set("savedRun", null);
            this.scene.start("GameScene");
        }, { width: 220, height: 38, accent: 0x44ff88, depth: 12 });

        this.time.delayedCall(150, () => {
            this.input.keyboard.once("keydown-ESC", () => this.scene.start("MenuScene"));
        });
    }

    refreshSelection() {
        for (const item of this.cards) {
            const isSelected = item.diff.id === this.selectedId;
            item.card.setFillStyle(isSelected ? 0x132b4d : 0x0b172c, isSelected ? 0.98 : 0.88);
            item.card.setStrokeStyle(isSelected ? 2.5 : 1.5, item.diff.color, isSelected ? 1 : 0.45);
            item.bar.setAlpha(isSelected ? 1 : 0.45);
        }
    }
}
