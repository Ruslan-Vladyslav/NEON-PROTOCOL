const Phaser = window.Phaser;

export default class EnemyBullet extends Phaser.GameObjects.Arc {
    constructor(scene, x, y, angle, config = {}) {
        const color = config.color ?? 0xff3333;
        const radius = config.radius ?? 6;

        super(scene, x, y, radius, 0, 360, false, color, 1);

        scene.add.existing(this);

        this.radius = radius;
        this.damage = config.damage ?? 8;
        this.speed = config.speed ?? 300;
        this.lifetime = config.lifetime ?? 2200;
        this.angle = angle;

        this.setFillStyle(color, 1);
        this.setStrokeStyle(2, 0xffffff, 0.95);
        this.setDepth(50);
    }

    launch() {
        if (!this.body) return;

        this.body.setAllowGravity(false);
        this.body.setCircle(this.radius);
        this.body.setVelocity(
            Math.cos(this.angle) * this.speed,
            Math.sin(this.angle) * this.speed
        );
    }

    update(delta) {
        if (!this.active) return;

        this.lifetime -= delta;

        if (this.lifetime <= 0) {
            this.destroy();
        }
    }
}
