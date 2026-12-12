import upgrades from "../data/upgrades.js";
import audioManager from "../systems/AudioManager.js";
import { UI_FONT, MONO_FONT, createPanel } from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class UpgradeScene extends Phaser.Scene {
    constructor() {
        super("UpgradeScene");
    }

    init(data) {
        this.chosen = false;
        this.canSelect = false;
        this.playerLevel = data?.level ?? 2;
        const gameScene = this.scene.get("GameScene");
        const player = gameScene?.player;
        const available = player
            ? upgrades.filter(u => !u.isMaxed || !u.isMaxed(player))
            : upgrades;
        const pool = available.length >= 3 ? available : upgrades;
        this.choices = Phaser.Utils.Array.Shuffle([...pool]).slice(0, 3);
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;

        this.add.rectangle(width / 2, height / 2, width, height, 0x040814, 0.86)
            .setInteractive()
            .setDepth(1);

        this.add.text(width / 2, 70, `LEVEL ${this.playerLevel} REACHED`, {
            fontFamily: MONO_FONT,
            fontSize: "14px",
            fontStyle: "bold",
            color: "#ff9b42",
            letterSpacing: 3
        }).setOrigin(0.5).setDepth(10);

        this.add.text(width / 2, 104, "SELECT ONE UPGRADE MODULE", {
            fontFamily: UI_FONT,
            fontSize: "28px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        const cardW = 240;
        const cardH = 260;
        const spacing = 264;
        const startX = width / 2 - spacing;
        const cardHints = [];

        this.choices.forEach((upgrade, index) => {
            const cx = startX + index * spacing;
            const cy = 286;

            const card = createPanel(this, cx, cy, cardW, cardH, {
                fillColor: 0x0a1529,
                fillAlpha: 0.96,
                borderColor: upgrade.accent,
                accentColor: 0x00eaff,
                depth: 10
            });

            const hitArea = this.add.rectangle(0, 0, cardW, cardH, 0x000000, 0)
                .setInteractive({ useHandCursor: true });

            const keyBadge = this.add.rectangle(0, -100, 136, 24, 0x060d1a)
                .setStrokeStyle(1.5, upgrade.accent, 0.9);
            const badgeText = this.add.text(0, -100, upgrade.badge, {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: upgrade.accentHex
            }).setOrigin(0.5);

            const title = this.add.text(0, -48, upgrade.title, {
                fontFamily: UI_FONT,
                fontSize: "17px",
                fontStyle: "bold",
                color: "#ffffff",
                align: "center",
                wordWrap: { width: cardW - 28 }
            }).setOrigin(0.5);

            const desc = this.add.text(0, 20, upgrade.description, {
                fontFamily: UI_FONT,
                fontSize: "13px",
                color: "#bfd2ea",
                align: "center",
                lineSpacing: 5,
                wordWrap: { width: cardW - 32 }
            }).setOrigin(0.5);

            const selectHint = this.add.text(0, 100, "ARMING...", {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: "#5f738f"
            }).setOrigin(0.5);

            card.add([hitArea, keyBadge, badgeText, title, desc, selectHint]);
            cardHints.push({ selectHint, upgrade, index });

            hitArea.on("pointerover", () => {
                if (!this.canSelect) return;
                this.tweens.add({
                    targets: card,
                    scaleX: 1.05,
                    scaleY: 1.05,
                    duration: 100,
                    ease: "Quad.easeOut"
                });
                selectHint.setColor("#ffffff");
            });

            hitArea.on("pointerout", () => {
                this.tweens.add({
                    targets: card,
                    scaleX: 1,
                    scaleY: 1,
                    duration: 100,
                    ease: "Quad.easeOut"
                });
                selectHint.setColor(this.canSelect ? upgrade.accentHex : "#5f738f");
            });

            hitArea.on("pointerdown", () => {
                if (!this.canSelect) return;
                this.selectUpgrade(upgrade);
            });
        });

        const guardText = this.add.text(
            width / 2,
            height - 62,
            "SAFETY LOCK ACTIVE (PREVENTING ACCIDENTAL CLICK)...",
            {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                color: "#ff9b42"
            }
        ).setOrigin(0.5).setDepth(10);

        const lockBarW = 280;
        this.add.rectangle(width / 2, height - 40, lockBarW, 6, 0x0e1c33)
            .setStrokeStyle(1, 0x2a4f75)
            .setDepth(10);
        const lockFill = this.add.rectangle(width / 2 - lockBarW / 2, height - 40, 0, 4, 0x00eaff)
            .setOrigin(0, 0.5)
            .setDepth(11);

        this.tweens.add({
            targets: lockFill,
            width: lockBarW,
            duration: 650,
            ease: "Linear"
        });

        this.time.delayedCall(650, () => {
            if (this.chosen) return;
            this.canSelect = true;
            guardText.setText("MODULES READY: Click a card or press [1] [2] [3]");
            guardText.setColor("#44ff88");

            for (const item of cardHints) {
                item.selectHint.setText(`[${item.index + 1}] INSTALL`);
                item.selectHint.setColor(item.upgrade.accentHex);
            }

            this.input.keyboard.once("keydown-ONE", () => this.selectUpgrade(this.choices[0]));
            this.input.keyboard.once("keydown-TWO", () => this.selectUpgrade(this.choices[1]));
            this.input.keyboard.once("keydown-THREE", () => this.selectUpgrade(this.choices[2]));
        });
    }

    selectUpgrade(upgrade) {
        if (!upgrade || this.chosen || !this.canSelect) return;
        this.chosen = true;

        audioManager.playUpgradeSelect(this);

        const gameScene = this.scene.get("GameScene");
        if (gameScene && gameScene.applyUpgrade) {
            gameScene.applyUpgrade(upgrade);
        }

        this.scene.stop();
        this.scene.resume("GameScene");
    }
}
