const Phaser = window.Phaser;

export default class Effects {
    static muzzle(scene, x, y, angle, color = 0x00eaff) {
        const flash = scene.add.circle(
            x + Math.cos(angle) * 15,
            y + Math.sin(angle) * 15,
            9,
            color
        );

        flash.setDepth(575);

        scene.tweens.add({
            targets: flash,
            scale: 0.1,
            alpha: 0,
            duration: 100,
            onComplete: () => flash.destroy()
        });
    }

    static impact(scene, x, y, color = 0x00eaff, count = 7) {
        for (let i = 0; i < count; i++) {
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const distance = Phaser.Math.Between(12, 32);

            const spark = scene.add.circle(
                x,
                y,
                Phaser.Math.Between(2, 4),
                color
            );

            spark.setDepth(580);

            scene.tweens.add({
                targets: spark,
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                alpha: 0,
                scale: 0.1,
                duration: Phaser.Math.Between(140, 260),
                onComplete: () => spark.destroy()
            });
        }
    }

    static explosion(scene, x, y, color = 0xff9b42, scale = 1.2) {
        if (scene.anims && scene.anims.exists("explosion_anim")) {
            const boom = scene.add.sprite(x, y, "explosion_sheet", 0);
            boom.setScale(scale);
            boom.setDepth(585);
            boom.play("explosion_anim");
            boom.once("animationcomplete", () => boom.destroy());
        } else {
            const flash = scene.add.circle(x, y, 8 * scale, color);
            flash.setDepth(585);
            scene.tweens.add({
                targets: flash,
                scale: 4,
                alpha: 0,
                duration: 250,
                onComplete: () => flash.destroy()
            });
        }

        this.impact(scene, x, y, color, 10);
    }

    static grenadeExplosion(scene, x, y, radius = 115) {
        const ring = scene.add.circle(x, y, 16, 0xff9b42, 0.25);
        ring.setStrokeStyle(3, 0xff5533, 1);
        ring.setDepth(582);

        scene.tweens.add({
            targets: ring,
            scale: radius / 16,
            alpha: 0,
            duration: 320,
            ease: "Cubic.easeOut",
            onComplete: () => ring.destroy()
        });

        this.explosion(scene, x, y, 0xff7733, 2.2);
        this.impact(scene, x, y, 0xffdd55, 16);
        scene.cameras.main.shake(180, 0.008);
    }

    static playerHit(scene) {
        const player = scene.player;
        if (!player?.active) return;

        player.setTint(0xff3333);
        scene.cameras.main.shake(110, 0.004);

        const flash = scene.add.rectangle(
            scene.scale.width / 2,
            scene.scale.height / 2,
            scene.scale.width,
            scene.scale.height,
            0xff0022,
            0.14
        );

        flash.setScrollFactor(0);
        flash.setDepth(950);

        scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 180,
            onComplete: () => flash.destroy()
        });

        scene.time.delayedCall(120, () => {
            if (player.active) {
                player.clearTint();
            }
        });
    }

    static dashGhost(scene, player, color = 0x00eaff) {
        const ghost = scene.add.sprite(player.x, player.y, player.texture.key);
        ghost.setScale(player.scaleX, player.scaleY);
        ghost.setRotation(player.rotation);
        ghost.setTint(color);
        ghost.setAlpha(0.55);
        ghost.setDepth(player.depth - 1);

        scene.tweens.add({
            targets: ghost,
            alpha: 0,
            scaleX: player.scaleX * 1.15,
            scaleY: player.scaleY * 1.15,
            duration: 180,
            onComplete: () => ghost.destroy()
        });
    }

    static levelUpRing(scene, x, y) {
        const ring = scene.add.circle(x, y, 16, 0x00eaff, 0.25);
        ring.setStrokeStyle(3, 0xd66bff, 1);
        ring.setDepth(590);

        scene.tweens.add({
            targets: ring,
            scale: 5,
            alpha: 0,
            duration: 420,
            ease: "Quad.easeOut",
            onComplete: () => ring.destroy()
        });
    }

    static floatingText(scene, x, y, text, color = "#00eaff", fontSize = "13px") {
        const label = scene.add.text(x, y, text, {
            fontFamily: "Consolas, 'Courier New', monospace",
            fontSize,
            fontStyle: "bold",
            color,
            stroke: "#060a14",
            strokeThickness: 3
        }).setOrigin(0.5).setDepth(900);

        scene.tweens.add({
            targets: label,
            y: y - 28,
            alpha: 0,
            duration: 680,
            ease: "Cubic.easeOut",
            onComplete: () => label.destroy()
        });
    }
}
