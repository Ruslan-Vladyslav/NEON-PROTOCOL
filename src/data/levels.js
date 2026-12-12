const levels = [
    {
        id: 1,
        name: "RESEARCH LAB",
        subtitle: "SECTOR 01 // EXPERIMENTAL FACILITY",
        musicKey: "music_level_1",
        background: 0x0f1a2c,
        grid: 0x1c3852,
        accent: 0x00eaff,
        floorTint: 0xb5d9e8,
        wallTint: 0x9cc9dc,
        floorPattern: "lab",
        enemyColor: 0xff3355,
        enemySpeed: 85,
        enemyHealth: 2,
        spawnDelay: 1700,
        maxEnemies: 10,
        wavesTotal: 4,
        medkitPositions: [
            { x: 480, y: 155 }
        ],
        obstacles: [
            { x: 220, y: 190, texture: "cryo_pod", anim: "cryo_pod_anim" },
            { x: 740, y: 190, texture: "cryo_pod", anim: "cryo_pod_anim" },
            { x: 150, y: 360, texture: "crate_stack" },
            { x: 810, y: 360, texture: "crate_stack" },
            { x: 370, y: 195, texture: "table" },
            { x: 590, y: 195, texture: "table" },
            { x: 150, y: 150, texture: "locker" },
            { x: 810, y: 150, texture: "locker" }
        ],
        decorations: [
            { x: 310, y: 128, texture: "terminal", anim: "terminal_anim" },
            { x: 650, y: 128, texture: "terminal", anim: "terminal_anim" },
            { x: 480, y: 128, texture: "console", anim: "console_anim" },
            { x: 82, y: 255, texture: "plant" },
            { x: 878, y: 255, texture: "plant" },
            { x: 480, y: 430, texture: "battery" },
            { x: 220, y: 440, texture: "cable_floor" },
            { x: 740, y: 440, texture: "cable_floor" },
            { x: 110, y: 118, texture: "warning_light", anim: "warning_light_anim" },
            { x: 850, y: 118, texture: "warning_light", anim: "warning_light_anim" }
        ],
        roomB: {
            name: "BIO-CONTAINMENT WING",
            medkitPositions: [
                { x: 760, y: 155 }
            ],
            enemyTypes: [
                {
                    type: "psionic_alien",
                    name: "Bio-Specimen X",
                    category: "mutant_1",
                    minWave: 3,
                    size: 32,
                    color: 0xff66ff,
                    speed: 96,
                    health: 2.5,
                    damage: 11,
                    score: 16,
                    xp: 12,
                    credits: 4,
                    weight: 4
                },
                {
                    type: "spore_plant",
                    name: "Toxic Flora",
                    category: "spore_plant",
                    minWave: 3,
                    size: 36,
                    color: 0x66ff66,
                    speed: 0,
                    health: 4.5,
                    damage: 10,
                    score: 22,
                    xp: 14,
                    credits: 6,
                    weight: 3
                },
                {
                    type: "mutant_beast",
                    name: "Feral Crawler",
                    category: "mutant_2",
                    minWave: 4,
                    size: 32,
                    color: 0xffaa88,
                    speed: 138,
                    health: 2.4,
                    damage: 12,
                    score: 15,
                    xp: 11,
                    credits: 4,
                    weight: 4
                },
                {
                    type: "security",
                    name: "Security Bot",
                    category: "bot",
                    minWave: 3,
                    size: 28,
                    color: 0xff4466,
                    speed: 85,
                    health: 2,
                    damage: 10,
                    score: 12,
                    xp: 10,
                    credits: 4,
                    weight: 2
                }
            ],
            obstacles: [
                { x: 270, y: 210, texture: "cryo_pod", anim: "cryo_pod_anim" },
                { x: 270, y: 390, texture: "cryo_pod", anim: "cryo_pod_anim" },
                { x: 480, y: 295, texture: "table" },
                { x: 690, y: 200, texture: "locker" },
                { x: 690, y: 395, texture: "crate_stack" }
            ],
            decorations: [
                { x: 480, y: 128, texture: "terminal", anim: "terminal_anim" },
                { x: 390, y: 128, texture: "console", anim: "console_anim" },
                { x: 570, y: 128, texture: "console", anim: "console_anim" },
                { x: 200, y: 140, texture: "plant" },
                { x: 760, y: 440, texture: "plant" },
                { x: 270, y: 300, texture: "chair" },
                { x: 690, y: 300, texture: "hologram" },
                { x: 140, y: 118, texture: "warning_light", anim: "warning_light_anim" },
                { x: 820, y: 118, texture: "warning_light", anim: "warning_light_anim" }
            ]
        },
        enemyTypes: [
            {
                type: "security",
                name: "Security Bot",
                category: "bot",
                size: 28,
                color: 0xff4466,
                speed: 85,
                health: 2,
                damage: 10,
                score: 12,
                xp: 10,
                credits: 4,
                weight: 6
            },
            {
                type: "scout_drone",
                name: "Scout Drone",
                category: "drone",
                size: 22,
                color: 0x00eaff,
                speed: 145,
                health: 1.5,
                damage: 7,
                score: 14,
                xp: 8,
                credits: 3,
                weight: 3
            },
            {
                type: "heavy_guard",
                name: "Heavy Guard",
                category: "heavy",
                minWave: 2,
                size: 38,
                color: 0xff9b42,
                speed: 58,
                health: 6,
                damage: 18,
                score: 28,
                xp: 20,
                credits: 9,
                weight: 3
            }
        ]
    },

    {
        id: 2,
        name: "CRYO HABITAT",
        subtitle: "SECTOR 02 // SUB-ZERO CREW QUARTERS",
        musicKey: "music_level_1",
        background: 0x0c1e2e,
        grid: 0x1b4c6b,
        accent: 0x44eeff,
        floorTint: 0x8fd8ec,
        wallTint: 0x7bc7e0,
        floorPattern: "cryo",
        enemyColor: 0x33ddff,
        enemySpeed: 96,
        enemyHealth: 2.5,
        spawnDelay: 1550,
        maxEnemies: 12,
        wavesTotal: 4,
        medkitPositions: [
            { x: 480, y: 155 }
        ],
        obstacles: [
            { x: 185, y: 180, texture: "bunk" },
            { x: 775, y: 180, texture: "bunk" },
            { x: 185, y: 400, texture: "bunk" },
            { x: 775, y: 400, texture: "bunk" },
            { x: 350, y: 230, texture: "cryo_pod", anim: "cryo_pod_anim" },
            { x: 610, y: 230, texture: "cryo_pod", anim: "cryo_pod_anim" },
            { x: 480, y: 415, texture: "table" }
        ],
        decorations: [
            { x: 350, y: 128, texture: "console", anim: "console_anim" },
            { x: 610, y: 128, texture: "console", anim: "console_anim" },
            { x: 480, y: 128, texture: "terminal", anim: "terminal_anim" },
            { x: 440, y: 415, texture: "chair" },
            { x: 520, y: 415, texture: "chair" },
            { x: 110, y: 280, texture: "plant" },
            { x: 850, y: 280, texture: "plant" },
            { x: 265, y: 315, texture: "cable_floor" },
            { x: 695, y: 315, texture: "cable_floor" }
        ],
        roomB: {
            name: "STASIS ARCHIVE",
            medkitPositions: [
                { x: 520, y: 165 }
            ],
            enemyTypes: [
                {
                    type: "mutant_beast",
                    name: "Thawed Beast",
                    category: "mutant_2",
                    minWave: 3,
                    size: 34,
                    color: 0x88ddff,
                    speed: 148,
                    health: 3.2,
                    damage: 14,
                    score: 20,
                    xp: 13,
                    credits: 5,
                    weight: 4
                },
                {
                    type: "psionic_alien",
                    name: "Cryo Mutant",
                    category: "mutant_1",
                    minWave: 4,
                    size: 32,
                    color: 0x66ffff,
                    speed: 108,
                    health: 3.4,
                    damage: 13,
                    score: 22,
                    xp: 14,
                    credits: 5,
                    weight: 3
                },
                {
                    type: "frost_drone",
                    name: "Frost Drone",
                    category: "drone",
                    size: 23,
                    color: 0x88ffff,
                    speed: 155,
                    health: 2,
                    damage: 9,
                    score: 18,
                    xp: 11,
                    credits: 4,
                    weight: 3
                },
                {
                    type: "cryo_bot",
                    name: "Cryo Enforcer",
                    category: "bot",
                    size: 29,
                    color: 0x55ddff,
                    speed: 98,
                    health: 2.8,
                    damage: 11,
                    score: 16,
                    xp: 12,
                    credits: 5,
                    weight: 3
                }
            ],
            obstacles: [
                { x: 240, y: 190, texture: "cryo_pod", anim: "cryo_pod_anim" },
                { x: 480, y: 190, texture: "cryo_pod", anim: "cryo_pod_anim" },
                { x: 720, y: 190, texture: "cryo_pod", anim: "cryo_pod_anim" },
                { x: 240, y: 390, texture: "locker" },
                { x: 720, y: 390, texture: "locker" },
                { x: 480, y: 345, texture: "battery" }
            ],
            decorations: [
                { x: 360, y: 128, texture: "terminal", anim: "terminal_anim" },
                { x: 600, y: 128, texture: "terminal", anim: "terminal_anim" },
                { x: 360, y: 300, texture: "hologram" },
                { x: 600, y: 300, texture: "hologram" },
                { x: 120, y: 118, texture: "warning_light", anim: "warning_light_anim" },
                { x: 840, y: 118, texture: "warning_light", anim: "warning_light_anim" }
            ]
        },
        enemyTypes: [
            {
                type: "cryo_bot",
                name: "Cryo Enforcer",
                category: "bot",
                size: 29,
                color: 0x55ddff,
                speed: 98,
                health: 2.8,
                damage: 11,
                score: 16,
                xp: 12,
                credits: 5,
                weight: 5
            },
            {
                type: "frost_drone",
                name: "Frost Drone",
                category: "drone",
                size: 23,
                color: 0x88ffff,
                speed: 155,
                health: 2,
                damage: 9,
                score: 18,
                xp: 11,
                credits: 4,
                weight: 3
            },
            {
                type: "heavy_guard",
                name: "Cryo Warden",
                category: "heavy",
                minWave: 2,
                size: 39,
                color: 0x44aaff,
                speed: 64,
                health: 7,
                damage: 20,
                score: 32,
                xp: 22,
                credits: 10,
                weight: 3
            }
        ]
    },

    {
        id: 3,
        name: "CYBER FACTORY",
        subtitle: "SECTOR 03 // INDUSTRIAL PRODUCTION ZONE",
        musicKey: "music_level_2",
        background: 0x21170f,
        grid: 0x55321c,
        accent: 0xff9b42,
        floorTint: 0xe2b58a,
        wallTint: 0xd69a63,
        floorPattern: "factory",
        enemyColor: 0xff4444,
        enemySpeed: 110,
        enemyHealth: 3,
        spawnDelay: 1400,
        maxEnemies: 14,
        wavesTotal: 4,
        medkitPositions: [
            { x: 480, y: 160 }
        ],
        obstacles: [
            { x: 180, y: 180, texture: "crate_stack" },
            { x: 780, y: 180, texture: "crate_stack" },
            { x: 180, y: 385, texture: "barrel_fuel", explosive: true },
            { x: 780, y: 385, texture: "barrel_fuel", explosive: true },
            { x: 350, y: 220, texture: "crate" },
            { x: 610, y: 220, texture: "crate" },
            { x: 350, y: 390, texture: "robot_arm" },
            { x: 610, y: 390, texture: "robot_arm" }
        ],
        decorations: [
            { x: 250, y: 130, texture: "pipe_h" },
            { x: 480, y: 130, texture: "pipe_h" },
            { x: 710, y: 130, texture: "pipe_h" },
            { x: 480, y: 425, texture: "battery" },
            { x: 90, y: 270, texture: "vent" },
            { x: 870, y: 270, texture: "vent" },
            { x: 265, y: 310, texture: "toolbox" },
            { x: 695, y: 310, texture: "toolbox" },
            { x: 120, y: 118, texture: "warning_light", anim: "warning_light_anim" },
            { x: 840, y: 118, texture: "warning_light", anim: "warning_light_anim" }
        ],
        roomB: {
            name: "SMELTER ASSEMBLY LINE",
            medkitPositions: [
                { x: 480, y: 440 }
            ],
            enemyTypes: [
                {
                    type: "factory",
                    name: "Factory Bot",
                    category: "bot",
                    minWave: 3,
                    size: 30,
                    color: 0xff7744,
                    speed: 108,
                    health: 3.2,
                    damage: 12,
                    score: 18,
                    xp: 14,
                    credits: 5,
                    weight: 4
                },
                {
                    type: "hunter_drone",
                    name: "Hunter Drone",
                    category: "drone",
                    minWave: 3,
                    size: 24,
                    color: 0xffcc33,
                    speed: 165,
                    health: 2.2,
                    damage: 12,
                    score: 20,
                    xp: 12,
                    credits: 5,
                    weight: 3
                },
                {
                    type: "tank",
                    name: "Tank Bot",
                    category: "tank",
                    minWave: 3,
                    size: 44,
                    color: 0xffaa55,
                    speed: 68,
                    health: 8,
                    damage: 24,
                    score: 36,
                    xp: 26,
                    credits: 12,
                    weight: 3
                },
                {
                    type: "assault_mech",
                    name: "Heavy Forge Mech",
                    category: "tank",
                    minWave: 4,
                    size: 46,
                    color: 0xff5533,
                    speed: 74,
                    health: 9.5,
                    damage: 26,
                    score: 42,
                    xp: 28,
                    credits: 13,
                    weight: 2
                }
            ],
            obstacles: [
                { x: 260, y: 195, texture: "robot_arm" },
                { x: 700, y: 195, texture: "robot_arm" },
                { x: 260, y: 400, texture: "barrel_fuel", explosive: true },
                { x: 700, y: 400, texture: "barrel_fuel", explosive: true },
                { x: 480, y: 275, texture: "crate_stack" }
            ],
            decorations: [
                { x: 350, y: 130, texture: "pipe_h" },
                { x: 610, y: 130, texture: "pipe_h" },
                { x: 180, y: 270, texture: "pipe_v" },
                { x: 780, y: 270, texture: "pipe_v" },
                { x: 480, y: 155, texture: "vent" },
                { x: 130, y: 118, texture: "warning_light", anim: "warning_light_anim" },
                { x: 830, y: 118, texture: "warning_light", anim: "warning_light_anim" }
            ]
        },
        enemyTypes: [
            {
                type: "factory",
                name: "Factory Bot",
                category: "bot",
                size: 30,
                color: 0xff7744,
                speed: 105,
                health: 3.2,
                damage: 12,
                score: 18,
                xp: 14,
                credits: 5,
                weight: 5
            },
            {
                type: "hunter_drone",
                name: "Hunter Drone",
                category: "drone",
                size: 24,
                color: 0xffcc33,
                speed: 165,
                health: 2.2,
                damage: 12,
                score: 20,
                xp: 12,
                credits: 5,
                weight: 3
            },
            {
                type: "tank",
                name: "Tank Bot",
                category: "tank",
                minWave: 2,
                size: 44,
                color: 0xffaa55,
                speed: 65,
                health: 8,
                damage: 24,
                score: 36,
                xp: 26,
                credits: 12,
                weight: 3
            }
        ]
    },

    {
        id: 4,
        name: "DATA NEXUS",
        subtitle: "SECTOR 04 // ENCRYPTED SECURITY VAULT",
        musicKey: "music_level_2",
        background: 0x0b1f18,
        grid: 0x194f3c,
        accent: 0x33ff99,
        floorTint: 0x9ad8b8,
        wallTint: 0x7ac79f,
        floorPattern: "nexus",
        enemyColor: 0x33ff99,
        enemySpeed: 125,
        enemyHealth: 4,
        spawnDelay: 1250,
        maxEnemies: 15,
        wavesTotal: 4,
        medkitPositions: [
            { x: 480, y: 160 }
        ],
        obstacles: [
            { x: 220, y: 190, texture: "locker" },
            { x: 740, y: 190, texture: "locker" },
            { x: 220, y: 390, texture: "battery" },
            { x: 740, y: 390, texture: "battery" },
            { x: 375, y: 290, texture: "crate_stack" },
            { x: 585, y: 290, texture: "crate_stack" }
        ],
        decorations: [
            { x: 320, y: 128, texture: "terminal", anim: "terminal_anim" },
            { x: 480, y: 128, texture: "console", anim: "console_anim" },
            { x: 640, y: 128, texture: "terminal", anim: "terminal_anim" },
            { x: 480, y: 290, texture: "hologram" },
            { x: 140, y: 290, texture: "cable_floor" },
            { x: 820, y: 290, texture: "cable_floor" },
            { x: 480, y: 440, texture: "vent" },
            { x: 110, y: 118, texture: "warning_light", anim: "warning_light_anim" },
            { x: 850, y: 118, texture: "warning_light", anim: "warning_light_anim" }
        ],
        roomB: {
            name: "FIREWALL MAINFRAME",
            medkitPositions: [
                { x: 740, y: 170 }
            ],
            hasLaserNodes: true,
            enemyTypes: [
                {
                    type: "shadow_wraith",
                    name: "Void Stalker",
                    category: "mutant_3",
                    minWave: 3,
                    size: 32,
                    color: 0x99ffcc,
                    speed: 155,
                    health: 3.8,
                    damage: 15,
                    score: 24,
                    xp: 16,
                    credits: 6,
                    weight: 4
                },
                {
                    type: "spore_plant",
                    name: "Cyber Vine",
                    category: "spore_plant",
                    minWave: 3,
                    size: 36,
                    color: 0x33ff99,
                    speed: 0,
                    health: 5.5,
                    damage: 12,
                    score: 26,
                    xp: 16,
                    credits: 7,
                    weight: 2
                },
                {
                    type: "sentinel",
                    name: "Sentinel Bot",
                    category: "bot",
                    minWave: 3,
                    size: 30,
                    color: 0x33ff99,
                    speed: 122,
                    health: 4.2,
                    damage: 14,
                    score: 22,
                    xp: 16,
                    credits: 6,
                    weight: 4
                },
                {
                    type: "assault_mech",
                    name: "Assault Mech",
                    category: "tank",
                    minWave: 4,
                    size: 45,
                    color: 0x44ffbb,
                    speed: 75,
                    health: 10,
                    damage: 26,
                    score: 42,
                    xp: 28,
                    credits: 13,
                    weight: 3
                }
            ],
            obstacles: [
                { x: 280, y: 190, texture: "battery" },
                { x: 680, y: 190, texture: "battery" },
                { x: 280, y: 395, texture: "locker" },
                { x: 680, y: 395, texture: "locker" },
                { x: 480, y: 295, texture: "crate" }
            ],
            decorations: [
                { x: 200, y: 128, texture: "console", anim: "console_anim" },
                { x: 480, y: 128, texture: "terminal", anim: "terminal_anim" },
                { x: 760, y: 128, texture: "console", anim: "console_anim" },
                { x: 380, y: 295, texture: "hologram" },
                { x: 580, y: 295, texture: "hologram" },
                { x: 480, y: 440, texture: "cable_floor" }
            ]
        },
        enemyTypes: [
            {
                type: "sentinel",
                name: "Sentinel Bot",
                category: "bot",
                size: 30,
                color: 0x33ff99,
                speed: 122,
                health: 4.2,
                damage: 14,
                score: 22,
                xp: 16,
                credits: 6,
                weight: 5
            },
            {
                type: "hunter_drone",
                name: "Cyber Drone",
                category: "drone",
                size: 24,
                color: 0xffee44,
                speed: 178,
                health: 2.8,
                damage: 14,
                score: 24,
                xp: 14,
                credits: 6,
                weight: 3
            },
            {
                type: "assault_mech",
                name: "Assault Mech",
                category: "tank",
                minWave: 2,
                size: 45,
                color: 0x44ffbb,
                speed: 75,
                health: 10,
                damage: 26,
                score: 42,
                xp: 28,
                credits: 13,
                weight: 3
            }
        ]
    },

    {
        id: 5,
        name: "CORE CHAMBER",
        subtitle: "SECTOR 05 // CENTRAL SYSTEM CONTROL",
        musicKey: "music_level_3",
        background: 0x1b102b,
        grid: 0x40245e,
        accent: 0xd66bff,
        floorTint: 0xc2a3df,
        wallTint: 0xa783d1,
        floorPattern: "core",
        enemyColor: 0xff3355,
        enemySpeed: 135,
        enemyHealth: 4.5,
        spawnDelay: 1150,
        maxEnemies: 16,
        wavesTotal: 4,
        hasBoss: true,
        medkitPositions: [
            { x: 140, y: 270 }
        ],
        obstacles: [
            { x: 250, y: 180, texture: "crate_stack" },
            { x: 710, y: 180, texture: "crate_stack" },
            { x: 250, y: 390, texture: "battery" },
            { x: 710, y: 390, texture: "battery" },
            { x: 350, y: 280, texture: "robot_arm" },
            { x: 610, y: 280, texture: "robot_arm" },
            { x: 480, y: 150, texture: "crate" }
        ],
        decorations: [
            { x: 480, y: 270, texture: "reactor_core", anim: "reactor_core_anim", scale: 2.4 },
            { x: 170, y: 125, texture: "terminal", anim: "terminal_anim" },
            { x: 790, y: 125, texture: "terminal", anim: "terminal_anim" },
            { x: 170, y: 455, texture: "console", anim: "console_anim" },
            { x: 790, y: 455, texture: "console", anim: "console_anim" },
            { x: 480, y: 440, texture: "hologram" },
            { x: 110, y: 118, texture: "warning_light", anim: "warning_light_anim" },
            { x: 850, y: 118, texture: "warning_light", anim: "warning_light_anim" }
        ],
        roomB: {
            name: "REACTOR SANCTUM",
            medkitPositions: [
                { x: 140, y: 270 },
                { x: 820, y: 270 }
            ],
            enemyTypes: [
                {
                    type: "shadow_wraith",
                    name: "Core Phantom",
                    category: "mutant_3",
                    minWave: 3,
                    size: 34,
                    color: 0xd66bff,
                    speed: 162,
                    health: 4.4,
                    damage: 16,
                    score: 28,
                    xp: 18,
                    credits: 7,
                    weight: 3
                },
                {
                    type: "spore_plant",
                    name: "Void Flora",
                    category: "spore_plant",
                    minWave: 3,
                    size: 38,
                    color: 0xd66bff,
                    speed: 0,
                    health: 6,
                    damage: 14,
                    score: 30,
                    xp: 18,
                    credits: 8,
                    weight: 2
                },
                {
                    type: "elite",
                    name: "Elite Bot",
                    category: "bot",
                    minWave: 3,
                    size: 31,
                    color: 0xd66bff,
                    speed: 130,
                    health: 5,
                    damage: 15,
                    score: 24,
                    xp: 18,
                    credits: 7,
                    weight: 4
                },
                {
                    type: "plasma_drone",
                    name: "Plasma Drone",
                    category: "drone",
                    minWave: 3,
                    size: 24,
                    color: 0x00eaff,
                    speed: 190,
                    health: 3,
                    damage: 15,
                    score: 26,
                    xp: 16,
                    credits: 6,
                    weight: 3
                },
                {
                    type: "guardian",
                    name: "Guardian",
                    category: "tank",
                    minWave: 4,
                    size: 46,
                    color: 0xff4488,
                    speed: 85,
                    health: 12,
                    damage: 28,
                    score: 48,
                    xp: 32,
                    credits: 15,
                    weight: 3
                }
            ],
            obstacles: [
                { x: 240, y: 185, texture: "battery" },
                { x: 720, y: 185, texture: "battery" },
                { x: 240, y: 400, texture: "crate_stack" },
                { x: 720, y: 400, texture: "crate_stack" }
            ],
            decorations: [
                { x: 480, y: 295, texture: "reactor_core", anim: "reactor_core_anim", scale: 2.8 },
                { x: 350, y: 128, texture: "terminal", anim: "terminal_anim" },
                { x: 610, y: 128, texture: "terminal", anim: "terminal_anim" },
                { x: 350, y: 445, texture: "hologram" },
                { x: 610, y: 445, texture: "hologram" },
                { x: 110, y: 118, texture: "warning_light", anim: "warning_light_anim" },
                { x: 850, y: 118, texture: "warning_light", anim: "warning_light_anim" }
            ]
        },
        enemyTypes: [
            {
                type: "elite",
                name: "Elite Bot",
                category: "bot",
                size: 31,
                color: 0xd66bff,
                speed: 130,
                health: 5,
                damage: 15,
                score: 24,
                xp: 18,
                credits: 7,
                weight: 5
            },
            {
                type: "plasma_drone",
                name: "Plasma Drone",
                category: "drone",
                size: 24,
                color: 0x00eaff,
                speed: 190,
                health: 3,
                damage: 15,
                score: 26,
                xp: 16,
                credits: 6,
                weight: 3
            },
            {
                type: "guardian",
                name: "Guardian",
                category: "tank",
                minWave: 2,
                size: 46,
                color: 0xff4488,
                speed: 85,
                health: 12,
                damage: 28,
                score: 48,
                xp: 32,
                credits: 15,
                weight: 3
            }
        ]
    }
];

export default levels;
