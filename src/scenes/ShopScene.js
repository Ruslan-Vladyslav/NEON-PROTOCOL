import weapons, { grenadeTypes, waveBuffs, experimentalPerks } from "../data/weapons.js";
import { getDifficultyById } from "../data/difficulties.js";
import audioManager from "../systems/AudioManager.js";
import SaveSystem from "../systems/SaveSystem.js";
import {
    UI_FONT,
    MONO_FONT,
    drawTechBackground,
    createPanel,
    createNeonButton
} from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class ShopScene extends Phaser.Scene {
    constructor() {
        super("ShopScene");
    }

    init(data) {
        this.mode = data?.mode || "sector";
        this.nextLevel = data?.nextLevel ?? 2;
        this.nextWaveLabel = data?.nextWaveLabel ?? "NEXT WAVE";
        this.clearedSectorName = data?.clearedSectorName ?? "RESEARCH LAB";
        this.difficultyId = data?.difficultyId ?? "operative";
        this.difficulty = getDifficultyById(this.difficultyId);
        this.elapsedTime = data?.elapsedTime ?? 0;
        this.sectorBonus = data?.sectorBonus ?? 0;

        this.stats = {
            ...(data?.playerStats || {}),
            unlockedWeapons: [...(data?.playerStats?.unlockedWeapons || ["pulse_smg"])],
            unlockedGrenades: [...(data?.playerStats?.unlockedGrenades || ["frag"])],
            equippedGrenade: data?.playerStats?.equippedGrenade || "frag",
            perks: [...(data?.playerStats?.perks || [])],
            waveBuffs: [...(data?.playerStats?.waveBuffs || [])],
            shield: data?.playerStats?.shield ?? 0
        };

        if (this.sectorBonus > 0) {
            this.stats.credits = (this.stats.credits ?? 0) + this.sectorBonus;
        }

        const unownedPerks = experimentalPerks.filter(p => !this.stats.perks.includes(p.id));
        this.featuredPerk = unownedPerks.length > 0
            ? Phaser.Utils.Array.GetRandom(unownedPerks)
            : null;
    }

    getPrice(basePrice) {
        if (basePrice <= 0) return 0;
        return Math.round(basePrice * (this.difficulty.shopPriceMult ?? 1));
    }

    getSellPrice(weapon) {
        if (!weapon || weapon.price <= 0) return 0;
        return Math.max(15, Math.round(this.getPrice(weapon.price) * 0.55));
    }

    create() {
        this.scene.bringToTop();
        const { width, height } = this.scale;

        if (this.mode === "wave") {
            this.add.rectangle(width / 2, height / 2, width, height, 0x050914, 0.94)
                .setInteractive()
                .setDepth(0);
        } else {
            drawTechBackground(this, 0xff9b42);
        }

        const topSubtitle = this.mode === "wave"
            ? `PRE-WAVE ARMORY  •  ${this.difficulty.name} (PRICES x${this.difficulty.shopPriceMult})`
            : `${this.clearedSectorName} CLEARED  //  +${this.sectorBonus} CR  •  ${this.difficulty.name} (PRICES x${this.difficulty.shopPriceMult})`;

        this.add.text(width / 2, 20, topSubtitle, {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#44ff88",
            letterSpacing: 1
        }).setOrigin(0.5).setDepth(10);

        this.add.text(width / 2, 44, "CYBER ARMORY & TACTICAL BAY", {
            fontFamily: UI_FONT,
            fontSize: "23px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5).setDepth(10);

        this.statusBar = this.add.text(width / 2, 70, "", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#ffdd33"
        }).setOrigin(0.5).setDepth(10);

        this.add.text(44, 88, "АРСЕНАЛ ЗБРОЇ (КУПІВЛЯ, ВИБІР ТА ПРОДАЖ ЗА 55% ЦІНИ)", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#ff9b42"
        }).setDepth(10);

        this.weaponUI = [];
        const cardW = 172;
        const cardH = 166;
        const startX = 114;
        const gapX = 183;

        weapons.forEach((weapon, idx) => {
            const cx = startX + idx * gapX;
            const cy = 186;

            const panel = createPanel(this, cx, cy, cardW, cardH, {
                fillColor: 0x0a1528,
                fillAlpha: 0.94,
                borderColor: weapon.accent,
                accentColor: 0x00eaff,
                depth: 10
            });

            this.add.image(cx, cy - 54, weapon.iconKey).setScale(1.8).setDepth(12);

            this.add.text(cx, cy - 28, weapon.name, {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                fontStyle: "bold",
                color: weapon.accentHex
            }).setOrigin(0.5).setDepth(12);

            this.add.text(cx, cy + 5, weapon.description, {
                fontFamily: UI_FONT,
                fontSize: "10px",
                color: "#c5d8ef",
                align: "center",
                wordWrap: { width: cardW - 16 }
            }).setOrigin(0.5).setDepth(12);

            const btn = createNeonButton(this, cx, cy + 40, "", () => {
                this.handleWeaponAction(weapon);
            }, {
                width: cardW - 22,
                height: 25,
                accent: weapon.accent,
                fontSize: "11px",
                depth: 14
            });

            let sellBtn = null;
            if (weapon.price > 0) {
                sellBtn = createNeonButton(this, cx, cy + 67, "", () => {
                    this.handleSellWeapon(weapon);
                }, {
                    width: cardW - 44,
                    height: 20,
                    accent: 0xff5577,
                    fontSize: "10px",
                    depth: 14
                });
            }

            this.weaponUI.push({ weapon, panel, btn, sellBtn });
        });

        this.add.text(44, 282, "СПЕЦ-ГРАНАТИ ([R] ПЕРЕМИКАННЯ) ТА ПОСТАЧАННЯ", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setDepth(10);

        this.grenadeUI = [];
        const specialGrenades = grenadeTypes.filter(g => g.price > 0);
        specialGrenades.forEach((g, idx) => {
            const gx = 162 + idx * 222;
            const gy = 318;
            const gBtn = createNeonButton(this, gx, gy, "", () => {
                this.handleGrenadeAction(g);
            }, { width: 208, height: 32, accent: g.color, fontSize: "11px", depth: 14 });

            this.add.text(gx, gy + 21, g.description, {
                fontFamily: UI_FONT,
                fontSize: "10px",
                color: "#b7cce6",
                align: "center",
                wordWrap: { width: 208 }
            }).setOrigin(0.5, 0).setDepth(12);

            this.grenadeUI.push({ grenade: g, btn: gBtn });
        });

        const medPrice = this.getPrice(40);
        this.medBtn = createNeonButton(this, 616, 318, `MEDKIT +40 HP (${medPrice} CR)`, () => {
            if (this.stats.credits < medPrice || this.stats.health >= this.stats.maxHealth) return;
            this.stats.credits -= medPrice;
            this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + 40);
            audioManager.playMedkit(this);
            this.refreshShopUI();
        }, { width: 210, height: 32, accent: 0x44ff88, fontSize: "11px", depth: 14 });

        const grenPrice = this.getPrice(45);
        this.grenBtn = createNeonButton(this, 838, 318, `GRENADES +2 (${grenPrice} CR)`, () => {
            if (this.stats.credits < grenPrice || this.stats.grenades >= this.stats.maxGrenades) return;
            this.stats.credits -= grenPrice;
            this.stats.grenades = Math.min(this.stats.maxGrenades, this.stats.grenades + 2);
            audioManager.playUpgradeSelect(this);
            this.refreshShopUI();
        }, { width: 196, height: 32, accent: 0xff9b42, fontSize: "11px", depth: 14 });

        this.add.text(44, 376, "ТАКТИЧНІ МОДУЛІ НА 1 ХВИЛЮ ТА ПОСТІЙНИЙ ПЕРК", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#d66bff"
        }).setDepth(10);

        this.buffUI = [];
        waveBuffs.forEach((buff, idx) => {
            const bx = 152 + idx * 218;
            const by = 414;
            const bBtn = createNeonButton(this, bx, by, "", () => {
                this.buyWaveBuff(buff);
            }, { width: 204, height: 32, accent: buff.accent, fontSize: "10px", depth: 14 });

            this.add.text(bx, by + 21, buff.description, {
                fontFamily: UI_FONT,
                fontSize: "10px",
                color: "#b7cce6",
                align: "center",
                wordWrap: { width: 200 }
            }).setOrigin(0.5, 0).setDepth(12);

            this.buffUI.push({ buff, btn: bBtn });
        });

        if (this.featuredPerk) {
            const p = this.featuredPerk;
            const pPrice = this.getPrice(p.price);
            this.perkBtn = createNeonButton(this, 818, 414, `${p.title} (${pPrice} CR)`, () => {
                if (this.stats.credits < pPrice || this.stats.perks.includes(p.id)) return;
                this.stats.credits -= pPrice;
                this.stats.perks.push(p.id);
                audioManager.playLevelUp(this);
                this.refreshShopUI();
            }, { width: 230, height: 32, accent: p.accent, fontSize: "10px", depth: 14 });

            this.add.text(818, 435, p.description, {
                fontFamily: UI_FONT,
                fontSize: "10px",
                color: "#c5d8ef",
                align: "center",
                wordWrap: { width: 226 }
            }).setOrigin(0.5, 0).setDepth(12);
        } else {
            this.add.text(818, 418, "ALL PERKS INSTALLED", {
                fontFamily: MONO_FONT,
                fontSize: "11px",
                color: "#44ff88"
            }).setOrigin(0.5).setDepth(12);
        }

        const deployLabel = this.mode === "wave"
            ? `RETURN TO BATTLE (${this.nextWaveLabel})  >>>`
            : `DEPLOY TO SECTOR 0${this.nextLevel}/05  >>>`;

        createNeonButton(this, width / 2, height - 26, deployLabel, () => {
            this.finishShop();
        }, { width: 350, height: 38, accent: 0x00eaff, fontSize: "14px", depth: 16 });

        this.refreshShopUI();
    }

    handleWeaponAction(weapon) {
        const owned = this.stats.unlockedWeapons.includes(weapon.id);
        const price = this.getPrice(weapon.price);

        if (owned) {
            this.stats.equippedWeapon = weapon.id;
            audioManager.playButtonClick(this);
            this.refreshShopUI();
            return;
        }

        if (this.stats.credits >= price) {
            this.stats.credits -= price;
            this.stats.unlockedWeapons.push(weapon.id);
            this.stats.equippedWeapon = weapon.id;
            audioManager.playLevelUp(this);
            this.refreshShopUI();
        }
    }

    handleSellWeapon(weapon) {
        if (!weapon || weapon.price <= 0) return;
        const owned = this.stats.unlockedWeapons.includes(weapon.id);
        if (!owned) return;

        const sellPrice = this.getSellPrice(weapon);
        this.stats.credits += sellPrice;
        this.stats.unlockedWeapons = this.stats.unlockedWeapons.filter(id => id !== weapon.id);

        if (this.stats.equippedWeapon === weapon.id) {
            this.stats.equippedWeapon = this.stats.unlockedWeapons[0] || "pulse_smg";
        }

        audioManager.playUpgradeSelect(this);
        this.refreshShopUI();
    }

    handleGrenadeAction(grenade) {
        const owned = this.stats.unlockedGrenades.includes(grenade.id);
        const price = this.getPrice(grenade.price);

        if (owned) {
            this.stats.equippedGrenade = grenade.id;
            audioManager.playButtonClick(this);
            this.refreshShopUI();
            return;
        }

        if (this.stats.credits >= price) {
            this.stats.credits -= price;
            this.stats.unlockedGrenades.push(grenade.id);
            this.stats.equippedGrenade = grenade.id;
            audioManager.playLevelUp(this);
            this.refreshShopUI();
        }
    }

    buyWaveBuff(buff) {
        if (this.stats.waveBuffs.includes(buff.id)) return;
        const price = this.getPrice(buff.price);
        if (this.stats.credits < price) return;

        this.stats.credits -= price;
        this.stats.waveBuffs.push(buff.id);
        if (buff.id === "wave_shield") {
            this.stats.shield = buff.shieldAmount ?? 50;
        }
        audioManager.playUpgradeSelect(this);
        this.refreshShopUI();
    }

    refreshShopUI() {
        this.statusBar.setText(
            `CREDITS: ${this.stats.credits} CR   •   HP: ${Math.ceil(this.stats.health)}/${this.stats.maxHealth}   •   GRENADES: ${this.stats.grenades}/${this.stats.maxGrenades}   •   SHIELD: ${this.stats.shield}`
        );

        for (const item of this.weaponUI) {
            const owned = this.stats.unlockedWeapons.includes(item.weapon.id);
            const equipped = (this.stats.equippedWeapon || "pulse_smg") === item.weapon.id;
            const price = this.getPrice(item.weapon.price);
            const canBuy = this.stats.credits >= price;

            if (equipped) {
                item.btn.labelText.setText("EQUIPPED");
                item.btn.labelText.setColor("#44ff88");
                item.btn.bg.setFillStyle(0x0b3326, 0.96);
            } else if (owned) {
                item.btn.labelText.setText("EQUIP");
                item.btn.labelText.setColor(item.weapon.accentHex);
                item.btn.bg.setFillStyle(0x081e30, 0.92);
            } else {
                item.btn.labelText.setText(`BUY (${price} CR)`);
                item.btn.labelText.setColor(canBuy ? "#ffdd33" : "#56677d");
                item.btn.bg.setFillStyle(canBuy ? 0x1e190a : 0x0b111c, 0.9);
            }

            if (item.sellBtn) {
                if (owned) {
                    const sellVal = this.getSellPrice(item.weapon);
                    item.sellBtn.setVisible(true);
                    item.sellBtn.labelText.setText(`SELL +${sellVal} CR`);
                } else {
                    item.sellBtn.setVisible(false);
                }
            }
        }

        for (const item of this.grenadeUI) {
            const owned = this.stats.unlockedGrenades.includes(item.grenade.id);
            const equipped = this.stats.equippedGrenade === item.grenade.id;
            const price = this.getPrice(item.grenade.price);
            const canBuy = this.stats.credits >= price;

            if (equipped) {
                item.btn.labelText.setText(`${item.grenade.name} [EQUIPPED]`);
                item.btn.labelText.setColor("#44ff88");
                item.btn.bg.setFillStyle(0x0b3326, 0.96);
            } else if (owned) {
                item.btn.labelText.setText(`EQUIP ${item.grenade.name}`);
                item.btn.labelText.setColor(item.grenade.colorHex);
                item.btn.bg.setFillStyle(0x081e30, 0.92);
            } else {
                item.btn.labelText.setText(`${item.grenade.fullName} (${price} CR)`);
                item.btn.labelText.setColor(canBuy ? "#ffdd33" : "#56677d");
                item.btn.bg.setFillStyle(canBuy ? 0x1e190a : 0x0b111c, 0.9);
            }
        }

        const medPrice = this.getPrice(40);
        const fullHp = this.stats.health >= this.stats.maxHealth;
        this.medBtn.labelText.setText(fullHp ? "HP IS FULL" : `MEDKIT +40 HP (${medPrice} CR)`);
        this.medBtn.labelText.setColor(fullHp || this.stats.credits < medPrice ? "#5a6c82" : "#44ff88");

        const grenPrice = this.getPrice(45);
        const fullGren = this.stats.grenades >= this.stats.maxGrenades;
        this.grenBtn.labelText.setText(fullGren ? "GRENADES FULL" : `GRENADES +2 (${grenPrice} CR)`);
        this.grenBtn.labelText.setColor(fullGren || this.stats.credits < grenPrice ? "#5a6c82" : "#ff9b42");

        for (const item of this.buffUI) {
            const active = this.stats.waveBuffs.includes(item.buff.id);
            const price = this.getPrice(item.buff.price);
            const canBuy = this.stats.credits >= price;
            if (active) {
                item.btn.labelText.setText(`${item.buff.shortLabel} [ACTIVE]`);
                item.btn.labelText.setColor("#44ff88");
                item.btn.bg.setFillStyle(0x0b3326, 0.96);
            } else {
                item.btn.labelText.setText(`${item.buff.title} (${price} CR)`);
                item.btn.labelText.setColor(canBuy ? item.buff.accentHex : "#5a6c82");
            }
        }

        if (this.perkBtn && this.featuredPerk) {
            const pPrice = this.getPrice(this.featuredPerk.price);
            const hasPerk = this.stats.perks.includes(this.featuredPerk.id);
            if (hasPerk) {
                this.perkBtn.labelText.setText(`${this.featuredPerk.title} [OK]`);
                this.perkBtn.labelText.setColor("#44ff88");
            } else if (this.stats.credits < pPrice) {
                this.perkBtn.labelText.setColor("#5a6c82");
            }
        }
    }

    finishShop() {
        if (this.mode === "wave") {
            const gameScene = this.scene.get("GameScene");
            if (gameScene && gameScene.applyShopSnapshot) {
                gameScene.applyShopSnapshot(this.stats);
            }
            this.scene.stop();
            this.scene.resume("GameScene");
            return;
        }

        const runPayload = {
            currentLevel: this.nextLevel,
            difficultyId: this.difficultyId,
            playerStats: this.stats,
            elapsedTime: this.elapsedTime
        };

        this.registry.set("difficultyId", this.difficultyId);
        this.registry.set("currentLevel", this.nextLevel);
        this.registry.set("savedRun", runPayload);
        SaveSystem.saveProgress(runPayload);

        this.scene.start("GameScene");
    }
}
