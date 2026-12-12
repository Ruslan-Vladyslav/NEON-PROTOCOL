import { getGrenadeById } from "../data/weapons.js";

const Phaser = window.Phaser;

export default class Grenade extends Phaser.GameObjects.Sprite {
    constructor(scene, startX, startY, targetX, targetY, baseDamage = 4, grenadeTypeId = "frag") {
        super(scene, startX, startY, "grenade_item");

        scene.add.existing(this);

        this.grenadeConfig = getGrenadeById(grenadeTypeId);
        this.blastDamage = +(baseDamage * (this.grenadeConfig.damageMult ?? 1)).toFixed(2);
        this.blastRadius = this.grenadeConfig.radius ?? 115;
        this.detonated = false;

        this.setScale(1.7);
        this.setTint(this.grenadeConfig.color);
        this.setDepth(60);

        const maxRange = 260;
        const dist = Phaser.Math.Distance.Between(startX, startY, targetX, targetY);
        const angle = Phaser.Math.Angle.Between(startX, startY, targetX, targetY);
        const clampedDist = Math.min(dist, maxRange);

        const bounds = scene.getRoomBounds
            ? scene.getRoomBounds()
            : new Phaser.Geom.Rectangle(0, 76, scene.scale.width, scene.scale.height - 76);

        const destX = Phaser.Math.Clamp(
            startX + Math.cos(angle) * clampedDist,
            bounds.x + 46,
            bounds.right - 46
        );
        const destY = Phaser.Math.Clamp(
            startY + Math.sin(angle) * clampedDist,
            bounds.y + 40,
            bounds.bottom - 46
        );

        this.radiusRing = scene.add.circle(destX, destY, this.blastRadius, this.grenadeConfig.color, 0.08);
        this.radiusRing.setStrokeStyle(1.5, this.grenadeConfig.color, 0.6);
        this.radiusRing.setDepth(4);

        this.centerDot = scene.add.circle(destX, destY, 5, this.grenadeConfig.color, 0.7);
        this.centerDot.setDepth(4);

        scene.tweens.add({
            targets: this,
            x: destX,
            y: destY,
            angle: 360,
            scale: 1.9,
            duration: 340,
            ease: "Cubic.easeOut",
            onComplete: () => {
                if (!this.active) return;
                this.setScale(1.6);
                scene.tweens.add({
                    targets: this,
                    scale: 2.1,
                    duration: 140,
                    yoyo: true,
                    repeat: 3
                });
                scene.tweens.add({
                    targets: this.radiusRing,
                    fillAlpha: 0.24,
                    duration: 140,
                    yoyo: true,
                    repeat: 3
                });
            }
        });

        this.fuseTimer = scene.time.delayedCall(920, () => {
            this.detonate();
        });
    }

    detonate() {
        if (this.detonated || !this.active) return;
        this.detonated = true;

        const gx = this.x;
        const gy = this.y;
        const scene = this.scene;

        if (this.radiusRing?.active) this.radiusRing.destroy();
        if (this.centerDot?.active) this.centerDot.destroy();

        this.destroy();

        if (scene && scene.detonateGrenade) {
            scene.detonateGrenade(gx, gy, this.blastRadius, this.blastDamage, this.grenadeConfig);
        }
    }

    destroy(fromScene) {
        if (this.fuseTimer) this.fuseTimer.remove(false);
        if (this.radiusRing?.active) this.radiusRing.destroy();
        if (this.centerDot?.active) this.centerDot.destroy();
        super.destroy(fromScene);
    }
}
