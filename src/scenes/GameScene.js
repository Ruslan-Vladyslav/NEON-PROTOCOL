import Player from "../entities/Player.js";
import Enemy from "../entities/Enemy.js";
import Boss from "../entities/Boss.js";
import XPCrystal from "../entities/XPCrystal.js";
import { Medkit, GrenadePickup, CreditChip } from "../entities/Medkit.js";
import Effects from "../entities/Effects.js";
import levels from "../data/levels.js";
import { getDifficultyById } from "../data/difficulties.js";
import audioManager from "../systems/AudioManager.js";
import SaveSystem from "../systems/SaveSystem.js";
import { UI_FONT, MONO_FONT, formatTime, createNeonButton } from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class GameScene extends Phaser.Scene {
    constructor() {
        super("GameScene");
    }

    getRoomBounds() {
        const height = this.scale.height;
        if (this.roomDoorOpen && this.roomIndex === 1) {
            return new Phaser.Geom.Rectangle(0, 76, this.worldWidth, height - 76);
        }
        if (this.roomIndex === 2 && this.hasRoomB) {
            return new Phaser.Geom.Rectangle(960, 76, 960, height - 76);
        }
        return new Phaser.Geom.Rectangle(0, 76, 960, height - 76);
    }

    create() {
        const { width, height } = this.scale;

        const savedRun = this.registry.get("savedRun");
        this.currentLevel = this.registry.get("currentLevel") || savedRun?.currentLevel || 1;
        this.levelConfig = levels.find(l => l.id === this.currentLevel) || levels[0];

        const diffId = savedRun?.difficultyId
            || this.registry.get("difficultyId")
            || SaveSystem.getSelectedDifficulty();
        this.difficulty = getDifficultyById(diffId);

        this.hasRoomB = Boolean(this.levelConfig.roomB);
        this.worldWidth = this.hasRoomB ? width * 2 : width;

        this.elapsedTime = savedRun?.elapsedTime ?? 0;
        this.hudHeight = 76;
        this.isTransitioning = false;
        this.levelUpQueued = false;
        this.intermissionActive = false;
        this.intermissionUI = null;
        this.pendingWaveAction = null;
        this.bossActive = false;
        this.boss = null;
        this.wavesTotal = this.levelConfig.wavesTotal || 4;
        this.roomIndex = 1;
        this.roomDoorOpen = false;
        this.airlockBlocker = null;
        this.airlockDoorSprites = [];
        this.airlockGuide = null;
        this.laserTimers = [];

        this.cameras.main.setBackgroundColor(this.levelConfig.background);
        this.cameras.main.setBounds(0, 0, this.worldWidth, height);
        this.cameras.main.scrollX = 0;
        this.physics.world.setBounds(0, 76, this.worldWidth, height - 76);
        this.input.setDefaultCursor("crosshair");

        audioManager.playMusic(this, this.levelConfig.musicKey || "music_level_1");

        const grid = this.add.graphics().setDepth(-5);
        grid.lineStyle(1, this.levelConfig.grid, 0.55);
        for (let x = 0; x <= this.worldWidth; x += 32) {
            grid.lineBetween(x, this.hudHeight, x, height);
        }
        for (let y = this.hudHeight; y <= height; y += 32) {
            grid.lineBetween(0, y, this.worldWidth, y);
        }

        this.createLevelFloor();
        this.createLevelWalls();
        this.createLevelObjects();

        this.bullets = this.physics.add.group({ allowGravity: false });
        this.enemies = this.physics.add.group({ allowGravity: false });
        this.enemyBullets = this.physics.add.group({ allowGravity: false });
        this.xpCrystals = this.physics.add.group({ allowGravity: false });
        this.pickups = this.physics.add.group({ allowGravity: false });
        this.grenadesGroup = this.add.group();

        this.player = new Player(
            this,
            width / 2,
            (height + this.hudHeight) / 2 + 25,
            savedRun?.playerStats ?? null
        );

        SaveSystem.saveSectorCheckpoint({
            currentLevel: this.currentLevel,
            difficultyId: this.difficulty.id,
            playerStats: this.player.exportStats(),
            elapsedTime: this.elapsedTime
        });

        if (this.levelConfig.medkitPositions) {
            for (const pos of this.levelConfig.medkitPositions) {
                this.spawnMedkit(pos.x, pos.y, 0);
            }
        }
        if (this.hasRoomB && this.levelConfig.roomB.medkitPositions) {
            for (const pos of this.levelConfig.roomB.medkitPositions) {
                this.spawnMedkit(pos.x + 960, pos.y, 0);
            }
        }

        this.physics.add.collider(this.player, this.obstacleGroup);
        this.physics.add.collider(this.player, this.explosiveBarrels);
        this.physics.add.collider(this.player, this.wallGroup);
        if (this.airlockBlocker) {
            this.physics.add.collider(this.player, this.airlockBlocker);
        }

        this.physics.add.collider(this.enemies, this.wallGroup);
        this.physics.add.collider(this.enemies, this.obstacleGroup);
        this.physics.add.collider(this.enemies, this.explosiveBarrels);
        if (this.airlockBlocker) {
            this.physics.add.collider(this.enemies, this.airlockBlocker);
        }
        this.physics.add.collider(this.enemies, this.enemies);

        this.physics.add.overlap(
            this.bullets,
            this.enemies,
            this.handleBulletHit,
            null,
            this
        );
        this.physics.add.overlap(
            this.bullets,
            this.explosiveBarrels,
            this.handleBarrelHit,
            null,
            this
        );
        this.physics.add.collider(
            this.bullets,
            this.wallGroup,
            this.destroyBullet,
            null,
            this
        );
        this.physics.add.collider(
            this.bullets,
            this.obstacleGroup,
            this.destroyBullet,
            null,
            this
        );

        this.physics.add.overlap(
            this.player,
            this.enemyBullets,
            this.handleEnemyBulletHit,
            null,
            this
        );
        this.physics.add.collider(
            this.enemyBullets,
            this.wallGroup,
            this.destroyEnemyBullet,
            null,
            this
        );
        this.physics.add.collider(
            this.enemyBullets,
            this.obstacleGroup,
            this.destroyEnemyBullet,
            null,
            this
        );
        this.physics.add.collider(
            this.enemyBullets,
            this.explosiveBarrels,
            this.destroyEnemyBullet,
            null,
            this
        );

        this.physics.add.overlap(
            this.player,
            this.enemies,
            this.handleEnemyContact,
            null,
            this
        );

        this.physics.add.overlap(
            this.player,
            this.xpCrystals,
            this.handleXPCollect,
            null,
            this
        );

        this.physics.add.overlap(
            this.player,
            this.pickups,
            this.handlePickupCollect,
            null,
            this
        );

        this.input.on("pointerdown", (pointer) => {
            if (pointer.leftButtonDown() && this.player?.active) {
                this.player.shoot(this.time.now);
            }
        });

        this.bindSceneKeys();

        this.events.on("resume", () => {
            this.levelUpQueued = false;
            this.bindSceneKeys();
            this.player?.reloadKeybinds();
            if (this.input?.keyboard) {
                this.input.keyboard.resetKeys();
            }
            if (this.input?.activePointer) {
                this.input.activePointer.isDown = false;
            }
            this.input.setDefaultCursor("crosshair");
            this.updateHUD();
        });

        this.events.once("shutdown", () => {
            this.laserTimers.forEach(t => t?.remove(false));
        });

        this.createHUD();
        this.updateHUD();
        this.saveCurrentProgress();

        this.wave = 0;
        this.enemiesToSpawn = 0;
        this.spawnedEnemies = 0;
        this.waveTransitionPending = false;
        this.exitAvailable = false;

        this.showSectorBanner();
        if (this.currentLevel === 1) {
            this.showWavePrepBanner(1, () => this.startWave());
        } else {
            this.startWave();
        }
    }

    bindSceneKeys() {
        const kb = SaveSystem.loadKeybinds();
        this.sceneKeybinds = kb;
        this.eKey = this.input.keyboard.addKey(kb.interact || "E");
        this.bKey = this.input.keyboard.addKey(kb.shop || "B");
        this.bonusesKey = this.input.keyboard.addKey(kb.bonuses || "TAB");
        this.enterKey = this.input.keyboard.addKey("ENTER");
        this.escKey = this.input.keyboard.addKey(kb.pause || "ESC");
        this.fallbackEscKey = this.input.keyboard.addKey("ESC");
    }

    createHUD() {
        const { width } = this.scale;
        const accentHex = "#" + this.levelConfig.accent.toString(16).padStart(6, "0");

        this.add.rectangle(width / 2, this.hudHeight / 2, width, this.hudHeight, 0x060c1a, 0.97)
            .setDepth(1000)
            .setScrollFactor(0);

        this.add.rectangle(152, 38, 290, 62, 0x0b152a, 0.85)
            .setStrokeStyle(1, 0x1a385c, 0.9)
            .setDepth(1002)
            .setScrollFactor(0);

        this.add.rectangle(width / 2, 38, 324, 62, 0x0b152a, 0.85)
            .setStrokeStyle(1, this.levelConfig.accent, 0.45)
            .setDepth(1002)
            .setScrollFactor(0);

        this.add.rectangle(804, 38, 296, 62, 0x0b152a, 0.85)
            .setStrokeStyle(1, 0x1a385c, 0.9)
            .setDepth(1002)
            .setScrollFactor(0);

        this.add.rectangle(width / 2, this.hudHeight, width, 2, this.levelConfig.accent, 0.95)
            .setDepth(1005)
            .setScrollFactor(0);

        this.add.text(16, 13, "HP", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#44ff88"
        }).setDepth(1010).setScrollFactor(0);

        this.hpBarBg = this.add.rectangle(38, 19, 134, 10, 0x0f1d33)
            .setOrigin(0, 0.5)
            .setStrokeStyle(1, 0x264466)
            .setDepth(1010)
            .setScrollFactor(0);
        this.hpBarFill = this.add.rectangle(39, 19, 132, 8, 0x44ff88)
            .setOrigin(0, 0.5)
            .setDepth(1012)
            .setScrollFactor(0);
        this.healthText = this.add.text(178, 13, "100/100", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#e6f4ff"
        }).setDepth(1010).setScrollFactor(0);

        this.levelBadgeText = this.add.text(16, 33, "LVL 1", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#d66bff"
        }).setDepth(1010).setScrollFactor(0);

        this.xpBarBg = this.add.rectangle(60, 39, 112, 8, 0x0f1d33)
            .setOrigin(0, 0.5)
            .setStrokeStyle(1, 0x3b2666)
            .setDepth(1010)
            .setScrollFactor(0);
        this.xpBarFill = this.add.rectangle(61, 39, 0, 6, 0xd66bff)
            .setOrigin(0, 0.5)
            .setDepth(1012)
            .setScrollFactor(0);
        this.xpText = this.add.text(178, 33, "0/70 XP", {
            fontFamily: MONO_FONT,
            fontSize: "10px",
            color: "#c9b3e8"
        }).setDepth(1010).setScrollFactor(0);

        this.weaponIcon = this.add.image(28, 57, "weapon_1")
            .setScale(1.05)
            .setDepth(1010)
            .setScrollFactor(0);
        this.weaponHudText = this.add.text(48, 51, "PULSE SMG", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setDepth(1010).setScrollFactor(0);

        this.add.text(
            width / 2,
            18,
            `SECTOR 0${this.currentLevel}/0${levels.length}: ${this.levelConfig.name}  [${this.difficulty.name}]`,
            {
                fontFamily: UI_FONT,
                fontSize: "11px",
                fontStyle: "bold",
                color: accentHex,
                letterSpacing: 1
            }
        ).setOrigin(0.5).setDepth(1010).setScrollFactor(0);

        this.waveText = this.add.text(width / 2, 39, `ROOM A • WAVE 1 / ${this.wavesTotal}`, {
            fontFamily: MONO_FONT,
            fontSize: "13px",
            fontStyle: "bold",
            color: "#ffffff"
        }).setOrigin(0.5).setDepth(1010).setScrollFactor(0);

        this.buffsText = this.add.text(width / 2, 58, "", {
            fontFamily: MONO_FONT,
            fontSize: "10px",
            color: "#89a3c4"
        }).setOrigin(0.5).setDepth(1010).setScrollFactor(0);

        this.grenadeHudIcon = this.add.image(672, 19, "grenade_item")
            .setScale(1.2)
            .setDepth(1010)
            .setScrollFactor(0);
        this.grenadeText = this.add.text(685, 13, "[G] FRAG 3/3", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#ff9b42"
        }).setDepth(1010).setScrollFactor(0);

        this.dashLabel = this.add.text(665, 33, "[SPACE] DASH", {
            fontFamily: MONO_FONT,
            fontSize: "10px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setDepth(1010).setScrollFactor(0);
        this.dashBarBg = this.add.rectangle(665, 48, 84, 5, 0x0f1d33)
            .setOrigin(0, 0.5)
            .setStrokeStyle(1, 0x1e4a6b)
            .setDepth(1010)
            .setScrollFactor(0);
        this.dashBarFill = this.add.rectangle(666, 48, 82, 3, 0x00eaff)
            .setOrigin(0, 0.5)
            .setDepth(1012)
            .setScrollFactor(0);

        this.creditsText = this.add.text(665, 56, "CR: 0", {
            fontFamily: MONO_FONT,
            fontSize: "10px",
            fontStyle: "bold",
            color: "#ffdd33"
        }).setDepth(1010).setScrollFactor(0);

        this.scoreText = this.add.text(942, 13, "SCORE: 0", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#ffffff"
        }).setOrigin(1, 0).setDepth(1010).setScrollFactor(0);

        this.killsTimeText = this.add.text(942, 32, "KILLS: 0   00:00", {
            fontFamily: MONO_FONT,
            fontSize: "10px",
            color: "#98b1cf"
        }).setOrigin(1, 0).setDepth(1010).setScrollFactor(0);

        this.pauseHintText = this.add.text(942, 51, "[TAB] BONUSES • [ESC]", {
            fontFamily: MONO_FONT,
            fontSize: "9px",
            color: "#607796"
        }).setOrigin(1, 0).setDepth(1010).setScrollFactor(0);
    }

    createBossHUD() {
        const { width } = this.scale;
        this.bossHudGroup = this.add.container(width / 2, 104)
            .setDepth(1030)
            .setScrollFactor(0);

        const bg = this.add.rectangle(0, 0, 460, 34, 0x090614, 0.92)
            .setStrokeStyle(2, 0xd66bff, 0.95);

        this.bossTitleText = this.add.text(-218, -8, "CORE GUARDIAN  //  PHASE I", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#f2c6ff"
        }).setOrigin(0, 0.5);

        this.bossHpText = this.add.text(218, -8, "", {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            fontStyle: "bold",
            color: "#ffffff"
        }).setOrigin(1, 0.5);

        const barW = 436;
        const barBg = this.add.rectangle(0, 8, barW, 10, 0x1c102e)
            .setStrokeStyle(1, 0x623494);
        this.bossHpFill = this.add.rectangle(-barW / 2 + 1, 8, barW - 2, 8, 0xd66bff)
            .setOrigin(0, 0.5);

        this.bossHudGroup.add([bg, this.bossTitleText, this.bossHpText, barBg, this.bossHpFill]);
        this.updateBossHUD();
    }

    updateBossHUD() {
        if (!this.boss || !this.bossHudGroup) return;
        const ratio = Math.max(0, Math.min(1, this.boss.health / this.boss.maxHealth));
        const maxW = 434;
        this.bossHpFill.width = maxW * ratio;

        const phaseRom = this.boss.phase === 1 ? "I" : this.boss.phase === 2 ? "II" : "III";
        const barColor = this.boss.phase === 1 ? 0xd66bff : this.boss.phase === 2 ? 0xff8833 : 0xff2244;
        this.bossHpFill.setFillStyle(barColor);

        this.bossTitleText.setText(`CORE GUARDIAN  //  PHASE ${phaseRom}`);
        this.bossHpText.setText(`${Math.ceil(this.boss.health)} / ${this.boss.maxHealth}`);
    }

    updateHUD() {
        if (!this.player) return;

        const kb = this.sceneKeybinds || SaveSystem.loadKeybinds();
        const hpRatio = Math.max(0, Math.min(1, this.player.health / this.player.maxHealth));
        this.hpBarFill.width = 132 * hpRatio;
        this.hpBarFill.setFillStyle(hpRatio > 0.5 ? 0x44ff88 : hpRatio > 0.25 ? 0xffaa33 : 0xff3355);
        const shieldTxt = this.player.shield > 0 ? ` +${Math.ceil(this.player.shield)}S` : "";
        this.healthText.setText(`${Math.ceil(this.player.health)}/${this.player.maxHealth}${shieldTxt}`);
        this.healthText.setColor(this.player.shield > 0 ? "#00eaff" : "#e6f4ff");

        const xpRatio = Math.max(0, Math.min(1, this.player.xp / this.player.xpToNext));
        this.xpBarFill.width = 110 * xpRatio;
        this.levelBadgeText.setText(`LVL ${this.player.level}`);
        this.xpText.setText(`${this.player.xp}/${this.player.xpToNext} XP`);

        const weapon = this.player.getCurrentWeapon();
        if (this.weaponIcon && this.textures.exists(weapon.iconKey)) {
            this.weaponIcon.setTexture(weapon.iconKey);
        }
        const switchHint = this.player.unlockedWeapons.length > 1 ? `[${kb.cycleWeapon}] ` : "";
        this.weaponHudText.setText(`${switchHint}${weapon.name}`);
        this.weaponHudText.setColor(weapon.accentHex);

        const gren = this.player.getCurrentGrenade();
        const rHint = this.player.unlockedGrenades.length > 1 ? ` [${kb.cycleGrenade}]` : "";
        this.grenadeText.setText(`[${kb.grenade}] ${gren.name} ${this.player.grenades}/${this.player.maxGrenades}${rHint}`);
        this.grenadeText.setColor(this.player.grenades > 0 ? gren.colorHex : "#6b5544");
        this.grenadeHudIcon.setTint(gren.color);

        this.dashLabel.setText(`[${kb.dash}] DASH`);
        this.pauseHintText.setText(`[${kb.bonuses}] BONUSES • [${kb.pause}]`);

        this.creditsText.setText(`CR: ${this.player.credits}`);
        this.scoreText.setText(`SCORE: ${this.player.score}`);
        this.killsTimeText.setText(`KILLS: ${this.player.kills}   ${formatTime(this.elapsedTime)}`);

        const effCrit = Math.round(Math.min(0.85, this.player.critChance + (weapon.critBonus ?? 0)) * 100);
        const waveTags = [];
        if (this.player.shield > 0) waveTags.push(`SHIELD:${Math.ceil(this.player.shield)}`);
        if (this.player.hasWaveBuff("wave_overdrive")) waveTags.push("OVERDRIVE");
        if (this.player.hasWaveBuff("wave_magnet")) waveTags.push("HASTE");
        const tagStr = waveTags.length > 0 ? `  |  ${waveTags.join(" ")}` : "";
        this.buffsText.setText(`DMG:${this.player.bulletDamage}  CRIT:${effCrit}%${tagStr}`);
    }

    showSectorBanner() {
        const { width } = this.scale;
        const accentHex = "#" + this.levelConfig.accent.toString(16).padStart(6, "0");

        const banner = this.add.container(width / 2, 134)
            .setDepth(1100)
            .setScrollFactor(0)
            .setAlpha(0);
        const bg = this.add.rectangle(0, 0, 460, 56, 0x060b16, 0.92)
            .setStrokeStyle(1.5, this.levelConfig.accent, 0.95);
        const title = this.add.text(0, -10, `SECTOR 0${this.currentLevel}: ${this.levelConfig.name}`, {
            fontFamily: UI_FONT,
            fontSize: "20px",
            fontStyle: "bold",
            color: accentHex
        }).setOrigin(0.5);
        const sub = this.add.text(0, 12, `${this.levelConfig.subtitle}  •  ${this.difficulty.name}`, {
            fontFamily: MONO_FONT,
            fontSize: "11px",
            color: "#b4c8e4",
            letterSpacing: 1
        }).setOrigin(0.5);

        banner.add([bg, title, sub]);

        this.tweens.add({
            targets: banner,
            alpha: 1,
            duration: 280,
            hold: 1500,
            yoyo: true,
            onComplete: () => banner.destroy()
        });
    }

    showWavePrepBanner(nextWaveNum, onStartCallback, isBossPrep = false) {
        this.clearIntermissionUI();
        this.intermissionActive = true;
        this.pendingWaveAction = onStartCallback;

        const kb = this.sceneKeybinds || SaveSystem.loadKeybinds();
        const { width, height } = this.scale;
        const label = isBossPrep
            ? "FINAL BOSS INCOMING // CORE GUARDIAN"
            : `ROOM ${this.roomIndex === 2 ? "B" : "A"} • PREPARE FOR WAVE ${nextWaveNum} / ${this.wavesTotal}`;

        this.waveText.setText(isBossPrep ? "BOSS READY — ARMORY AVAILABLE" : `READY FOR WAVE ${nextWaveNum} / ${this.wavesTotal}`);

        const container = this.add.container(width / 2, height - 48)
            .setDepth(1100)
            .setScrollFactor(0);
        const bg = this.add.rectangle(0, 0, 560, 56, 0x070f20, 0.94)
            .setStrokeStyle(2, isBossPrep ? 0xd66bff : 0x00eaff, 0.95)
            .setScrollFactor(0);

        const title = this.add.text(-262, -14, label, {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: isBossPrep ? "#f0b8ff" : "#ffdd33"
        }).setOrigin(0, 0.5).setScrollFactor(0);

        const sub = this.add.text(-262, 10, `Натисніть [${kb.shop}] для магазину або [${kb.bonuses}] для бонусів`, {
            fontFamily: UI_FONT,
            fontSize: "11px",
            color: "#c5d8ef"
        }).setOrigin(0, 0.5).setScrollFactor(0);

        const shopBtn = createNeonButton(this, width / 2 + 104, height - 48, `[${kb.shop}] ARMORY`, () => {
            this.openPreWaveShop(isBossPrep ? "CORE GUARDIAN" : `WAVE ${nextWaveNum}`);
        }, { width: 128, height: 34, accent: 0xff9b42, fontSize: "12px", depth: 1105, scrollFactor: 0 });

        const startBtn = createNeonButton(this, width / 2 + 224, height - 48, "[ENTER] START", () => {
            this.confirmStartNextWave();
        }, { width: 124, height: 34, accent: 0x44ff88, fontSize: "12px", depth: 1105, scrollFactor: 0 });

        container.add([bg, title, sub]);
        this.intermissionUI = container;
        this.intermissionButtons = [shopBtn, startBtn];
    }

    clearIntermissionUI() {
        this.intermissionActive = false;
        if (this.intermissionUI) {
            this.intermissionUI.destroy(true);
            this.intermissionUI = null;
        }
        if (this.intermissionButtons) {
            this.intermissionButtons.forEach(b => b?.destroy(true));
            this.intermissionButtons = null;
        }
    }

    openPreWaveShop(nextWaveLabel) {
        if (!this.intermissionActive || this.isTransitioning) return;
        this.input.setDefaultCursor("default");
        this.scene.pause();
        this.scene.launch("ShopScene", {
            mode: "wave",
            nextWaveLabel,
            difficultyId: this.difficulty.id,
            playerStats: this.player.exportStats(),
            elapsedTime: this.elapsedTime,
            sectorBonus: 0
        });
        this.scene.bringToTop("ShopScene");
    }

    openBonusesInspector() {
        if (this.isTransitioning || !this.player?.active || this.levelUpQueued) return;
        this.scene.pause();
        this.scene.launch("BonusesScene", { returnTo: null });
        this.scene.bringToTop("BonusesScene");
    }

    applyShopSnapshot(stats) {
        if (!this.player || !stats) return;
        this.player.credits = stats.credits ?? this.player.credits;
        this.player.health = Math.min(this.player.maxHealth, stats.health ?? this.player.health);
        this.player.grenades = Math.min(this.player.maxGrenades, stats.grenades ?? this.player.grenades);
        this.player.unlockedWeapons = [...(stats.unlockedWeapons || this.player.unlockedWeapons)];
        this.player.equippedWeapon = stats.equippedWeapon || this.player.equippedWeapon;
        this.player.unlockedGrenades = [...(stats.unlockedGrenades || this.player.unlockedGrenades)];
        this.player.equippedGrenade = stats.equippedGrenade || this.player.equippedGrenade;
        this.player.perks = [...(stats.perks || this.player.perks)];
        this.player.waveBuffs = [...(stats.waveBuffs || [])];
        this.player.shield = stats.shield ?? 0;

        this.player.updateWeaponTexture();
        if (this.player.shieldRing?.active) {
            this.player.shieldRing.setVisible(this.player.shield > 0);
        }
        this.updateHUD();
        this.saveCurrentProgress();
    }

    confirmStartNextWave() {
        if (!this.intermissionActive) return;
        const cb = this.pendingWaveAction;
        this.pendingWaveAction = null;
        this.clearIntermissionUI();
        if (cb) cb();
    }

    update(time, delta) {
        if (Phaser.Input.Keyboard.JustDown(this.escKey) || Phaser.Input.Keyboard.JustDown(this.fallbackEscKey)) {
            this.pauseGame();
            return;
        }

        if (Phaser.Input.Keyboard.JustDown(this.bonusesKey)) {
            this.openBonusesInspector();
            return;
        }

        if (!this.player?.active) return;

        if (this.intermissionActive) {
            if (Phaser.Input.Keyboard.JustDown(this.bKey)) {
                this.openPreWaveShop(this.bossActive ? "CORE GUARDIAN" : `WAVE ${this.wave + 1}`);
                return;
            }
            if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
                this.confirmStartNextWave();
                return;
            }
        }

        this.elapsedTime += delta;

        this.player.update(time, delta);
        this.player.setDepth(this.player.y);

        if (this.roomDoorOpen && this.roomIndex === 1) {
            const targetScroll = Phaser.Math.Clamp(this.player.x - 480, 0, 960);
            this.cameras.main.scrollX = Phaser.Math.Linear(this.cameras.main.scrollX, targetScroll, 0.16);

            if (this.player.x >= 1020) {
                this.lockIntoRoomB();
            }
        }

        const dashProgress = this.player.getDashProgress(time);
        this.dashBarFill.width = 82 * dashProgress;
        if (dashProgress >= 1) {
            this.dashBarFill.setFillStyle(0x00eaff);
            this.dashLabel.setColor("#00eaff");
        } else {
            this.dashBarFill.setFillStyle(0x4a6b88);
            this.dashLabel.setColor("#6a84a1");
        }

        this.killsTimeText.setText(`KILLS: ${this.player.kills}   ${formatTime(this.elapsedTime)}`);

        this.enemies.getChildren().forEach(enemy => {
            if (!enemy.active) return;
            enemy.update(time);
            enemy.setDepth(enemy.y);
        });

        if (this.boss && this.boss.active) {
            this.boss.update(time);
            this.boss.setDepth(this.boss.y);
        }

        this.bullets.getChildren().forEach(bullet => {
            if (bullet.active) bullet.update(delta);
        });

        this.enemyBullets.getChildren().forEach(bullet => {
            if (bullet.active) bullet.update(delta);
        });

        [...this.xpCrystals.getChildren()].forEach(crystal => {
            if (crystal.active) crystal.update(delta);
        });

        [...this.pickups.getChildren()].forEach(pickup => {
            if (pickup.active && pickup.update) pickup.update(delta);
        });

        if (this.exitAvailable && !this.isTransitioning && Phaser.Input.Keyboard.JustDown(this.eKey)) {
            const distance = Phaser.Math.Distance.Between(
                this.player.x,
                this.player.y,
                this.exitPortal.x,
                this.exitPortal.y
            );

            if (distance < 85) {
                this.isTransitioning = true;
                this.waveText.setText("ENTERING CYBER ARMORY...");
                this.advanceLevel();
            } else {
                Effects.floatingText(this, this.player.x, this.player.y - 26, "MOVE CLOSER TO PORTAL", "#ff9b42", "12px");
            }
        }
    }

    pauseGame() {
        if (this.isTransitioning || !this.player?.active || this.levelUpQueued) return;
        this.scene.pause();
        this.scene.launch("PauseScene");
        this.scene.bringToTop("PauseScene");
    }

    startWave() {
        if (this.wave >= this.wavesTotal) {
            if (this.levelConfig.hasBoss) {
                this.startBossFight();
            } else {
                this.showExitPortal();
            }
            return;
        }

        this.wave++;
        this.spawnedEnemies = 0;
        this.waveTransitionPending = false;

        const baseCount = 4 + this.wave * 2 + (this.currentLevel - 1) * 2;
        this.enemiesToSpawn = Math.max(3, Math.round(baseCount * this.difficulty.spawnCountMult));

        const rmTag = this.roomIndex === 2 ? "RM B" : "RM A";
        this.waveText.setText(`${rmTag} • WAVE ${this.wave}/${this.wavesTotal}  |  HOSTILES: ${this.enemiesToSpawn}`);

        if (this.spawnTimer) {
            this.spawnTimer.remove(false);
        }

        this.spawnTimer = this.time.addEvent({
            delay: Math.round(this.levelConfig.spawnDelay * this.difficulty.spawnDelayMult),
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });

        this.spawnEnemy();
    }

    spawnEnemy() {
        if (this.spawnedEnemies >= this.enemiesToSpawn) return;
        const maxActive = Math.round(this.levelConfig.maxEnemies * Math.max(1, this.difficulty.spawnCountMult));
        if (this.enemies.countActive() >= maxActive) return;

        const { width, height } = this.scale;
        const offsetX = this.roomIndex === 2 && this.hasRoomB ? 960 : 0;
        const side = Phaser.Math.Between(0, 3);
        let x, y;

        switch (side) {
            case 0:
                x = offsetX + Phaser.Math.Between(65, width - 65);
                y = 124;
                break;
            case 1:
                x = offsetX + Phaser.Math.Between(65, width - 65);
                y = height - 56;
                break;
            case 2:
                x = offsetX + 60;
                y = Phaser.Math.Between(124, height - 56);
                break;
            default:
                x = offsetX + width - 60;
                y = Phaser.Math.Between(124, height - 56);
        }

        const enemyConfig = this.chooseEnemyType();
        const enemy = new Enemy(this, x, y, enemyConfig);
        this.enemies.add(enemy);

        this.spawnedEnemies++;
        const remaining = (this.enemiesToSpawn - this.spawnedEnemies) + this.enemies.countActive();
        const rmTag = this.roomIndex === 2 ? "RM B" : "RM A";
        this.waveText.setText(`${rmTag} • WAVE ${this.wave}/${this.wavesTotal}  |  HOSTILES: ${remaining}`);

        if (this.spawnedEnemies >= this.enemiesToSpawn && this.spawnTimer) {
            this.spawnTimer.remove(false);
        }
    }

    chooseEnemyType() {
        const rawTypes = (this.roomIndex === 2 && this.levelConfig.roomB?.enemyTypes)
            ? this.levelConfig.roomB.enemyTypes
            : this.levelConfig.enemyTypes;

        const filtered = rawTypes
            ? rawTypes.filter(e => !e.minWave || this.wave >= e.minWave)
            : [];
        const types = filtered.length > 0 ? filtered : rawTypes;

        if (!types || types.length === 0) {
            return {
                type: "security",
                name: "Security Bot",
                category: "bot",
                size: 28,
                color: 0xff3355,
                speed: this.levelConfig.enemySpeed,
                health: this.levelConfig.enemyHealth,
                damage: 10,
                score: 12,
                xp: 10,
                credits: 4,
                weight: 1
            };
        }

        const totalWeight = types.reduce((sum, e) => sum + e.weight, 0);
        let random = Phaser.Math.Between(1, totalWeight);

        for (const enemy of types) {
            random -= enemy.weight;
            if (random <= 0) return enemy;
        }
        return types[0];
    }

    handleBulletHit(obj1, obj2) {
        const bullet = obj1?.isBullet ? obj1 : obj2;
        const enemy = obj1?.isBullet ? obj2 : obj1;

        if (!bullet?.active || !enemy?.active || !enemy.takeDamage) return;
        if (bullet.hitTargets && bullet.hitTargets.has(enemy)) return;

        if (bullet.hitTargets) {
            bullet.hitTargets.add(enemy);
        }

        const hitX = bullet.x;
        const hitY = bullet.y;
        const dmg = bullet.damage ?? 1;
        const isCrit = bullet.isCrit ?? false;

        if (bullet.pierce > 0) {
            bullet.pierce--;
            bullet.damage = +(dmg * 0.85).toFixed(2);
        } else {
            bullet.destroy();
        }

        if (this.player?.hasPerk("cryo_rounds") && enemy.applySlow) {
            enemy.applySlow(1500, 0.65);
        }

        Effects.impact(this, hitX, hitY, isCrit ? 0xffdd33 : 0x00eaff);
        audioManager.playHit(this, isCrit);
        enemy.takeDamage(dmg, isCrit);
    }

    handleBarrelHit(obj1, obj2) {
        const bullet = obj1?.isBullet ? obj1 : obj2;
        const barrel = obj1?.isBullet ? obj2 : obj1;
        if (!bullet?.active || !barrel?.active) return;

        bullet.destroy();
        barrel.barrelHp = (barrel.barrelHp ?? 2) - 1;
        barrel.setTint(0xff5533);
        Effects.impact(this, barrel.x, barrel.y, 0xff9b42);

        if (barrel.barrelHp <= 0) {
            const bx = barrel.x;
            const by = barrel.y;
            barrel.destroy();
            Effects.grenadeExplosion(this, bx, by, 115);
            audioManager.playExplosion(this, true);

            for (const enemy of [...this.enemies.getChildren()]) {
                if (!enemy.active) continue;
                if (Phaser.Math.Distance.Between(bx, by, enemy.x, enemy.y) <= 120) {
                    enemy.takeDamage(5, true);
                }
            }
        }
    }

    handleEnemyContact(obj1, obj2) {
        const player = obj1 === this.player ? obj1 : obj2;
        const enemy = obj1 === this.player ? obj2 : obj1;
        if (!player?.active || !enemy?.active) return;
        player.takeDamage(enemy.damage, this.time.now);
    }

    detonateGrenade(gx, gy, radius, damage, grenadeConfig = null) {
        const gId = grenadeConfig?.id || "frag";

        if (gId === "emp") {
            const empRing = this.add.circle(gx, gy, 18, 0x00eaff, 0.25)
                .setStrokeStyle(3, 0x00eaff, 1)
                .setDepth(582);
            this.tweens.add({
                targets: empRing,
                scale: radius / 18,
                alpha: 0,
                duration: 360,
                onComplete: () => empRing.destroy()
            });
            Effects.impact(this, gx, gy, 0x00eaff, 18);
            audioManager.playExplosion(this, true);
            this.cameras.main.shake(150, 0.006);
        } else if (gId === "plasma") {
            Effects.grenadeExplosion(this, gx, gy, radius);
            audioManager.playExplosion(this, true);
            this.spawnPlasmaZone(gx, gy, radius, grenadeConfig.burnMs ?? 3600);
        } else {
            Effects.grenadeExplosion(this, gx, gy, radius);
            audioManager.playExplosion(this, true);
        }

        const targets = [...this.enemies.getChildren()];
        for (const enemy of targets) {
            if (!enemy.active) continue;
            const d = Phaser.Math.Distance.Between(gx, gy, enemy.x, enemy.y);
            if (d <= radius + 16) {
                if (gId === "emp" && enemy.applyStun) {
                    enemy.applyStun(grenadeConfig.stunMs ?? 2400);
                }
                enemy.takeDamage(damage, true);
            }
        }

        if (this.boss && this.boss.active) {
            const dBoss = Phaser.Math.Distance.Between(gx, gy, this.boss.x, this.boss.y);
            if (dBoss <= radius + 34) {
                this.boss.takeDamage(damage, true);
            }
        }
    }

    spawnPlasmaZone(x, y, radius, durationMs) {
        const zone = this.add.circle(x, y, radius, 0xd66bff, 0.18)
            .setStrokeStyle(2, 0xd66bff, 0.85)
            .setDepth(3);

        const tickTimer = this.time.addEvent({
            delay: 450,
            repeat: Math.floor(durationMs / 450),
            callback: () => {
                if (!zone.active) return;
                for (const enemy of [...this.enemies.getChildren()]) {
                    if (!enemy.active) continue;
                    if (Phaser.Math.Distance.Between(x, y, enemy.x, enemy.y) <= radius + 10) {
                        enemy.applySlow?.(600, 0.65);
                        enemy.takeDamage(0.65, false);
                    }
                }
                if (this.boss && this.boss.active && Phaser.Math.Distance.Between(x, y, this.boss.x, this.boss.y) <= radius + 30) {
                    this.boss.takeDamage(0.75, false);
                }
            }
        });

        this.time.delayedCall(durationMs, () => {
            tickTimer.remove(false);
            if (zone.active) {
                this.tweens.add({
                    targets: zone,
                    alpha: 0,
                    duration: 240,
                    onComplete: () => zone.destroy()
                });
            }
        });
    }

    enemyKilled(enemy) {
        if (!enemy.active) return;

        const x = enemy.x;
        const y = enemy.y;

        const densityBalance = 1 / Math.max(1, this.difficulty.spawnCountMult ?? 1);
        const xpVal = Math.max(4, Math.round((enemy.xpValue ?? 10) * (this.difficulty.xpMult ?? 1) * (0.7 + 0.3 * densityBalance)));
        const scoreVal = Math.round((enemy.scoreValue ?? 12) * this.difficulty.scoreMult);
        const chipValue = Math.max(2, Math.round((enemy.creditValue ?? 4) * this.difficulty.creditMult * (0.65 + 0.35 * densityBalance)));

        Effects.explosion(this, x, y, 0xff9b42, enemy.category === "tank" ? 1.6 : 1.15);
        audioManager.playExplosion(this, enemy.category === "tank");

        enemy.destroy();

        this.player.score += scoreVal;
        this.player.kills += 1;

        if (enemy.category === "tank" || enemy.category === "heavy") {
            this.player.credits += 1;
        }

        if (this.player.hasPerk("vampiric_nanites") && this.player.kills % 4 === 0) {
            this.player.heal(4, true);
        }

        if (this.player.hasPerk("volatile_cores")) {
            const ring = this.add.circle(x, y, 10, 0xff5577, 0.2).setDepth(580);
            this.tweens.add({
                targets: ring,
                scale: 7,
                alpha: 0,
                duration: 240,
                onComplete: () => ring.destroy()
            });
            for (const other of [...this.enemies.getChildren()]) {
                if (other.active && Phaser.Math.Distance.Between(x, y, other.x, other.y) <= 75) {
                    other.takeDamage(1.1, false);
                }
            }
        }

        const crystal = new XPCrystal(this, x, y, xpVal, 9500);
        this.xpCrystals.add(crystal);

        const hpRatio = this.player.health / this.player.maxHealth;
        const medkitChance = hpRatio < 0.5 ? 0.2 : 0.09;
        const chipChance = 0.4 * densityBalance;
        const roll = Math.random();

        const bounds = this.getRoomBounds();
        const clampedX = Phaser.Math.Clamp(x + Phaser.Math.Between(-14, 14), bounds.x + 56, bounds.right - 56);
        const clampedY = Phaser.Math.Clamp(y + Phaser.Math.Between(-14, 14), 124, this.scale.height - 56);

        if (roll < medkitChance) {
            this.spawnMedkit(clampedX, clampedY, 8500);
        } else if (this.player.grenades < this.player.maxGrenades && roll < medkitChance + 0.09) {
            this.spawnGrenadePack(clampedX, clampedY, 8500);
        } else if (roll < medkitChance + 0.09 + chipChance) {
            this.spawnCreditChip(clampedX, clampedY, chipValue, 8000);
        }

        this.updateHUD();
        this.checkWaveProgress();
    }

    spawnMedkit(x, y, lifespanMs = 8500) {
        const medkit = new Medkit(this, x, y, null, lifespanMs);
        this.pickups.add(medkit);
    }

    spawnGrenadePack(x, y, lifespanMs = 8500) {
        const pack = new GrenadePickup(this, x, y, 1, lifespanMs);
        this.pickups.add(pack);
    }

    spawnCreditChip(x, y, amount = 4, lifespanMs = 8000) {
        const chip = new CreditChip(this, x, y, amount, lifespanMs);
        this.pickups.add(chip);
    }

    handleXPCollect(player, crystal) {
        if (!player.active || !crystal.active || this.levelUpQueued) return;

        const xpVal = crystal.xpValue;
        crystal.destroy();

        audioManager.playPickupXP(this);
        Effects.floatingText(this, player.x, player.y - 18, `+${xpVal} XP`, "#d66bff", "11px");

        const leveledUp = player.gainXP(xpVal);
        if (leveledUp) {
            this.triggerLevelUp();
        }
    }

    handlePickupCollect(player, pickup) {
        if (!player.active || !pickup.active) return;

        if (pickup instanceof Medkit) {
            if (player.health >= player.maxHealth) return;
            const amount = pickup.healAmount;
            pickup.destroy();
            audioManager.playMedkit(this);
            player.heal(amount, true);
        } else if (pickup instanceof GrenadePickup) {
            if (player.grenades >= player.maxGrenades) return;
            player.grenades = Math.min(player.maxGrenades, player.grenades + pickup.amount);
            pickup.destroy();
            audioManager.playPickupXP(this);
            Effects.floatingText(this, player.x, player.y - 20, `+${pickup.amount} GRENADE`, "#ff9b42", "12px");
            this.updateHUD();
        } else if (pickup instanceof CreditChip) {
            const amount = pickup.amount;
            pickup.destroy();
            audioManager.playPickupXP(this);
            player.credits += amount;
            Effects.floatingText(this, player.x, player.y - 18, `+${amount} CR`, "#ffdd33", "11px");
            this.updateHUD();
        }
    }

    triggerLevelUp() {
        if (this.levelUpQueued || this.scene.isPaused("GameScene") || this.scene.isActive("UpgradeScene")) {
            return;
        }
        this.levelUpQueued = true;

        audioManager.playLevelUp(this);
        Effects.levelUpRing(this, this.player.x, this.player.y);
        Effects.floatingText(this, this.player.x, this.player.y - 34, "LEVEL UP!", "#00eaff", "16px");

        this.scene.pause();
        this.scene.launch("UpgradeScene", { level: this.player.level });
        this.scene.bringToTop("UpgradeScene");
    }

    applyUpgrade(upgrade) {
        if (!this.player || !upgrade) return;
        upgrade.apply(this.player);
        this.player.upgrades.push(upgrade.id);
        this.updateHUD();
        Effects.floatingText(this, this.player.x, this.player.y - 28, upgrade.badge, upgrade.accentHex, "13px");

        if (this.player.xp >= this.player.xpToNext) {
            this.player.xp -= this.player.xpToNext;
            this.player.level++;
            this.player.xpToNext = Math.round(70 * Math.pow(1.26, Math.max(0, this.player.level - 1)));
            this.time.delayedCall(120, () => this.triggerLevelUp());
        }
    }

    checkWaveProgress() {
        if (this.bossActive) return;

        const remaining = Math.max(0, (this.enemiesToSpawn - this.spawnedEnemies) + this.enemies.countActive());
        const rmTag = this.roomIndex === 2 ? "RM B" : "RM A";
        this.waveText.setText(`${rmTag} • WAVE ${this.wave}/${this.wavesTotal}  |  HOSTILES: ${remaining}`);

        if (this.waveTransitionPending) return;
        if (this.spawnedEnemies < this.enemiesToSpawn) return;
        if (this.enemies.countActive() > 0) return;

        this.waveTransitionPending = true;

        if (this.player.waveBuffs.length > 0 || this.player.shield > 0) {
            this.player.clearWaveBuffs();
            this.updateHUD();
            Effects.floatingText(this, this.player.x, this.player.y - 32, "1-WAVE BUFF EXPIRED", "#89a3c4", "11px");
        }

        if (this.wave === 2 && this.roomIndex === 1 && this.hasRoomB) {
            this.saveCurrentProgress();
            this.openRoomAirlock();
            return;
        }

        if (this.wave < this.wavesTotal) {
            this.waveText.setText("WAVE CLEARED!");
            this.saveCurrentProgress();
            this.showWavePrepBanner(this.wave + 1, () => this.startWave(), false);
        } else if (this.levelConfig.hasBoss) {
            this.waveText.setText(`WAVE ${this.wavesTotal} CLEARED!`);
            this.saveCurrentProgress();
            this.showWavePrepBanner(this.wavesTotal + 1, () => this.startBossFight(), true);
        } else {
            this.showExitPortal();
        }
    }

    openRoomAirlock() {
        if (this.roomDoorOpen) return;
        this.roomDoorOpen = true;

        if (this.airlockDoorSprites) {
            for (const sp of this.airlockDoorSprites) {
                if (!sp.active) continue;
                if (sp.body) sp.body.enable = false;
                if (this.anims.exists("door_sliding_anim")) {
                    sp.play("door_sliding_anim");
                }
                sp.setAlpha(0.45);
            }
        }

        this.player.body.setBoundsRectangle(this.getRoomBounds());

        this.airlockGuide = this.add.text(906, 232, "WALK INTO ROOM B >>>", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            fontStyle: "bold",
            color: "#44ff88",
            backgroundColor: "#060b16",
            padding: { x: 6, y: 3 }
        }).setOrigin(1, 0.5).setDepth(590);

        this.tweens.add({
            targets: this.airlockGuide,
            x: 926,
            duration: 500,
            yoyo: true,
            repeat: -1
        });

        this.waveText.setText("AIRLOCK OPEN! WALK RIGHT INTO ROOM B >>>");
        audioManager.playSfx(this, "sfx_alert", { volume: 0.6, rate: 1.15 });
    }

    lockIntoRoomB() {
        if (this.roomIndex === 2) return;
        this.roomIndex = 2;
        this.roomDoorOpen = false;

        if (this.airlockGuide?.active) {
            this.airlockGuide.destroy();
        }

        if (this.airlockDoorSprites) {
            for (const sp of this.airlockDoorSprites) {
                if (!sp.active) continue;
                sp.stop();
                sp.setTexture("door_sliding");
                sp.setAlpha(1);
                if (sp.body) sp.body.enable = true;
            }
        }
        this.player.body.setBoundsRectangle(this.getRoomBounds());

        this.tweens.add({
            targets: this.cameras.main,
            scrollX: 960,
            duration: 360,
            ease: "Cubic.easeOut"
        });

        if (this.levelConfig.roomB?.hasLaserNodes) {
            this.createLaserHazard(960 + 480, 200, 960 + 480, 390);
        }

        const accentHex = "#" + this.levelConfig.accent.toString(16).padStart(6, "0");
        const roomBanner = this.add.text(
            this.scale.width / 2,
            134,
            `ROOM B // ${this.levelConfig.roomB.name}`,
            {
                fontFamily: MONO_FONT,
                fontSize: "16px",
                fontStyle: "bold",
                color: accentHex,
                backgroundColor: "#060b16",
                padding: { x: 14, y: 6 }
            }
        ).setOrigin(0.5).setDepth(1100).setScrollFactor(0);

        this.tweens.add({
            targets: roomBanner,
            alpha: 0,
            duration: 400,
            delay: 1400,
            onComplete: () => roomBanner.destroy()
        });

        this.showWavePrepBanner(this.wave + 1, () => this.startWave(), false);
    }

    createLaserHazard(x1, y1, x2, y2) {
        const beam = this.add.rectangle(x1, (y1 + y2) / 2, 8, Math.abs(y2 - y1), 0xff3355, 0)
            .setDepth(575);
        const warnLine = this.add.rectangle(x1, (y1 + y2) / 2, 2, Math.abs(y2 - y1), 0xff9b42, 0.25)
            .setDepth(574);

        let state = "off";
        const cycle = this.time.addEvent({
            delay: 1100,
            loop: true,
            callback: () => {
                if (this.roomIndex !== 2 || !beam.active) return;
                if (state === "off") {
                    state = "warn";
                    warnLine.setFillStyle(0xffdd33, 0.75);
                    beam.setFillStyle(0xff3355, 0);
                } else if (state === "warn") {
                    state = "active";
                    warnLine.setFillStyle(0xff3355, 0.9);
                    beam.setFillStyle(0xff3355, 0.72);
                } else {
                    state = "off";
                    warnLine.setFillStyle(0xff9b42, 0.2);
                    beam.setFillStyle(0xff3355, 0);
                }
            }
        });

        const dmgTick = this.time.addEvent({
            delay: 200,
            loop: true,
            callback: () => {
                if (state !== "active" || !this.player?.active) return;
                if (Math.abs(this.player.x - x1) < 18 && this.player.y >= y1 && this.player.y <= y2) {
                    this.player.takeDamage(12, this.time.now);
                }
            }
        });

        this.laserTimers.push(cycle, dmgTick);
    }

    startBossFight() {
        if (this.bossActive) return;
        this.bossActive = true;
        this.clearIntermissionUI();

        const { width } = this.scale;
        const offsetX = this.roomIndex === 2 && this.hasRoomB ? 960 : 0;

        audioManager.playSfx(this, "sfx_alert", { volume: 0.75, rate: 0.9 });
        audioManager.playMusic(this, "music_boss");

        this.waveText.setText("FINAL BOSS // CORE GUARDIAN");

        const warn = this.add.text(width / 2, 162, "WARNING: CORE GUARDIAN ACTIVATED", {
            fontFamily: MONO_FONT,
            fontSize: "22px",
            fontStyle: "bold",
            color: "#ff3355",
            backgroundColor: "#090612",
            padding: { x: 18, y: 8 }
        }).setOrigin(0.5).setDepth(1100).setScrollFactor(0);

        this.tweens.add({
            targets: warn,
            alpha: 0.25,
            duration: 240,
            yoyo: true,
            repeat: 4,
            onComplete: () => warn.destroy()
        });

        this.boss = new Boss(this, offsetX + width / 2, 195);
        this.boss.body.setBoundsRectangle(this.getRoomBounds());
        this.physics.add.collider(this.boss, this.wallGroup);
        this.physics.add.overlap(this.bullets, this.boss, this.handleBulletHit, null, this);
        this.physics.add.overlap(this.player, this.boss, this.handleEnemyContact, null, this);

        this.createBossHUD();
        Effects.levelUpRing(this, this.boss.x, this.boss.y);
    }

    spawnBossMinions(count = 2) {
        const offsetX = this.roomIndex === 2 && this.hasRoomB ? 960 : 0;
        const droneConfig = this.levelConfig.enemyTypes.find(e => e.type === "plasma_drone")
            || this.levelConfig.enemyTypes[0];
        for (let i = 0; i < count; i++) {
            const x = offsetX + (i % 2 === 0 ? 110 : this.scale.width - 110);
            const y = 160;
            const drone = new Enemy(this, x, y, droneConfig);
            this.enemies.add(drone);
            Effects.levelUpRing(this, x, y);
        }
    }

    bossDefeated(boss) {
        if (!boss.active || this.isTransitioning) return;
        this.isTransitioning = true;

        const bx = boss.x;
        const by = boss.y;

        this.player.score += Math.round(boss.scoreValue * this.difficulty.scoreMult);
        this.player.kills += 1;
        this.updateHUD();

        this.enemyBullets.clear(true, true);
        this.enemies.clear(true, true);

        boss.destroy();
        if (this.bossHudGroup) {
            this.bossHudGroup.destroy(true);
            this.bossHudGroup = null;
        }

        audioManager.playExplosion(this, true);
        Effects.grenadeExplosion(this, bx, by, 150);
        this.cameras.main.shake(450, 0.012);

        this.time.delayedCall(300, () => {
            Effects.explosion(this, bx - 35, by + 18, 0xd66bff, 1.8);
            audioManager.playExplosion(this, true);
        });
        this.time.delayedCall(600, () => {
            Effects.explosion(this, bx + 35, by - 20, 0x00eaff, 2.0);
            audioManager.playVictory(this);
        });

        SaveSystem.clearProgress();
        SaveSystem.clearSectorCheckpoint();
        const recordInfo = SaveSystem.recordRunResult({
            score: this.player.score,
            difficultyId: this.difficulty.id,
            difficultyName: this.difficulty.name,
            kills: this.player.kills,
            elapsedTime: this.elapsedTime,
            sector: this.levelConfig.name,
            weaponName: this.player.getCurrentWeapon().name,
            victory: true
        });

        this.waveText.setText("CORE GUARDIAN DESTROYED!");

        this.time.delayedCall(1500, () => {
            this.input.setDefaultCursor("default");
            this.scene.start("VictoryScene", {
                score: this.player.score,
                highScore: recordInfo.overallBest,
                diffBest: recordInfo.diffBest,
                isNewRecord: recordInfo.isNewRecord,
                difficultyName: this.difficulty.name,
                weaponName: this.player.getCurrentWeapon().name,
                kills: this.player.kills,
                elapsedTime: this.elapsedTime,
                level: this.player.level
            });
        });
    }

    showExitPortal() {
        if (this.exitAvailable) return;
        this.exitAvailable = true;

        const offsetX = this.roomIndex === 2 && this.hasRoomB ? 960 : 0;
        const x = offsetX + this.scale.width - 75;
        const y = this.scale.height - 75;

        if (this.textures.exists("portal_sheet") && this.anims.exists("portal_anim")) {
            this.exitPortal = this.add.sprite(x, y, "portal_sheet", 0)
                .setScale(3.4)
                .setDepth(5)
                .play("portal_anim");
        } else {
            this.exitPortal = this.add.circle(x, y, 26, this.levelConfig.accent, 0.35)
                .setStrokeStyle(3, this.levelConfig.accent)
                .setDepth(5);
        }

        const glow = this.add.circle(x, y, 36, this.levelConfig.accent, 0.14)
            .setStrokeStyle(2, this.levelConfig.accent, 0.7)
            .setDepth(4);

        this.tweens.add({
            targets: glow,
            scale: 1.25,
            alpha: 0.35,
            duration: 750,
            yoyo: true,
            repeat: -1
        });

        const kb = this.sceneKeybinds || SaveSystem.loadKeybinds();
        this.add.text(x, y + 36, `PRESS [${kb.interact}]`, {
            fontFamily: MONO_FONT,
            fontSize: "13px",
            color: "#ffffff",
            fontStyle: "bold",
            backgroundColor: "#060b16",
            padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setDepth(6);

        this.waveText.setText(`SECTOR CLEARED! GO TO PORTAL [${kb.interact}]`);
        audioManager.playSfx(this, "sfx_alert", { volume: 0.55, rate: 1.15 });
    }

    advanceLevel() {
        if (this.currentLevel < levels.length) {
            const nextLevel = this.currentLevel + 1;
            const sectorBonus = Math.round((40 + this.currentLevel * 20) * this.difficulty.creditMult);

            this.input.setDefaultCursor("default");
            this.scene.start("ShopScene", {
                mode: "sector",
                nextLevel,
                clearedSectorName: this.levelConfig.name,
                difficultyId: this.difficulty.id,
                playerStats: this.player.exportStats(),
                elapsedTime: this.elapsedTime,
                sectorBonus
            });
        }
    }

    saveCurrentProgress() {
        if (!this.player || this.player.health <= 0) return;
        SaveSystem.saveProgress({
            currentLevel: this.currentLevel,
            difficultyId: this.difficulty.id,
            playerStats: this.player.exportStats(),
            elapsedTime: this.elapsedTime
        });
    }

    gameOver() {
        if (this.isTransitioning) return;
        this.isTransitioning = true;

        this.clearIntermissionUI();
        this.physics.pause();
        if (this.spawnTimer) this.spawnTimer.remove(false);

        audioManager.playDefeat(this);
        audioManager.stopMusic();

        SaveSystem.clearProgress();
        const recordInfo = SaveSystem.recordRunResult({
            score: this.player.score,
            difficultyId: this.difficulty.id,
            difficultyName: this.difficulty.name,
            kills: this.player.kills,
            elapsedTime: this.elapsedTime,
            sector: this.levelConfig.name,
            weaponName: this.player.getCurrentWeapon().name,
            victory: false
        });

        this.input.setDefaultCursor("default");
        this.scene.start("GameOverScene", {
            score: this.player.score,
            highScore: recordInfo.overallBest,
            diffBest: recordInfo.diffBest,
            isNewRecord: recordInfo.isNewRecord,
            difficultyName: this.difficulty.name,
            kills: this.player.kills,
            elapsedTime: this.elapsedTime,
            sector: this.levelConfig.name,
            wave: this.bossActive ? "BOSS" : `${this.wave}/${this.wavesTotal}`
        });
    }

    createLevelFloor() {
        const tileSize = 32;
        const columns = this.hasRoomB ? 60 : 30;
        const rows = 15;

        const floorTiles = [
            "floor_plate_1",
            "floor_plate_1",
            "floor_plate_2",
            "floor_plate_3",
            "floor_grate"
        ];

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < columns; col++) {
                let texture = Phaser.Utils.Array.GetRandom(floorTiles);
                if (this.levelConfig.floorPattern === "factory" && (row === 2 || row === 12) && col % 3 === 0) {
                    texture = "floor_hazard";
                } else if (this.levelConfig.floorPattern === "cryo" && (col % 15 === 7)) {
                    texture = "floor_grate";
                } else if (this.levelConfig.floorPattern === "nexus" && (row === 7 || col % 30 === 15)) {
                    texture = "floor_grate";
                }

                this.add.image(
                    col * tileSize,
                    this.hudHeight + row * tileSize,
                    texture
                )
                    .setOrigin(0, 0)
                    .setScale(2)
                    .setTint(this.levelConfig.floorTint)
                    .setDepth(-10);
            }
        }
    }

    createLevelWalls() {
        const tileSize = 32;
        const columns = this.hasRoomB ? 60 : 30;
        const startY = this.hudHeight;
        const bottomY = this.scale.height - tileSize;

        this.wallGroup = this.physics.add.staticGroup();

        const addWall = (x, y, tex = "wall") => {
            const wall = this.wallGroup.create(x, y, tex);
            wall.setOrigin(0, 0);
            wall.setScale(2);
            wall.setTint(this.levelConfig.wallTint);
            wall.setDepth(y + 32);
            wall.refreshBody();
            return wall;
        };

        for (let col = 0; col < columns; col++) {
            const topTex = col % 6 === 3 ? "wall_panel_light" : col % 5 === 2 ? "wall_vent" : "wall";
            addWall(col * tileSize, startY, topTex);
            addWall(col * tileSize, bottomY, "wall");
        }

        for (let y = startY + tileSize; y < bottomY; y += tileSize) {
            addWall(0, y, "wall");
            addWall((columns - 1) * tileSize, y, "wall");
        }
        
        if (this.hasRoomB) {
            for (let y = startY + tileSize; y < bottomY; y += tileSize) {
                if (y >= 260 && y <= 336) continue;
                addWall(944, y, "wall");
            }
            this.createAirlockBlocker();
        }
    }

    createAirlockBlocker() {
        this.airlockBlocker = this.physics.add.staticGroup();
        this.airlockDoorSprites = [];

        for (const dy of [268, 300]) {
            const door = this.airlockBlocker.create(960, dy + 16, "door_sliding");
            door.setScale(2);
            door.setTint(this.levelConfig.accent);
            door.setDepth(dy + 32);
            door.refreshBody();
            this.airlockDoorSprites.push(door);
        }
    }

    createLevelObjects() {
        this.obstacleGroup = this.physics.add.staticGroup();
        this.explosiveBarrels = this.physics.add.staticGroup();

        this.buildRoomObjects(this.levelConfig, 0);
        if (this.hasRoomB) {
            this.buildRoomObjects(this.levelConfig.roomB, 960);
        }
    }

    buildRoomObjects(roomData, offsetX = 0) {
        if (!roomData) return;

        for (const item of roomData.obstacles || []) {
            if (item.explosive) {
                const barrel = this.explosiveBarrels.create(item.x + offsetX, item.y, item.texture);
                barrel.setScale(item.scale ?? 2);
                barrel.setDepth(item.y);
                barrel.barrelHp = 2;
                barrel.refreshBody();
                continue;
            }

            const object = this.obstacleGroup.create(item.x + offsetX, item.y, item.texture);
            object.setScale(item.scale ?? 2);
            object.setDepth(item.y);
            object.refreshBody();

            if (item.anim && this.anims.exists(item.anim)) {
                object.play(item.anim);
            }
        }

        for (const item of roomData.decorations || []) {
            const scale = item.scale ?? 2;
            const sprite = this.add.sprite(item.x + offsetX, item.y, item.texture)
                .setScale(scale)
                .setDepth(item.texture === "cable_floor" ? -4 : item.y);

            if (item.anim && this.anims.exists(item.anim)) {
                sprite.play(item.anim);
            }
        }
    }

    destroyBullet(bullet) {
        if (!bullet.active) return;
        const hitX = bullet.x;
        const hitY = bullet.y;
        bullet.destroy();
        Effects.impact(this, hitX, hitY, 0xffaa44);
    }

    handleEnemyBulletHit(obj1, obj2) {
        const player = obj1 === this.player ? obj1 : obj2;
        const bullet = obj1 === this.player ? obj2 : obj1;
        if (!player?.active || !bullet?.active) return;
        const x = bullet.x;
        const y = bullet.y;
        const dmg = bullet.damage;
        bullet.destroy();
        Effects.impact(this, x, y, 0xff5533);
        player.takeDamage(dmg, this.time.now);
    }

    destroyEnemyBullet(bullet) {
        if (!bullet.active) return;
        const x = bullet.x;
        const y = bullet.y;
        bullet.destroy();
        Effects.impact(this, x, y, 0xff5533);
    }
}
