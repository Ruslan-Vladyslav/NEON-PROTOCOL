const Phaser = window.Phaser;

export default class Bullet extends Phaser.GameObjects.Arc {
    constructor(scene, x, y, angle, config = {}) {
        const isCrit = config.isCrit ?? false;
        const baseColor = config.color ?? 0x00eaff;
        const color = isCrit ? 0xffdd33 : baseColor;
        const radius = (config.radius ?? 5) + (isCrit ? 1 : 0);

        super(scene, x, y, radius, 0, 360, false, color);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.body.setAllowGravity(false);
        this.body.setCollideWorldBounds(false);
        this.body.setCircle(radius);

        this.isBullet = true;
        this.speed = config.speed ?? 650;
        this.damage = config.damage ?? 1;
        this.isCrit = isCrit;
        this.pierce = config.pierce ?? 0;
        this.hitTargets = new Set();
        this.lifetime = config.lifetime ?? 1200;

        this.setStrokeStyle(isCrit ? 2 : 1, 0xffffff, 0.9);

        this.body.setVelocity(
            Math.cos(angle) * this.speed,
            Math.sin(angle) * this.speed
        );

        this.setDepth(y + 1);
    }

    update(delta) {
        if (!this.active) return;

        this.lifetime -= delta;

        if (this.lifetime <= 0) {
            this.destroy();
        }
    }
}
