import EnemyBullet from "./EnemyBullet.js";
import Effects from "./Effects.js";
import audioManager from "../systems/AudioManager.js";

const Phaser = window.Phaser;

export default class Enemy extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, config = {}) {
        const category = config.category ?? "bot";
        let textureKey = "enemyRobot";
        let rotationOffset = -Math.PI / 2;
        let keepUpright = false;

        if (category === "drone") {
            textureKey = "enemyTurret";
            rotationOffset = Math.PI / 2;
        } else if (category === "tank") {
            textureKey = "enemyTank";
            rotationOffset = Math.PI;
        } else if (category === "mutant_1") {
            textureKey = "inmate_1_sheet";
            keepUpright = true;
        } else if (category === "mutant_2") {
            textureKey = "inmate_2_sheet";
            keepUpright = true;
        } else if (category === "mutant_3") {
            textureKey = "inmate_3_sheet";
            keepUpright = true;
        } else if (category === "spore_plant") {
            textureKey = "plant";
            keepUpright = true;
        }

        super(scene, x, y, textureKey);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.type = config.type ?? "security";
        this.category = category;
        this.enemyName = config.name ?? "Security Bot";
        this.rotationOffset = rotationOffset;
        this.keepUpright = keepUpright;

        const diff = scene.difficulty || { enemyHpMult: 1, enemySpeedMult: 1, enemyDamageMult: 1 };

        this.speed = Math.round((config.speed ?? 85) * diff.enemySpeedMult);
        this.health = +((config.health ?? 2) * diff.enemyHpMult).toFixed(2);
        this.maxHealth = this.health;
        this.damage = Math.max(1, Math.round((config.damage ?? 10) * diff.enemyDamageMult));
        this.scoreValue = config.score ?? 10;
        this.xpValue = config.xp ?? 10;
        this.creditValue = config.credits ?? 4;
        this.baseTint = config.color ?? 0xffffff;
        this.slowMultiplier = 1;
        this.slowTimer = null;
        this.isStunned = false;
        this.stunTimer = null;

        const size = config.size ?? 28;
        if (category === "tank") {
            this.setScale((size / 42) * 0.54);
            this.body.setSize(68, 62);
            this.body.setOffset(14, 11);
        } else if (category === "drone") {
            this.setScale((size / 22) * 1.15);
            this.body.setSize(20, 20);
            this.body.setOffset(2, 3);
        } else if (category.startsWith("mutant_")) {
            this.setScale(2.1);
            this.body.setSize(13, 13);
            this.body.setOffset(1.5, 1.5);
            const animKey = `${category}_anim`;
            if (scene.anims.exists(animKey)) {
                this.play(animKey);
            }
        } else if (category === "spore_plant") {
            this.setScale(2.25);
            this.body.setSize(14, 14);
            this.body.setImmovable(true);
            this.speed = 0;
        } else {
            this.setScale(size / 28);
            this.body.setSize(34, 28);
            this.body.setOffset(8, 6);
        }

        this.setDepth(9);
        if (this.baseTint !== 0xffffff && !category.startsWith("mutant_")) {
            this.setTint(this.baseTint);
        } else if (category === "spore_plant") {
            this.setTint(0x66ff77);
        }

        const bounds = scene.getRoomBounds
            ? scene.getRoomBounds()
            : new Phaser.Geom.Rectangle(0, 76, scene.scale.width, scene.scale.height - 76);

        this.body.setCollideWorldBounds(true);
        this.body.setBoundsRectangle(bounds);

        this.lastFlash = null;

        this.hpBarBg = scene.add.rectangle(x, y - 24, 32, 4, 0x060a14, 0.85).setDepth(y + 2);
        this.hpBarFill = scene.add.rectangle(x, y - 24, 30, 2, this.baseTint, 1).setDepth(y + 3);
        this.hpBarBg.setVisible(this.maxHealth >= 4.5);
        this.hpBarFill.setVisible(this.maxHealth >= 4.5);

        const shootingTypes = {
            scout_drone: {
                fireRate: 2400,
                projectileSpeed: 245,
                projectileDamage: 5,
                attackRange: 310,
                preferredDistance: 170,
                color: 0x33ddff
            },
            hunter_drone: {
                fireRate: 1850,
                projectileSpeed: 300,
                projectileDamage: 8,
                attackRange: 350,
                preferredDistance: 200,
                color: 0xffdd33
            },
            frost_drone: {
                fireRate: 2050,
                projectileSpeed: 280,
                projectileDamage: 7,
                attackRange: 340,
                preferredDistance: 190,
                color: 0x66ffff
            },
            plasma_drone: {
                fireRate: 1500,
                projectileSpeed: 360,
                projectileDamage: 10,
                attackRange: 420,
                preferredDistance: 240,
                color: 0x33eeff
            },
            security: {
                fireRate: 2600,
                projectileSpeed: 230,
                projectileDamage: 5,
                attackRange: 280,
                preferredDistance: 160,
                color: 0xff5533
            },
            cryo_bot: {
                fireRate: 2350,
                projectileSpeed: 255,
                projectileDamage: 7,
                attackRange: 310,
                preferredDistance: 175,
                color: 0x44ddff
            },
            factory: {
                fireRate: 2200,
                projectileSpeed: 265,
                projectileDamage: 7,
                attackRange: 320,
                preferredDistance: 180,
                color: 0xff9933
            },
            sentinel: {
                fireRate: 1800,
                projectileSpeed: 315,
                projectileDamage: 9,
                attackRange: 365,
                preferredDistance: 200,
                color: 0x33ff99
            },
            elite: {
                fireRate: 1650,
                projectileSpeed: 325,
                projectileDamage: 10,
                attackRange: 380,
                preferredDistance: 210,
                color: 0xbb55ff
            },
            tank: {
                fireRate: 2600,
                projectileSpeed: 240,
                projectileDamage: 12,
                attackRange: 330,
                preferredDistance: 140,
                color: 0xff7733
            },
            assault_mech: {
                fireRate: 2250,
                projectileSpeed: 275,
                projectileDamage: 13,
                attackRange: 360,
                preferredDistance: 155,
                color: 0x33ffaa
            },
            guardian: {
                fireRate: 2100,
                projectileSpeed: 290,
                projectileDamage: 14,
                attackRange: 380,
                preferredDistance: 155,
                color: 0xff3388
            },
            psionic_alien: {
                fireRate: 2200,
                projectileSpeed: 255,
                projectileDamage: 8,
                attackRange: 330,
                preferredDistance: 180,
                color: 0xff55ff
            },
            shadow_wraith: {
                fireRate: 1950,
                projectileSpeed: 300,
                projectileDamage: 11,
                attackRange: 350,
                preferredDistance: 150,
                color: 0x88ffdd
            },
            spore_plant: {
                fireRate: 2400,
                projectileSpeed: 215,
                projectileDamage: 8,
                attackRange: 420,
                preferredDistance: 999,
                spreadCount: 3,
                color: 0x66ff66
            }
        };

        this.shooting = shootingTypes[this.type] ? { ...shootingTypes[this.type] } : null;

        if (this.shooting) {
            const levelMultiplier = 1 + (scene.currentLevel - 1) * 0.1;
            this.shooting.fireRate = Math.round(this.shooting.fireRate / levelMultiplier);
            this.shooting.projectileSpeed *= levelMultiplier;
            this.shooting.projectileDamage = Math.max(1, Math.round(this.shooting.projectileDamage * diff.enemyDamageMult));
        }

        this.lastShot = scene.time.now + Phaser.Math.Between(200, 900);
    }

    update(time) {
        if (!this.active || !this.scene?.player?.active) {
            return;
        }

        if (this.isStunned) {
            this.body.setVelocity(0, 0);
            this.updateHpBar();
            return;
        }

        const player = this.scene.player;
        const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);

        if (this.keepUpright) {
            this.setFlipX(player.x < this.x);
        } else {
            this.rotation = angle + this.rotationOffset;
        }

        const effectiveSpeed = this.speed * this.slowMultiplier;

        if (this.category === "spore_plant") {
            this.body.setVelocity(0, 0);
            const currentTime = time ?? this.scene.time.now;
            if (distance <= this.shooting.attackRange && currentTime - this.lastShot >= this.shooting.fireRate) {
                this.shoot(angle);
                this.lastShot = currentTime;
            }
        } else if (this.shooting) {
            const preferred = this.shooting.preferredDistance;

            if (distance > preferred + 20) {
                this.body.setVelocity(
                    Math.cos(angle) * effectiveSpeed,
                    Math.sin(angle) * effectiveSpeed
                );
            } else if (distance < preferred - 20) {
                this.body.setVelocity(
                    -Math.cos(angle) * effectiveSpeed,
                    -Math.sin(angle) * effectiveSpeed
                );
            } else {
                const strafe = this.category === "drone" ? 0.55 : 0;
                this.body.setVelocity(
                    Math.cos(angle + Math.PI / 2) * effectiveSpeed * strafe,
                    Math.sin(angle + Math.PI / 2) * effectiveSpeed * strafe
                );
            }

            const currentTime = time ?? this.scene.time.now;
            if (distance <= this.shooting.attackRange && currentTime - this.lastShot >= this.shooting.fireRate) {
                this.shoot(angle);
                this.lastShot = currentTime;
            }
        } else {
            this.body.setVelocity(
                Math.cos(angle) * effectiveSpeed,
                Math.sin(angle) * effectiveSpeed
            );
        }

        this.updateHpBar();
    }

    updateHpBar() {
        if (!this.hpBarBg || !this.hpBarFill) return;
        const barY = this.y - 24;
        this.hpBarBg.setPosition(this.x, barY);
        const ratio = Math.max(0, Math.min(1, this.health / this.maxHealth));
        this.hpBarFill.width = 30 * ratio;
        this.hpBarFill.setPosition(this.x - (30 - this.hpBarFill.width) / 2, barY);
        this.hpBarBg.setDepth(this.y + 2);
        this.hpBarFill.setDepth(this.y + 3);
    }

    shoot(angle) {
        const scene = this.scene;
        if (!scene.enemyBullets || !scene.player?.active) return;

        const count = this.shooting.spreadCount ?? 1;
        const step = 0.25;
        const startAngle = angle - ((count - 1) * step) / 2;

        for (let i = 0; i < count; i++) {
            const a = startAngle + i * step;
            const x = this.x + Math.cos(a) * 20;
            const y = this.y + Math.sin(a) * 20;

            Effects.muzzle(scene, x, y, a, this.shooting.color);

            const bullet = new EnemyBullet(scene, x, y, a, {
                speed: this.shooting.projectileSpeed,
                damage: this.shooting.projectileDamage,
                color: this.shooting.color,
                radius: this.category === "tank" ? 7 : 6
            });

            scene.enemyBullets.add(bullet);
            bullet.launch();
        }

        audioManager.playEnemyShoot(scene);
    }

    takeDamage(amount, isCrit = false) {
        if (!this.active) return;

        this.health -= amount;

        if (isCrit) {
            Effects.floatingText(this.scene, this.x, this.y - 18, `CRIT!`, "#ffdd33", "12px");
        }

        if (this.health <= 0.001) {
            this.scene.enemyKilled(this);
            return;
        }

        this.hpBarBg.setVisible(true);
        this.hpBarFill.setVisible(true);
        this.updateHpBar();

        this.setTint(0xffffff);

        if (this.lastFlash) {
            this.lastFlash.remove(false);
        }

        this.lastFlash = this.scene.time.delayedCall(90, () => {
            if (!this.active) return;
            this.restoreTint();
        });
    }

    restoreTint() {
        if (this.isStunned) {
            this.setTint(0x00eaff);
        } else if (this.slowMultiplier < 1) {
            this.setTint(0x44eeff);
        } else if (this.category === "spore_plant") {
            this.setTint(0x66ff77);
        } else if (this.baseTint !== 0xffffff && !this.category.startsWith("mutant_")) {
            this.setTint(this.baseTint);
        } else {
            this.clearTint();
        }
    }

    applySlow(duration = 1500, factor = 0.65) {
        if (!this.active) return;
        this.slowMultiplier = factor;
        this.setTint(0x44eeff);

        if (this.slowTimer) {
            this.slowTimer.remove(false);
        }
        this.slowTimer = this.scene.time.delayedCall(duration, () => {
            if (!this.active) return;
            this.slowMultiplier = 1;
            this.restoreTint();
        });
    }

    applyStun(duration = 2400) {
        if (!this.active) return;
        this.isStunned = true;
        this.body.setVelocity(0, 0);
        this.setTint(0x00eaff);

        if (this.stunTimer) {
            this.stunTimer.remove(false);
        }
        this.stunTimer = this.scene.time.delayedCall(duration, () => {
            if (!this.active) return;
            this.isStunned = false;
            this.restoreTint();
        });
    }

    destroy(fromScene) {
        if (this.lastFlash) this.lastFlash.remove(false);
        if (this.slowTimer) this.slowTimer.remove(false);
        if (this.stunTimer) this.stunTimer.remove(false);
        if (this.hpBarBg?.active) this.hpBarBg.destroy();
        if (this.hpBarFill?.active) this.hpBarFill.destroy();
        super.destroy(fromScene);
    }
}
