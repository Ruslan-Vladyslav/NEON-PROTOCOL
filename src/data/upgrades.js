const upgrades = [
    {
        id: "damage",
        title: "OVERCHARGE CORE",
        badge: "DMG +0.35",
        description: "Збільшує базову шкоду пострілів на +0.35 (макс. 3.5)",
        accent: 0xff5577,
        accentHex: "#ff5577",
        isMaxed(player) {
            return player.bulletDamage >= 3.5;
        },
        apply(player) {
            player.bulletDamage = Math.min(3.5, +(player.bulletDamage + 0.35).toFixed(2));
        }
    },
    {
        id: "fire_rate",
        title: "RAPID CYCLER",
        badge: "FIRE RATE +12%",
        description: "Пришвидшує темп стрільби на 12% (ліміт 115мс)",
        accent: 0x00eaff,
        accentHex: "#00eaff",
        isMaxed(player) {
            return player.fireRate <= 115;
        },
        apply(player) {
            player.fireRate = Math.max(115, Math.round(player.fireRate * 0.88));
        }
    },
    {
        id: "bullet_speed",
        title: "HYPER VELOCITY",
        badge: "BULLET SPD +14%",
        description: "Збільшує швидкість польоту куль на 14% (макс. 1050)",
        accent: 0x44ffdd,
        accentHex: "#44ffdd",
        isMaxed(player) {
            return player.bulletSpeed >= 1050;
        },
        apply(player) {
            player.bulletSpeed = Math.min(1050, Math.round(player.bulletSpeed * 1.14));
        }
    },
    {
        id: "max_health",
        title: "TITANIUM PLATING",
        badge: "MAX HP +20",
        description: "Додає +20 до макс. здоров'я (макс. 220) та лікує +20 HP",
        accent: 0x44ff88,
        accentHex: "#44ff88",
        isMaxed(player) {
            return player.maxHealth >= 220;
        },
        apply(player) {
            player.maxHealth = Math.min(220, player.maxHealth + 20);
            player.health = Math.min(player.maxHealth, player.health + 20);
        }
    },
    {
        id: "hp_regen",
        title: "NANO REPAIR",
        badge: "REGEN +0.8/s",
        description: "Активує або посилює регенерацію HP (+0.8/сек, макс. 4.0/с)",
        accent: 0x88ff44,
        accentHex: "#88ff44",
        isMaxed(player) {
            return player.hpRegen >= 4.0;
        },
        apply(player) {
            player.hpRegen = Math.min(4.0, +(player.hpRegen + 0.8).toFixed(2));
        }
    },
    {
        id: "grenades",
        title: "ORDNANCE PACK",
        badge: "GRENADES +1",
        description: "+1 до ліміту гранат (макс. 7) та +1 граната зараз",
        accent: 0xff9b42,
        accentHex: "#ff9b42",
        isMaxed(player) {
            return player.maxGrenades >= 7;
        },
        apply(player) {
            player.maxGrenades = Math.min(7, player.maxGrenades + 1);
            player.grenades = Math.min(player.maxGrenades, player.grenades + 1);
        }
    },
    {
        id: "crit_chance",
        title: "TARGETING MATRIX",
        badge: "CRIT +8%",
        description: "+8% шанс критичного удару (макс. 45%, 2x шкоди)",
        accent: 0xd66bff,
        accentHex: "#d66bff",
        isMaxed(player) {
            return player.critChance >= 0.45;
        },
        apply(player) {
            player.critChance = Math.min(0.45, +(player.critChance + 0.08).toFixed(2));
        }
    }
];

export default upgrades;
