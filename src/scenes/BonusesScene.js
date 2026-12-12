import upgrades from "../data/upgrades.js";
import weapons, { experimentalPerks, waveBuffs } from "../data/weapons.js";
import SaveSystem from "../systems/SaveSystem.js";
import {
    UI_FONT,
    MONO_FONT,
    createPanel,
    createNeonButton
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class BonusesScene extends Phaser.Scene {
    constructor() {
        super("BonusesScene");
    }

    init(data) {
        this.returnTo = data?.returnTo || null;
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;
        const gameScene = this.scene.get("GameScene");
        const player = gameScene?.player;

        this.add.rectangle(width / 2, height / 2, width, height, 0x040710, 0.86)
            .setInteractive()
            .setDepth(1);

        createPanel(this, width / 2, height / 2, 790, 456, {
            fillColor: 0x081020,
            fillAlpha: 0.96,
            borderColor: 0xd66bff,
            accentColor: 0x00eaff,
            depth: 5
        });

        this.add.text(width / 2, 72, "OPERATOR BONUSES & LOADOUT", {
            fontFamily: UI_FONT,
            fontSize: "25px",
            fontStyle: "bold",
            color: "#d66bff"
        }).setOrigin(0.5).setDepth(10);

        if (player) {
            const weapon = player.getCurrentWeapon();
            const gren = player.getCurrentGrenade();
            const effCrit = Math.round(Math.min(0.85, player.critChance + (weapon.critBonus ?? 0)) * 100);
            const dashSec = (player.getEffectiveDashCooldown() / 1000).toFixed(2);

            this.add.text(122, 114, "ПОТОЧНІ ХАРАКТЕРИСТИКИ", {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: "#00eaff"
            }).setDepth(10);

            const statLines = [
                `HP / SHIELD:   ${Math.ceil(player.health)}/${player.maxHealth}  (+${Math.ceil(player.shield)} SHIELD)`,
                `WEAPON:        ${weapon.name} (DMG BASE: ${player.bulletDamage})`,
                `FIRE RATE:     ${Math.round(player.fireRate * weapon.fireRateMult)} ms`,
                `CRIT CHANCE:   ${effCrit}%`,
                `MOVE SPEED:    ${player.getEffectiveSpeed()} px/s`,
                `HP REGEN:      ${player.hpRegen} HP/s`,
                `GRENADES:      ${gren.fullName} (${player.grenades}/${player.maxGrenades})`,
                `DASH COOLDOWN: ${dashSec}s`,
                `CREDITS:       ${player.credits} CR`
            ];

            statLines.forEach((line, i) => {
                this.add.text(122, 142 + i * 24, line, {
                    fontFamily: MONO_FONT,
                    fontSize: "11px",
                    color: "#dce8f8"
                }).setDepth(10);
            });

            this.add.text(490, 114, "ВСТАНОВЛЕНІ МОДУЛІ ТА ПЕРКИ", {
                fontFamily: MONO_FONT,
                fontSize: "12px",
                fontStyle: "bold",
                color: "#ff9b42"
            }).setDepth(10);

            const counts = {};
            for (const id of player.upgrades) {
                counts[id] = (counts[id] || 0) + 1;
            }

            let yCursor = 142;
            const installedEntries = Object.entries(counts);
            if (installedEntries.length === 0) {
                this.add.text(490, yCursor, "Немає модулів підвищення рівня", {
                    fontFamily: UI_FONT,
                    fontSize: "12px",
                    color: "#768dad"
                }).setDepth(10);
                yCursor += 26;
            } else {
                for (const [id, cnt] of installedEntries) {
                    const upg = upgrades.find(u => u.id === id);
                    if (!upg) continue;
                    this.add.text(490, yCursor, `• ${upg.title} x${cnt} (${upg.badge})`, {
                        fontFamily: MONO_FONT,
                        fontSize: "11px",
                        color: upg.accentHex
                    }).setDepth(10);
                    yCursor += 22;
                }
            }

            yCursor += 10;
            this.add.text(490, yCursor, "КІБЕР-ПЕРКИ ТА БАФИ ХВИЛІ:", {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                fontStyle: "bold",
                color: "#44ff88"
            }).setDepth(10);
            yCursor += 22;

            if (player.perks.length === 0 && player.waveBuffs.length === 0) {
                this.add.text(490, yCursor, "Порожньо (купуйте у Кібер-Арсеналі)", {
                    fontFamily: UI_FONT,
                    fontSize: "11px",
                    color: "#768dad"
                }).setDepth(10);
            } else {
                for (const pid of player.perks) {
                    const p = experimentalPerks.find(x => x.id === pid);
                    if (p) {
                        this.add.text(490, yCursor, `★ ${p.title}`, {
                            fontFamily: MONO_FONT,
                            fontSize: "11px",
                            color: p.accentHex
                        }).setDepth(10);
                        yCursor += 20;
                    }
                }
                for (const bid of player.waveBuffs) {
                    const b = waveBuffs.find(x => x.id === bid);
                    if (b) {
                        this.add.text(490, yCursor, `⚡ ${b.title}`, {
                            fontFamily: MONO_FONT,
                            fontSize: "11px",
                            color: b.accentHex
                        }).setDepth(10);
                        yCursor += 20;
                    }
                }
            }

            const ownedNames = player.unlockedWeapons
                .map(id => weapons.find(w => w.id === id)?.shortName || id)
                .join("  •  ");
            this.add.text(width / 2, 396, `ЗБРОЯ В НАЯВНОСТІ: ${ownedNames}`, {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                color: "#00eaff"
            }).setOrigin(0.5).setDepth(10);
        }

        const closeOverlay = () => {
            this.scene.stop();
            if (this.returnTo) {
                this.scene.launch(this.returnTo);
                this.scene.bringToTop(this.returnTo);
            } else {
                this.scene.resume("GameScene");
            }
        };

        createNeonButton(this, width / 2, 444, "CLOSE", closeOverlay, {
            width: 200,
            height: 36,
            accent: 0x00eaff,
            depth: 12
        });

        const keybinds = SaveSystem.loadKeybinds();
        this.time.delayedCall(150, () => {
            this.input.keyboard.once("keydown-ESC", closeOverlay);
            this.input.keyboard.once(`keydown-${keybinds.bonuses}`, closeOverlay);
        });
    }
}
