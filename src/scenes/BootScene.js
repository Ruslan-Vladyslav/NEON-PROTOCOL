import audioManager from "../systems/AudioManager.js";
import { UI_FONT, MONO_FONT } from "../systems/UIHelper.js";

const Phaser = window.Phaser;

export default class BootScene extends Phaser.Scene {
    constructor() {
        super("BootScene");
    }

    preload() {
        const { width, height } = this.scale;
        this.cameras.main.setBackgroundColor("#060a14");

        this.add.text(width / 2, height / 2 - 48, "NEON PROTOCOL", {
            fontFamily: UI_FONT,
            fontSize: "34px",
            fontStyle: "bold",
            color: "#00eaff"
        }).setOrigin(0.5);

        const statusText = this.add.text(width / 2, height / 2 - 12, "INITIALIZING STATION SYSTEMS...", {
            fontFamily: MONO_FONT,
            fontSize: "12px",
            color: "#899bb5",
            letterSpacing: 2
        }).setOrigin(0.5);

        const barW = 340;
        const barH = 12;
        this.add.rectangle(width / 2, height / 2 + 24, barW + 4, barH + 4, 0x0b1528)
            .setStrokeStyle(1.5, 0x00eaff, 0.8);
        const fill = this.add.rectangle(width / 2 - barW / 2, height / 2 + 24, 0, barH, 0x00eaff)
            .setOrigin(0, 0.5);

        this.load.on("progress", (value) => {
            fill.width = barW * value;
            statusText.setText(`LOADING ASSETS... ${Math.round(value * 100)}%`);
        });

        // Tiles
        this.load.image("floor_plate_1", "assets/slopbot-station/tiles/floor_plate_1.png");
        this.load.image("floor_plate_2", "assets/slopbot-station/tiles/floor_plate_2.png");
        this.load.image("floor_plate_3", "assets/slopbot-station/tiles/floor_plate_3.png");
        this.load.image("floor_grate", "assets/slopbot-station/tiles/floor_grate.png");
        this.load.image("floor_hazard", "assets/slopbot-station/tiles/floor_hazard.png");
        this.load.image("wall", "assets/slopbot-station/tiles/wall.png");
        this.load.image("wall_panel_light", "assets/slopbot-station/tiles/wall_panel_light.png");
        this.load.image("wall_vent", "assets/slopbot-station/tiles/wall_vent.png");

        // Props
        this.load.image("table", "assets/slopbot-station/props/table.png");
        this.load.image("crate", "assets/slopbot-station/props/crate.png");
        this.load.image("crate_stack", "assets/slopbot-station/props/crate_stack.png");
        this.load.image("plant", "assets/slopbot-station/props/plant.png");
        this.load.image("battery", "assets/slopbot-station/props/battery.png");
        this.load.image("robot_arm", "assets/slopbot-station/props/robot_arm.png");
        this.load.image("locker", "assets/slopbot-station/props/locker.png");
        this.load.image("barrel_fuel", "assets/slopbot-station/props/barrel_fuel.png");
        this.load.image("pipe_h", "assets/slopbot-station/props/pipe_h.png");
        this.load.image("vent", "assets/slopbot-station/props/vent.png");
        this.load.image("toolbox", "assets/slopbot-station/props/toolbox.png");
        this.load.image("hologram", "assets/slopbot-station/props/hologram.png");
        this.load.image("cable_floor", "assets/slopbot-station/props/cable_floor.png");
        this.load.image("bunk", "assets/slopbot-station/props/bunk.png");
        this.load.image("chair", "assets/slopbot-station/props/chair.png");
        this.load.image("pipe_v", "assets/slopbot-station/props/pipe_v.png");
        this.load.image("pipe_corner", "assets/slopbot-station/props/pipe_corner.png");
        this.load.image("sign_exit", "assets/slopbot-station/props/sign_exit.png");

        // Animated prop
        const animGroups = [
            { key: "cryo_pod", count: 4 },
            { key: "terminal", count: 4 },
            { key: "console", count: 4 },
            { key: "reactor_core", count: 4 },
            { key: "door_sliding", count: 4 },
            { key: "warning_light", count: 2 }
        ];

        for (const group of animGroups) {
            for (let i = 0; i < group.count; i++) {
                const suffix = String(i).padStart(2, "0");
                const texKey = i === 0 ? group.key : `${group.key}_${suffix}`;
                this.load.image(texKey, `assets/slopbot-station/anim/${group.key}_${suffix}.png`);
            }
        }

        // Characters enemies
        this.load.image("playerSprite", "assets/characters/weapons/attach-to-body/example.png");
        this.load.image("player_body", "assets/characters/characters/body/1.png");
        this.load.image("player_body_1", "assets/characters/characters/body/1.png");
        this.load.image("player_body_2", "assets/characters/characters/body/2.png");
        this.load.image("player_body_3", "assets/characters/characters/body/3.png");
        this.load.image("player_head", "assets/characters/characters/head/1.png");
        this.load.image("player_head_1", "assets/characters/characters/head/1.png");
        this.load.image("player_head_5", "assets/characters/characters/head/5.png");
        this.load.image("player_head_6", "assets/characters/characters/head/6.png");
        this.load.image("player_head_8", "assets/characters/characters/head/8.png");
        this.load.image("player_head_10", "assets/characters/characters/head/10.png");
        this.load.image("enemyRobot", "assets/characters/characters/robot/example.png");
        this.load.image("enemyTurret", "assets/characters/characters/turret/1.png");
        this.load.image("enemyTank", "assets/characters/characters/tank.png");

        // Items
        this.load.image("medkit_item", "assets/characters/item/medikit.png");
        this.load.image("grenade_item", "assets/characters/item/grenade.png");
        this.load.image("grenade_pack", "assets/characters/item/grenade-pack.png");
        this.load.image("credit_chip", "assets/slopbot-station/props/keycard.png");
        this.load.image("cursor_img", "assets/characters/hud/cursor.png");

        // Weapons
        this.load.image("weapon_1", "assets/characters/weapons/1.png");
        this.load.image("weapon_6", "assets/characters/weapons/6.png");
        this.load.image("weapon_8", "assets/characters/weapons/8.png");
        this.load.image("weapon_10", "assets/characters/weapons/10.png");
        this.load.image("weapon_11", "assets/characters/weapons/11.png");
        this.load.image("weapon_attach_1", "assets/characters/weapons/attach-to-body/1.png");
        this.load.image("weapon_attach_6", "assets/characters/weapons/attach-to-body/6.png");
        this.load.image("weapon_attach_8", "assets/characters/weapons/attach-to-body/8.png");
        this.load.image("weapon_attach_10", "assets/characters/weapons/attach-to-body/10.png");
        this.load.image("weapon_attach_11", "assets/characters/weapons/attach-to-body/11.png");

        this.load.spritesheet("explosion_sheet", "assets/characters/effects/explosion.png", {
            frameWidth: 35,
            frameHeight: 36
        });
        this.load.spritesheet("orb_sheet", "assets/sci-fi-facility-asset-pack/orb_spritesheet.png", {
            frameWidth: 16,
            frameHeight: 16
        });
        this.load.spritesheet("portal_sheet", "assets/sci-fi-facility-asset-pack/portal_spritesheet.png", {
            frameWidth: 16,
            frameHeight: 16
        });
        this.load.spritesheet("inmate_1_sheet", "assets/sci-fi-facility-asset-pack/inmate_1_spritesheet.png", {
            frameWidth: 16,
            frameHeight: 16
        });
        this.load.spritesheet("inmate_2_sheet", "assets/sci-fi-facility-asset-pack/inmate_2_spritesheet.png", {
            frameWidth: 16,
            frameHeight: 16
        });
        this.load.spritesheet("inmate_3_sheet", "assets/sci-fi-facility-asset-pack/inmate_3_spritesheet.png", {
            frameWidth: 16,
            frameHeight: 16
        });

        this.load.audio("music_level_1", "assets/characters/music/theme-1.ogg");
        this.load.audio("music_level_2", "assets/characters/music/theme-2.ogg");
        this.load.audio("music_level_3", "assets/characters/music/theme-3.ogg");
        this.load.audio("music_boss", "assets/characters/music/theme-4.ogg");

        this.load.audio("sfx_alert", "assets/characters/sounds/alert.wav");
        this.load.audio("sfx_cure", "assets/characters/sounds/cure.wav");
        this.load.audio("sfx_death", "assets/characters/sounds/death.wav");
        this.load.audio("sfx_explosion_1", "assets/characters/sounds/explosion-1.wav");
        this.load.audio("sfx_explosion_2", "assets/characters/sounds/explosion-2.wav");
        this.load.audio("sfx_explosion_3", "assets/characters/sounds/explosion-3.wav");
        this.load.audio("sfx_hit", "assets/characters/sounds/hit.wav");
        this.load.audio("sfx_no_ammo", "assets/characters/sounds/no-ammo.wav");
        this.load.audio("sfx_shoot_1", "assets/characters/sounds/shoot-1.wav");
        this.load.audio("sfx_shoot_2", "assets/characters/sounds/shoot-2.wav");
        this.load.audio("sfx_shoot_3", "assets/characters/sounds/shoot-3.wav");
        this.load.audio("sfx_shoot_destroy", "assets/characters/sounds/shoot-destroy.wav");
        this.load.audio("sfx_sword_1", "assets/characters/sounds/sword-1.wav");
        this.load.audio("sfx_sword_2", "assets/characters/sounds/sword-2.wav");
        this.load.audio("sfx_window_hit_1", "assets/characters/sounds/window-hit-1.wav");
        this.load.audio("sfx_window_hit_2", "assets/characters/sounds/window-hit-2.wav");
    }

    create() {
        this.registerAnimations();
        audioManager.init(this.game);
        this.scene.start("MenuScene");
    }

    registerAnimations() {
        if (!this.anims.exists("explosion_anim")) {
            this.anims.create({
                key: "explosion_anim",
                frames: this.anims.generateFrameNumbers("explosion_sheet", { start: 0, end: 6 }),
                frameRate: 18,
                repeat: 0
            });
        }

        if (!this.anims.exists("orb_anim")) {
            this.anims.create({
                key: "orb_anim",
                frames: this.anims.generateFrameNumbers("orb_sheet", { start: 0, end: 9 }),
                frameRate: 12,
                repeat: -1
            });
        }

        if (!this.anims.exists("portal_anim")) {
            this.anims.create({
                key: "portal_anim",
                frames: this.anims.generateFrameNumbers("portal_sheet", { start: 0, end: 5 }),
                frameRate: 10,
                repeat: -1
            });
        }

        if (!this.anims.exists("mutant_1_anim")) {
            this.anims.create({
                key: "mutant_1_anim",
                frames: this.anims.generateFrameNumbers("inmate_1_sheet", { start: 0, end: 2 }),
                frameRate: 6,
                repeat: -1
            });
        }

        if (!this.anims.exists("mutant_2_anim")) {
            this.anims.create({
                key: "mutant_2_anim",
                frames: this.anims.generateFrameNumbers("inmate_2_sheet", { start: 0, end: 1 }),
                frameRate: 5,
                repeat: -1
            });
        }

        if (!this.anims.exists("mutant_3_anim")) {
            this.anims.create({
                key: "mutant_3_anim",
                frames: this.anims.generateFrameNumbers("inmate_3_sheet", { start: 0, end: 7 }),
                frameRate: 8,
                repeat: -1
            });
        }

        const frameAnims = [
            { key: "cryo_pod_anim", prefix: "cryo_pod", count: 4, frameRate: 4 },
            { key: "terminal_anim", prefix: "terminal", count: 4, frameRate: 4 },
            { key: "console_anim", prefix: "console", count: 4, frameRate: 5 },
            { key: "reactor_core_anim", prefix: "reactor_core", count: 4, frameRate: 7 },
            { key: "door_sliding_anim", prefix: "door_sliding", count: 4, frameRate: 6 },
            { key: "warning_light_anim", prefix: "warning_light", count: 2, frameRate: 2.5 }
        ];

        for (const anim of frameAnims) {
            if (this.anims.exists(anim.key)) continue;
            const frames = [];
            for (let i = 0; i < anim.count; i++) {
                frames.push({
                    key: i === 0 ? anim.prefix : `${anim.prefix}_${String(i).padStart(2, "0")}`
                });
            }
            this.anims.create({
                key: anim.key,
                frames,
                frameRate: anim.frameRate,
                repeat: -1
            });
        }
    }
}
