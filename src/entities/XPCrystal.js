import Effects from "./Effects.js";

const Phaser = window.Phaser;

export default class XPCrystal extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, xpValue = 10, lifespanMs = 9500) {
        const hasOrb = scene.textures.exists("orb_sheet");
        super(scene, x, y, hasOrb ? "orb_sheet" : "orb_fallback", 0);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.xpValue = xpValue;
        this.magnetRadius = 115;
        this.moveSpeed = 290;
        this.lifespan = lifespanMs;
        this.age = 0;

        this.setScale(xpValue >= 25 ? 1.5 : xpValue >= 15 ? 1.3 : 1.15);
        this.setDepth(y);
        this.body.setAllowGravity(false);
        this.body.setCircle(10, -2, -2);

        if (xpValue >= 25) {
            this.setTint(0xff9b42);
        } else if (xpValue >= 15) {
            this.setTint(0xd66bff);
        } else {
            this.setTint(0x00eaff);
        }

        if (hasOrb && scene.anims.exists("orb_anim")) {
            this.play("orb_anim");
        }

        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const dist = Phaser.Math.Between(10, 22);
        scene.tweens.add({
            targets: this,
            x: Phaser.Math.Clamp(x + Math.cos(angle) * dist, 42, scene.scale.width - 42),
            y: Phaser.Math.Clamp(y + Math.sin(angle) * dist, 112, scene.scale.height - 42),
            duration: 180,
            ease: "Quad.easeOut"
        });
    }

    update(delta = 16) {
        if (!this.active || !this.scene?.player?.active) return;

        if (this.lifespan > 0) {
            this.age += delta;
            const remaining = this.lifespan - this.age;
            if (remaining <= 0) {
                Effects.impact(this.scene, this.x, this.y, 0xd66bff, 4);
                this.destroy();
                return;
            }
            if (remaining <= 2800) {
                const blinkRate = remaining <= 1000 ? 75 : 160;
                this.setAlpha(Math.floor(this.age / blinkRate) % 2 === 0 ? 1 : 0.25);
            }
        }

        const player = this.scene.player;
        const magnetMult = player.hasWaveBuff?.("wave_magnet") ? 2.5 : 1;
        const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);

        if (dist <= this.magnetRadius * magnetMult) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
            this.body.setVelocity(
                Math.cos(angle) * this.moveSpeed * (magnetMult > 1 ? 1.25 : 1),
                Math.sin(angle) * this.moveSpeed * (magnetMult > 1 ? 1.25 : 1)
            );
        } else {
            this.body.setVelocity(0, 0);
        }

        this.setDepth(this.y);
    }
}
