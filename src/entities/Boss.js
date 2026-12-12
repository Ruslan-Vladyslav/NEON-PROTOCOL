import EnemyBullet from "./EnemyBullet.js";
import Effects from "./Effects.js";
import audioManager from "../systems/AudioManager.js";

const Phaser = window.Phaser;

export default class Boss extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, "enemyTank");

        scene.add.existing(this);
        scene.physics.add.existing(this);

        const diff = scene.difficulty || { enemyHpMult: 1, enemyDamageMult: 1 };

        this.enemyName = "CORE GUARDIAN";
        this.isBoss = true;
        this.maxHealth = Math.round(95 * diff.enemyHpMult);
        this.health = this.maxHealth;
        this.damage = Math.max(10, Math.round(24 * diff.enemyDamageMult));
        this.scoreValue = 500;
        this.xpValue = 200;

        this.phase = 1;
        this.baseTint = 0xd66bff;
        this.setTint(this.baseTint);
        this.setScale(0.95);
        this.setDepth(20);

        this.body.setCollideWorldBounds(true);
        this.body.setBoundsRectangle(
            new Phaser.Geom.Rectangle(
                32,
                108,
                scene.scale.width - 64,
                scene.scale.height - 140
            )
        );
        this.body.setSize(74, 68);
        this.body.setOffset(10, 8);

        this.aura = scene.add.circle(x, y, 54, 0xd66bff, 0.14).setDepth(5);
        this.aura.setStrokeStyle(2.5, 0xd66bff, 0.85);

        this.lastFlash = null;
        this.lastAttack = scene.time.now + 800;
        this.lastHazard = scene.time.now + 2000;
        this.attackPatternIndex = 0;
        this.spiralAngle = 0;
        this.summonedPhase2 = false;
        this.hazardTimers = [];
    }

    update(time) {
        if (!this.active || !this.scene?.player?.active) return;

        const player = this.scene.player;
        const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
        const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);

        this.rotation = angle + Math.PI;

        const moveSpeed = this.phase === 1 ? 75 : this.phase === 2 ? 95 : 112;
        const preferred = 210;

        if (dist > preferred + 30) {
            this.body.setVelocity(
                Math.cos(angle) * moveSpeed,
                Math.sin(angle) * moveSpeed
            );
        } else if (dist < preferred - 35) {
            this.body.setVelocity(
                -Math.cos(angle) * moveSpeed * 0.8,
                -Math.sin(angle) * moveSpeed * 0.8
            );
        } else {
            const orbitDir = this.phase >= 2 ? 1 : 0.75;
            this.body.setVelocity(
                Math.cos(angle + Math.PI / 2) * moveSpeed * orbitDir,
                Math.sin(angle + Math.PI / 2) * moveSpeed * orbitDir
            );
        }

        if (this.aura?.active) {
            this.aura.setPosition(this.x, this.y);
            this.aura.setDepth(this.y - 2);
        }

        const attackInterval = this.phase === 1 ? 1350 : this.phase === 2 ? 980 : 760;
        if (time - this.lastAttack >= attackInterval) {
            this.lastAttack = time;
            this.performAttack(angle);
        }

        if (this.phase === 3 && time - this.lastHazard >= 2900) {
            this.lastHazard = time;
            this.spawnHazardZones();
        }
    }

    performAttack(angleToPlayer) {
        const scene = this.scene;
        if (!scene?.enemyBullets || !scene.player?.active) return;

        this.attackPatternIndex++;

        if (this.phase === 1) {
            if (this.attackPatternIndex % 2 === 0) {
                this.fireSpread(angleToPlayer, 3, 0.24, 280, 10, 0xd66bff, 7);
            } else {
                this.fireSpread(angleToPlayer, 1, 0, 340, 12, 0x00eaff, 7);
            }
        } else if (this.phase === 2) {
            if (this.attackPatternIndex % 3 === 0) {
                this.fireRing(10, 255, 11, 0xff9b42, 7);
            } else {
                this.fireSpread(angleToPlayer, 5, 0.18, 310, 12, 0xff5577, 7);
            }
        } else {
            if (this.attackPatternIndex % 3 === 0) {
                this.fireRing(14, 275, 13, 0xff3355, 8);
            } else if (this.attackPatternIndex % 3 === 1) {
                this.fireSpread(angleToPlayer, 5, 0.16, 350, 14, 0xd66bff, 8);
            } else {
                this.spiralAngle += 0.45;
                this.fireRing(6, 310, 12, 0xffaa33, 7, this.spiralAngle);
            }
        }
    }

    fireSpread(centerAngle, count, step, speed, damage, color, radius) {
        const start = centerAngle - ((count - 1) * step) / 2;
        for (let i = 0; i < count; i++) {
            this.spawnProjectile(start + i * step, speed, damage, color, radius);
        }
        audioManager.playEnemyShoot(this.scene);
    }

    fireRing(count, speed, damage, color, radius, offset = 0) {
        const step = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
            this.spawnProjectile(offset + i * step, speed, damage, color, radius);
        }
        audioManager.playEnemyShoot(this.scene);
    }

    spawnProjectile(angle, speed, damage, color, radius) {
        const scene = this.scene;
        const x = this.x + Math.cos(angle) * 32;
        const y = this.y + Math.sin(angle) * 32;

        Effects.muzzle(scene, x, y, angle, color);

        const diff = scene.difficulty || { enemyDamageMult: 1 };
        const scaledDamage = Math.max(1, Math.round(damage * diff.enemyDamageMult));

        const bullet = new EnemyBullet(scene, x, y, angle, {
            speed,
            damage: scaledDamage,
            color,
            radius,
            lifetime: 2800
        });

        scene.enemyBullets.add(bullet);
        bullet.launch();
    }

    spawnHazardZones() {
        const scene = this.scene;
        const player = scene.player;
        if (!player?.active) return;

        const zoneCount = 3;
        for (let i = 0; i < zoneCount; i++) {
            const targetX = i === 0
                ? player.x
                : Phaser.Math.Clamp(player.x + Phaser.Math.Between(-150, 150), 75, scene.scale.width - 75);
            const targetY = i === 0
                ? player.y
                : Phaser.Math.Clamp(player.y + Phaser.Math.Between(-120, 120), 140, scene.scale.height - 65);

            const radius = 58;
            const zone = scene.add.circle(targetX, targetY, radius, 0xff2244, 0.14).setDepth(3);
            zone.setStrokeStyle(2, 0xff5577, 0.85);

            const inner = scene.add.circle(targetX, targetY, 6, 0xff5577, 0.55).setDepth(4);

            scene.tweens.add({
                targets: inner,
                scale: radius / 6,
                duration: 1100,
                ease: "Linear"
            });

            const timer = scene.time.delayedCall(1120, () => {
                if (!this.active || !scene.player?.active) {
                    if (zone.active) zone.destroy();
                    if (inner.active) inner.destroy();
                    return;
                }

                Effects.explosion(scene, targetX, targetY, 0xff3355, 1.45);
                audioManager.playExplosion(scene, false);

                const dist = Phaser.Math.Distance.Between(
                    scene.player.x,
                    scene.player.y,
                    targetX,
                    targetY
                );

                if (dist <= radius) {
                    scene.player.takeDamage(18, scene.time.now);
                }

                if (zone.active) zone.destroy();
                if (inner.active) inner.destroy();
            });

            this.hazardTimers.push(timer);
        }
    }

    takeDamage(amount, isCrit = false) {
        if (!this.active) return;

        this.health = Math.max(0, this.health - amount);

        if (isCrit) {
            Effects.floatingText(this.scene, this.x, this.y - 38, `CRIT!`, "#ffdd33", "14px");
        }

        this.checkPhaseTransition();

        if (this.scene?.updateBossHUD) {
            this.scene.updateBossHUD();
        }

        if (this.health <= 0.001) {
            this.scene.bossDefeated(this);
            return;
        }

        this.setTint(0xffffff);
        if (this.lastFlash) this.lastFlash.remove(false);
        this.lastFlash = this.scene.time.delayedCall(75, () => {
            if (this.active) {
                this.setTint(this.baseTint);
            }
        });
    }

    checkPhaseTransition() {
        const ratio = this.health / this.maxHealth;

        if (this.phase === 1 && ratio <= 0.66) {
            this.phase = 2;
            this.baseTint = 0xff8833;
            this.setTint(this.baseTint);
            this.aura?.setFillStyle(0xff8833, 0.18);
            this.aura?.setStrokeStyle(3, 0xff8833, 0.95);
            Effects.levelUpRing(this.scene, this.x, this.y);
            Effects.floatingText(this.scene, this.x, this.y - 50, "PHASE II // OVERCLOCK", "#ff9b42", "15px");
            this.scene.cameras.main.shake(150, 0.006);

            if (!this.summonedPhase2 && this.scene.spawnBossMinions) {
                this.summonedPhase2 = true;
                this.scene.spawnBossMinions(2);
            }
        } else if (this.phase === 2 && ratio <= 0.33) {
            this.phase = 3;
            this.baseTint = 0xff2244;
            this.setTint(this.baseTint);
            this.aura?.setFillStyle(0xff2244, 0.24);
            this.aura?.setStrokeStyle(3.5, 0xff3355, 1);
            Effects.levelUpRing(this.scene, this.x, this.y);
            Effects.floatingText(this.scene, this.x, this.y - 50, "PHASE III // CRITICAL CORE", "#ff3355", "16px");
            this.scene.cameras.main.shake(220, 0.009);
        }
    }

    destroy(fromScene) {
        if (this.lastFlash) this.lastFlash.remove(false);
        this.hazardTimers.forEach(t => t && t.remove(false));
        if (this.aura?.active) this.aura.destroy();
        super.destroy(fromScene);
    }
}
