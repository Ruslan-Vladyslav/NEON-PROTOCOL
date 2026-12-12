const weapons = [
    {
        id: "pulse_smg",
        name: "PULSE SMG",
        shortName: "SMG",
        iconKey: "weapon_1",
        attachKey: "weapon_attach_1",
        price: 0,
        description: "Швидкострільний базовий імпульсний пістолет-кулемет.",
        fireRateMult: 1.0,
        damageMult: 1.0,
        speedMult: 1.0,
        pellets: 1,
        spread: 0,
        pierce: 0,
        critBonus: 0,
        bulletColor: 0x00eaff,
        bulletRadius: 5,
        accent: 0x00eaff,
        accentHex: "#00eaff"
    },
    {
        id: "scatter_blaster",
        name: "SCATTER BLASTER",
        shortName: "SHOTGUN",
        iconKey: "weapon_6",
        attachKey: "weapon_attach_6",
        price: 125,
        description: "Плазмовий дробовик: випускає 5 зарядів віялом по натовпу.",
        fireRateMult: 2.0,
        damageMult: 0.72,
        speedMult: 0.92,
        pellets: 5,
        spread: 0.44,
        pierce: 0,
        critBonus: 0,
        bulletColor: 0xff9b42,
        bulletRadius: 4.5,
        accent: 0xff9b42,
        accentHex: "#ff9b42"
    },
    {
        id: "twin_volley",
        name: "TWIN VOLLEY",
        shortName: "TWIN",
        iconKey: "weapon_8",
        attachKey: "weapon_attach_8",
        price: 200,
        description: "Здвоєний штурмовий лазер: стріляє двома паралельними променями.",
        fireRateMult: 0.88,
        damageMult: 0.82,
        speedMult: 1.1,
        pellets: 2,
        parallel: true,
        spread: 0.04,
        pierce: 0,
        critBonus: 0.05,
        bulletColor: 0xd66bff,
        bulletRadius: 4.5,
        accent: 0xd66bff,
        accentHex: "#d66bff"
    },
    {
        id: "tesla_coil",
        name: "TESLA ARC",
        shortName: "TESLA",
        iconKey: "weapon_10",
        attachKey: "weapon_attach_10",
        price: 280,
        description: "Електрична гармата: пробиває до 2 ворогів наскрізь.",
        fireRateMult: 1.32,
        damageMult: 1.45,
        speedMult: 1.15,
        pellets: 1,
        spread: 0,
        pierce: 2,
        critBonus: 0.08,
        bulletColor: 0x44ffdd,
        bulletRadius: 6,
        accent: 0x44ffdd,
        accentHex: "#44ffdd"
    },
    {
        id: "hyper_railgun",
        name: "HYPER RAILGUN",
        shortName: "RAILGUN",
        iconKey: "weapon_11",
        attachKey: "weapon_attach_11",
        price: 380,
        description: "Рейкова гвинтівка з пробиттям x3 та +15% шансом криту.",
        fireRateMult: 1.85,
        damageMult: 2.6,
        speedMult: 1.75,
        pellets: 1,
        spread: 0,
        pierce: 3,
        critBonus: 0.15,
        bulletColor: 0xffdd33,
        bulletRadius: 6.5,
        accent: 0xffdd33,
        accentHex: "#ffdd33"
    }
];

export const grenadeTypes = [
    {
        id: "frag",
        name: "FRAG",
        fullName: "FRAG GRENADE",
        price: 0,
        radius: 115,
        damageMult: 1.0,
        color: 0xff7733,
        colorHex: "#ff9b42",
        description: "Осколкова граната з високою вибуховою шкодою."
    },
    {
        id: "emp",
        name: "EMP",
        fullName: "EMP GRENADE",
        price: 90,
        radius: 148,
        damageMult: 0.7,
        stunMs: 2400,
        color: 0x00eaff,
        colorHex: "#00eaff",
        description: "Імпульс паралізує роботів на 2.4с і блокує їхню стрільбу."
    },
    {
        id: "plasma",
        name: "PLASMA",
        fullName: "PLASMA GRENADE",
        price: 120,
        radius: 105,
        damageMult: 0.8,
        burnMs: 3600,
        color: 0xd66bff,
        colorHex: "#d66bff",
        description: "Залишає плазмову зону на 3.6с, що спалює та сповільнює ворогів."
    }
];

export const waveBuffs = [
    {
        id: "wave_shield",
        title: "ENERGY SHIELD (1 WAVE)",
        shortLabel: "SHIELD",
        price: 55,
        shieldAmount: 50,
        accent: 0x00eaff,
        accentHex: "#00eaff",
        description: "Силовий щит на 50 поглинання шкоди для наступної 1 хвилі."
    },
    {
        id: "wave_overdrive",
        title: "OVERDRIVE AMMO (1 WAVE)",
        shortLabel: "OVERDRIVE",
        price: 65,
        accent: 0xff5577,
        accentHex: "#ff5577",
        description: "+35% шкоди та +20% швидкості стрільби протягом 1 хвилі."
    },
    {
        id: "wave_magnet",
        title: "MAGNET & HASTE (1 WAVE)",
        shortLabel: "HASTE",
        price: 45,
        accent: 0x44ff88,
        accentHex: "#44ff88",
        description: "+20% швидкості руху та 2.5x радіус притягання бонусів на 1 хвилю."
    }
];

export const experimentalPerks = [
    {
        id: "vampiric_nanites",
        title: "VAMPIRIC NANITES",
        description: "Кожні 4 знищені роботи відновлюють +4 HP.",
        price: 105,
        accent: 0x44ff88,
        accentHex: "#44ff88"
    },
    {
        id: "volatile_cores",
        title: "VOLATILE CORES",
        description: "Знищені роботи детонують і завдають шкоди ворогам поруч.",
        price: 125,
        accent: 0xff5577,
        accentHex: "#ff5577"
    },
    {
        id: "cryo_rounds",
        title: "CRYO CAPACITOR",
        description: "Кулі сповільнюють ворогів на 35% на 1.5 сек.",
        price: 110,
        accent: 0x00eaff,
        accentHex: "#00eaff"
    },
    {
        id: "overclock_dash",
        title: "PHASE REACTOR",
        description: "+12% швидкості руху та -25% перезаряджання ривка.",
        price: 95,
        accent: 0xd66bff,
        accentHex: "#d66bff"
    }
];

export function getWeaponById(id) {
    return weapons.find(w => w.id === id) || weapons[0];
}

export function getGrenadeById(id) {
    return grenadeTypes.find(g => g.id === id) || grenadeTypes[0];
}

export default weapons;
