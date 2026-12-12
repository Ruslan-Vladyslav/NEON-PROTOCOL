import Effects from "./Effects.js";

const Phaser = window.Phaser;

function applyExpiryBehavior(entity, delta, expireColor) {
    if (!entity.lifespan || entity.lifespan <= 0) return false;
    entity.age += delta;
    const remaining = entity.lifespan - entity.age;

    if (remaining <= 0) {
        Effects.impact(entity.scene, entity.x, entity.y, expireColor, 5);
        entity.destroy();
        return true;
    }

    if (remaining <= 2800) {
        const blinkRate = remaining <= 1000 ? 75 : 160;
        const visibleAlpha = Math.floor(entity.age / blinkRate) % 2 === 0 ? 1 : 0.22;
        entity.setAlpha(visibleAlpha);
        if (entity.aura?.active) {
            entity.aura.setAlpha(visibleAlpha * 0.6);
        }
    }
    return false;
}

export class Medkit extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, healAmount = null, lifespanMs = 0) {
        super(scene, x, y, "medkit_item");

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.healAmount = healAmount ?? Phaser.Math.Between(25, 30);
        this.lifespan = lifespanMs;
        this.age = 0;

        this.setScale(1.65);
        this.setDepth(y);
        this.body.setAllowGravity(false);
        this.body.setSize(16, 16);

        this.aura = scene.add.circle(x, y, 16, 0x33ff88, 0.16);
        this.aura.setStrokeStyle(1.5, 0x33ff88, 0.7);
        this.aura.setDepth(y - 1);

        this.bobTween = scene.tweens.add({
            targets: [this, this.aura],
            y: y - 4,
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });
    }

    update(delta = 16) {
        if (!this.active) return;
        applyExpiryBehavior(this, delta, 0x44ff88);
    }

    destroy(fromScene) {
        if (this.bobTween) this.bobTween.stop();
        if (this.aura && this.aura.active) this.aura.destroy();
        super.destroy(fromScene);
    }
}

export class GrenadePickup extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, amount = 1, lifespanMs = 8500) {
        super(scene, x, y, "grenade_pack");

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.amount = amount;
        this.lifespan = lifespanMs;
        this.age = 0;

        this.setScale(1.3);
        this.setDepth(y);
        this.body.setAllowGravity(false);
        this.body.setSize(20, 18);

        this.aura = scene.add.circle(x, y, 15, 0xff9b42, 0.16);
        this.aura.setStrokeStyle(1.5, 0xff9b42, 0.75);
        this.aura.setDepth(y - 1);

        this.bobTween = scene.tweens.add({
            targets: [this, this.aura],
            y: y - 4,
            duration: 850,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
        });
    }

    update(delta = 16) {
        if (!this.active) return;
        applyExpiryBehavior(this, delta, 0xff9b42);
    }

    destroy(fromScene) {
        if (this.bobTween) this.bobTween.stop();
        if (this.aura && this.aura.active) this.aura.destroy();
        super.destroy(fromScene);
    }
}

export class CreditChip extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, creditAmount = 6, lifespanMs = 8000) {
        super(scene, x, y, "credit_chip");

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.amount = creditAmount;
        this.lifespan = lifespanMs;
        this.age = 0;
        this.magnetRadius = 110;

        this.setScale(1.35);
        this.setTint(0xffdd44);
        this.setDepth(y);
        this.body.setAllowGravity(false);
        this.body.setSize(16, 16);

        this.aura = scene.add.circle(x, y, 14, 0xffdd33, 0.16);
        this.aura.setStrokeStyle(1.5, 0xffdd33, 0.8);
        this.aura.setDepth(y - 1);

        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const dist = Phaser.Math.Between(12, 24);
        const destX = Phaser.Math.Clamp(x + Math.cos(angle) * dist, 46, scene.scale.width - 46);
        const destY = Phaser.Math.Clamp(y + Math.sin(angle) * dist, 116, scene.scale.height - 46);

        scene.tweens.add({
            targets: [this, this.aura],
            x: destX,
            y: destY,
            duration: 180,
            ease: "Quad.easeOut"
        });
    }

    update(delta = 16) {
        if (!this.active) return;
        if (applyExpiryBehavior(this, delta, 0xffdd33)) return;

        const player = this.scene?.player;
        if (player?.active) {
            const magnetMult = player.hasWaveBuff?.("wave_magnet") ? 2.5 : 1;
            const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
            if (dist <= this.magnetRadius * magnetMult) {
                const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
                this.body.setVelocity(Math.cos(angle) * 280, Math.sin(angle) * 280);
            } else {
                this.body.setVelocity(0, 0);
            }
        }
        if (this.aura?.active) {
            this.aura.setPosition(this.x, this.y);
            this.aura.setDepth(this.y - 1);
        }
        this.setDepth(this.y);
    }

    destroy(fromScene) {
        if (this.aura && this.aura.active) this.aura.destroy();
        super.destroy(fromScene);
    }
}
