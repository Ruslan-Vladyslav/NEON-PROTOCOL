import Bullet from "./Bullet.js";
import Grenade from "./Grenade.js";
import Effects from "./Effects.js";
import weapons, { getWeaponById, getGrenadeById } from "../data/weapons.js";
import SaveSystem from "../systems/SaveSystem.js";
import audioManager from "../systems/AudioManager.js";

const Phaser = window.Phaser;

export function calcXpToNext(level) {
    return Math.round(70 * Math.pow(1.26, Math.max(0, level - 1)));
}

export default class Player extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, savedStats = null) {
        const custom = SaveSystem.loadCustomization();
        super(scene, x, y, custom.bodyKey || "player_body_1");

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.custom = custom;
        this.setScale(1.5);
        this.setDepth(10);

        this.body.setCollideWorldBounds(true);
        const bounds = scene.getRoomBounds
            ? scene.getRoomBounds()
            : new Phaser.Geom.Rectangle(0, 76, scene.scale.width, scene.scale.height - 76);
        this.body.setBoundsRectangle(bounds);
        this.body.setSize(16, 13);
        this.body.setOffset(3, 0);

        // Core & progression stats
        this.speed = savedStats?.speed ?? 240;
        this.fireRate = savedStats?.fireRate ?? 250;
        this.bulletSpeed = savedStats?.bulletSpeed ?? 650;
        this.bulletDamage = savedStats?.bulletDamage ?? 1;
        this.critChance = savedStats?.critChance ?? 0.05;
        this.hpRegen = savedStats?.hpRegen ?? 0;

        this.maxHealth = savedStats?.maxHealth ?? 100;
        this.health = savedStats?.health ?? this.maxHealth;

        this.score = savedStats?.score ?? 0;
        this.credits = savedStats?.credits ?? 0;
        this.xp = savedStats?.xp ?? 0;
        this.level = savedStats?.level ?? 1;
        this.xpToNext = savedStats?.xpToNext ?? calcXpToNext(this.level);
        this.kills = savedStats?.kills ?? 0;

        this.maxGrenades = savedStats?.maxGrenades ?? 3;
        this.grenades = savedStats?.grenades ?? this.maxGrenades;

        this.upgrades = savedStats?.upgrades ? [...savedStats.upgrades] : [];
        this.unlockedWeapons = savedStats?.unlockedWeapons?.length
            ? [...savedStats.unlockedWeapons]
            : ["pulse_smg"];
        this.equippedWeapon = savedStats?.equippedWeapon || "pulse_smg";

        this.unlockedGrenades = savedStats?.unlockedGrenades?.length
            ? [...savedStats.unlockedGrenades]
            : ["frag"];
        this.equippedGrenade = savedStats?.equippedGrenade || "frag";

        this.perks = savedStats?.perks ? [...savedStats.perks] : [];
        this.waveBuffs = savedStats?.waveBuffs ? [...savedStats.waveBuffs] : [];
        this.shield = savedStats?.shield ?? 0;

        // Visual attachments (custom suit + custom head + swappable weapon sprite + shield ring)
        const currentWeapon = this.getCurrentWeapon();
        this.weaponSprite = scene.add.sprite(x, y, currentWeapon.attachKey || "weapon_attach_1")
            .setScale(1.5)
            .setDepth(this.depth + 0.1);
        this.headSprite = scene.add.sprite(x, y, custom.headKey || "player_head_1")
            .setScale(1.45)
            .setDepth(this.depth + 0.2);

        this.shieldRing = scene.add.circle(x, y, 25, custom.accentColor || 0x00eaff, 0.12)
            .setStrokeStyle(2, custom.accentColor || 0x00eaff, 0.85)
            .setDepth(this.depth + 0.3)
            .setVisible(this.shield > 0);

        this.lastShot = 0;
        this.lastDamage = -1000;
        this.lastGrenade = -1000;

        // Dash parameters
        this.dashCooldown = 1400;
        this.dashDuration = 160;
        this.dashSpeed = 700;
        this.lastDash = -this.dashCooldown;
        this.isDashing = false;
        this.dashTimer = null;
        this.ghostTimer = null;
        this.dashDir = new Phaser.Math.Vector2(1, 0);

        this.regenAccumulator = 0;

        this.reloadKeybinds();
        this.syncAttachments(0);
    }

    reloadKeybinds() {
        const kb = SaveSystem.loadKeybinds();
        this.keybinds = kb;
        this.keys = this.scene.input.keyboard.addKeys({
            up: kb.moveUp,
            down: kb.moveDown,
            left: kb.moveLeft,
            right: kb.moveRight,
            dash: kb.dash,
            grenade: kb.grenade,
            cycleGrenade: kb.cycleGrenade,
            cycleWeapon: kb.cycleWeapon,
            w1: "ONE",
            w2: "TWO",
            w3: "THREE",
            w4: "FOUR",
            w5: "FIVE"
        });
    }

    hasPerk(id) {
        return this.perks.includes(id);
    }

    hasWaveBuff(id) {
        return this.waveBuffs.includes(id);
    }

    clearWaveBuffs() {
        this.waveBuffs = [];
        this.shield = 0;
        if (this.shieldRing?.active) {
            this.shieldRing.setVisible(false);
        }
    }

    getCurrentWeapon() {
        return getWeaponById(this.equippedWeapon);
    }

    getCurrentGrenade() {
        return getGrenadeById(this.equippedGrenade);
    }

    getEffectiveSpeed() {
        let mult = 1;
        if (this.hasPerk("overclock_dash")) mult += 0.12;
        if (this.hasWaveBuff("wave_magnet")) mult += 0.2;
        return Math.round(this.speed * mult);
    }

    getEffectiveDashCooldown() {
        return this.hasPerk("overclock_dash") ? Math.round(this.dashCooldown * 0.75) : this.dashCooldown;
    }

    exportStats() {
        return {
            speed: this.speed,
            fireRate: this.fireRate,
            bulletSpeed: this.bulletSpeed,
            bulletDamage: this.bulletDamage,
            critChance: this.critChance,
            hpRegen: this.hpRegen,
            maxHealth: this.maxHealth,
            health: this.health,
            score: this.score,
            credits: this.credits,
            xp: this.xp,
            level: this.level,
            xpToNext: this.xpToNext,
            kills: this.kills,
            maxGrenades: this.maxGrenades,
            grenades: this.grenades,
            upgrades: [...this.upgrades],
            unlockedWeapons: [...this.unlockedWeapons],
            equippedWeapon: this.equippedWeapon,
            unlockedGrenades: [...this.unlockedGrenades],
            equippedGrenade: this.equippedGrenade,
            perks: [...this.perks],
            waveBuffs: [...this.waveBuffs],
            shield: this.shield
        };
    }

    updateWeaponTexture() {
        const w = this.getCurrentWeapon();
        if (this.weaponSprite?.active && this.scene.textures.exists(w.attachKey)) {
            this.weaponSprite.setTexture(w.attachKey);
        }
    }

    cycleWeapon() {
        if (this.unlockedWeapons.length <= 1) return;
        const idx = this.unlockedWeapons.indexOf(this.equippedWeapon);
        const nextIdx = (idx + 1) % this.unlockedWeapons.length;
        this.equippedWeapon = this.unlockedWeapons[nextIdx];
        this.updateWeaponTexture();
        const w = this.getCurrentWeapon();
        audioManager.playButtonClick(this.scene);
        Effects.floatingText(this.scene, this.x, this.y - 24, w.name, w.accentHex, "12px");
        this.scene.updateHUD();
    }

    selectWeaponBySlot(slotIndex) {
        const w = weapons[slotIndex];
        if (!w || !this.unlockedWeapons.includes(w.id)) return;
        if (this.equippedWeapon === w.id) return;
        this.equippedWeapon = w.id;
        this.updateWeaponTexture();
        audioManager.playButtonClick(this.scene);
        Effects.floatingText(this.scene, this.x, this.y - 24, w.name, w.accentHex, "12px");
        this.scene.updateHUD();
    }

    cycleGrenadeType() {
        if (this.unlockedGrenades.length <= 1) return;
        const idx = this.unlockedGrenades.indexOf(this.equippedGrenade);
        const nextIdx = (idx + 1) % this.unlockedGrenades.length;
        this.equippedGrenade = this.unlockedGrenades[nextIdx];
        const g = this.getCurrentGrenade();
        audioManager.playButtonClick(this.scene);
        Effects.floatingText(this.scene, this.x, this.y - 24, g.fullName, g.colorHex, "12px");
        this.scene.updateHUD();
    }

    syncAttachments(aimAngle) {
        const forwardDist = 11;
        const sideDist = 4;
        const perp = aimAngle + Math.PI / 2;

        if (this.weaponSprite?.active) {
            this.weaponSprite.setPosition(
                this.x + Math.cos(aimAngle) * forwardDist + Math.cos(perp) * sideDist,
                this.y + Math.sin(aimAngle) * forwardDist + Math.sin(perp) * sideDist
            );
            this.weaponSprite.setRotation(this.rotation);
            this.weaponSprite.setDepth(this.depth + 0.1);
        }

        if (this.headSprite?.active) {
            this.headSprite.setPosition(
                this.x - Math.cos(aimAngle) * 3,
                this.y - Math.sin(aimAngle) * 3
            );
            this.headSprite.setRotation(this.rotation);
            this.headSprite.setDepth(this.depth + 0.2);
        }

        if (this.shieldRing?.active) {
            this.shieldRing.setPosition(this.x, this.y);
            this.shieldRing.setDepth(this.depth + 0.3);
            this.shieldRing.setVisible(this.shield > 0);
        }
    }

    update(time, delta) {
        if (!this.active) return;

        if (this.hpRegen > 0 && this.health > 0 && this.health < this.maxHealth) {
            this.regenAccumulator += this.hpRegen * (delta / 1000);
            if (this.regenAccumulator >= 1) {
                const healAmount = Math.floor(this.regenAccumulator);
                this.regenAccumulator -= healAmount;
                this.heal(healAmount, false);
            }
        }

        if (Phaser.Input.Keyboard.JustDown(this.keys.cycleWeapon)) {
            this.cycleWeapon();
        }
        if (Phaser.Input.Keyboard.JustDown(this.keys.cycleGrenade)) {
            this.cycleGrenadeType();
        }
        if (Phaser.Input.Keyboard.JustDown(this.keys.w1)) this.selectWeaponBySlot(0);
        if (Phaser.Input.Keyboard.JustDown(this.keys.w2)) this.selectWeaponBySlot(1);
        if (Phaser.Input.Keyboard.JustDown(this.keys.w3)) this.selectWeaponBySlot(2);
        if (Phaser.Input.Keyboard.JustDown(this.keys.w4)) this.selectWeaponBySlot(3);
        if (Phaser.Input.Keyboard.JustDown(this.keys.w5)) this.selectWeaponBySlot(4);

        const pointer = this.scene.input.activePointer;
        const worldPt = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const angle = Phaser.Math.Angle.Between(
            this.x,
            this.y,
            worldPt.x,
            worldPt.y
        );
        this.rotation = angle - Math.PI / 2;

        if (Phaser.Input.Keyboard.JustDown(this.keys.dash)) {
            this.tryDash(time, angle);
        }

        if (Phaser.Input.Keyboard.JustDown(this.keys.grenade)) {
            this.tryThrowGrenade(time);
        }

        if (this.isDashing) {
            this.body.setVelocity(
                this.dashDir.x * this.dashSpeed,
                this.dashDir.y * this.dashSpeed
            );
            this.syncAttachments(angle);
            return;
        }

        let vx = 0;
        let vy = 0;
        if (this.keys.left.isDown) vx--;
        if (this.keys.right.isDown) vx++;
        if (this.keys.up.isDown) vy--;
        if (this.keys.down.isDown) vy++;

        const direction = new Phaser.Math.Vector2(vx, vy);
        if (direction.lengthSq() > 0) {
            direction.normalize();
        }

        const moveSpeed = this.getEffectiveSpeed();
        this.body.setVelocity(
            direction.x * moveSpeed,
            direction.y * moveSpeed
        );

        this.syncAttachments(angle);

        if (pointer.isDown) {
            this.shoot(time);
        }
    }

    tryDash(time, aimAngle) {
        const cooldown = this.getEffectiveDashCooldown();
        if (this.isDashing || time - this.lastDash < cooldown) {
            return;
        }

        let vx = 0;
        let vy = 0;
        if (this.keys.left.isDown) vx--;
        if (this.keys.right.isDown) vx++;
        if (this.keys.up.isDown) vy--;
        if (this.keys.down.isDown) vy++;

        if (vx === 0 && vy === 0) {
            this.dashDir.set(Math.cos(aimAngle), Math.sin(aimAngle));
        } else {
            this.dashDir.set(vx, vy).normalize();
        }

        this.isDashing = true;
        this.lastDash = time;
        const dashColor = this.custom?.accentColor ?? 0x66ffff;
        this.setTint(dashColor);
        this.headSprite?.setTint(dashColor);
        this.weaponSprite?.setTint(dashColor);

        audioManager.playDash(this.scene);
        Effects.dashGhost(this.scene, this, dashColor);

        this.ghostTimer = this.scene.time.addEvent({
            delay: 35,
            repeat: 3,
            callback: () => {
                if (this.active) Effects.dashGhost(this.scene, this, dashColor);
            }
        });

        this.dashTimer = this.scene.time.delayedCall(this.dashDuration, () => {
            this.isDashing = false;
            if (this.active) {
                this.clearTint();
                this.headSprite?.clearTint();
                this.weaponSprite?.clearTint();
            }
        });
    }

    getDashProgress(time) {
        const cooldown = this.getEffectiveDashCooldown();
        const elapsed = time - this.lastDash;
        if (elapsed >= cooldown) return 1;
        return Math.max(0, elapsed / cooldown);
    }

    tryThrowGrenade(time) {
        if (this.grenades <= 0 || time - this.lastGrenade < 350) {
            return;
        }

        this.lastGrenade = time;
        this.grenades--;

        const pointer = this.scene.input.activePointer;
        const worldPt = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const grenadeDamage = 4 + (this.bulletDamage - 1) * 1.5;

        const grenade = new Grenade(
            this.scene,
            this.x,
            this.y,
            worldPt.x,
            worldPt.y,
            grenadeDamage,
            this.equippedGrenade
        );

        if (this.scene.grenadesGroup) {
            this.scene.grenadesGroup.add(grenade);
        }

        audioManager.playGrenadeThrow(this.scene);
        this.scene.updateHUD();
    }

    shoot(time) {
        const weapon = this.getCurrentWeapon();
        const overdriveMult = this.hasWaveBuff("wave_overdrive") ? 0.8 : 1;
        const effectiveFireRate = Math.max(55, Math.round(this.fireRate * weapon.fireRateMult * overdriveMult));

        if (!this.active || time - this.lastShot < effectiveFireRate) return;

        this.lastShot = time;

        const pointer = this.scene.input.activePointer;
        const worldPt = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const baseAngle = Phaser.Math.Angle.Between(
            this.x,
            this.y,
            worldPt.x,
            worldPt.y
        );

        const muzzleX = this.x + Math.cos(baseAngle) * 24;
        const muzzleY = this.y + Math.sin(baseAngle) * 24;

        const effectiveCrit = Math.min(0.85, this.critChance + (weapon.critBonus ?? 0));
        const isCrit = Math.random() < effectiveCrit;
        const dmgBuff = this.hasWaveBuff("wave_overdrive") ? 1.35 : 1;
        const baseDmg = this.bulletDamage * weapon.damageMult * dmgBuff;
        const finalDmg = isCrit ? +(baseDmg * 2).toFixed(2) : +baseDmg.toFixed(2);
        const speed = Math.round(this.bulletSpeed * weapon.speedMult);

        Effects.muzzle(
            this.scene,
            muzzleX,
            muzzleY,
            baseAngle,
            isCrit ? 0xffdd33 : weapon.bulletColor
        );

        const pellets = weapon.pellets ?? 1;

        for (let i = 0; i < pellets; i++) {
            let spawnX = muzzleX;
            let spawnY = muzzleY;
            let shotAngle = baseAngle;

            if (weapon.parallel && pellets === 2) {
                const offsetSide = i === 0 ? -7 : 7;
                const perpAngle = baseAngle + Math.PI / 2;
                spawnX += Math.cos(perpAngle) * offsetSide;
                spawnY += Math.sin(perpAngle) * offsetSide;
                shotAngle += (i === 0 ? -0.015 : 0.015);
            } else if (pellets > 1) {
                const t = pellets === 1 ? 0 : (i / (pellets - 1)) - 0.5;
                shotAngle += t * weapon.spread;
            }

            const bullet = new Bullet(
                this.scene,
                spawnX,
                spawnY,
                shotAngle,
                {
                    speed,
                    damage: finalDmg,
                    isCrit,
                    pierce: weapon.pierce ?? 0,
                    color: weapon.bulletColor,
                    radius: weapon.bulletRadius ?? 5
                }
            );

            this.scene.bullets.add(bullet);
            bullet.body.setVelocity(
                Math.cos(shotAngle) * speed,
                Math.sin(shotAngle) * speed
            );
        }

        audioManager.playPlayerShoot(this.scene);
    }

    heal(amount, showText = true) {
        const before = this.health;
        this.health = Math.min(this.maxHealth, this.health + amount);
        const gained = this.health - before;
        if (gained > 0 && showText) {
            Effects.floatingText(this.scene, this.x, this.y - 20, `+${gained} HP`, "#44ff88", "14px");
        }
        this.scene.updateHUD();
        return gained;
    }

    gainXP(amount) {
        this.xp += amount;
        this.scene.updateHUD();

        if (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.level++;
            this.xpToNext = calcXpToNext(this.level);
            return true;
        }
        return false;
    }

    takeDamage(amount, time) {
        if (!this.active || this.isDashing) return;
        if (time - this.lastDamage < 650) return;

        this.lastDamage = time;

        let remainingDmg = amount;
        if (this.shield > 0) {
            const absorbed = Math.min(this.shield, remainingDmg);
            this.shield -= absorbed;
            remainingDmg -= absorbed;
            Effects.floatingText(this.scene, this.x, this.y - 26, `SHIELD -${absorbed}`, "#00eaff", "11px");
            if (this.shield <= 0 && this.shieldRing?.active) {
                this.shieldRing.setVisible(false);
            }
        }

        if (remainingDmg > 0) {
            this.health = Math.max(0, this.health - remainingDmg);
            Effects.playerHit(this.scene);
        }

        audioManager.playPlayerDamage(this.scene);
        this.scene.updateHUD();

        if (this.health <= 0) {
            this.scene.gameOver();
        }
    }

    destroy(fromScene) {
        if (this.dashTimer) this.dashTimer.remove(false);
        if (this.ghostTimer) this.ghostTimer.remove(false);
        if (this.weaponSprite?.active) this.weaponSprite.destroy();
        if (this.headSprite?.active) this.headSprite.destroy();
        if (this.shieldRing?.active) this.shieldRing.destroy();
        super.destroy(fromScene);
    }
}
