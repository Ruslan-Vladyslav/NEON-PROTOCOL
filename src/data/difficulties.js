const difficulties = [
    {
        id: "recruit",
        name: "RECRUIT",
        label: "1. RECRUIT (ЛЕГКИЙ)",
        description: "Менше шкоди ворогів і дешевший арсенал (ціни x0.9).",
        color: 0x44ff88,
        colorHex: "#44ff88",
        enemyHpMult: 0.75,
        enemySpeedMult: 0.85,
        enemyDamageMult: 0.75,
        spawnCountMult: 0.85,
        spawnDelayMult: 1.15,
        scoreMult: 0.85,
        creditMult: 1.0,
        shopPriceMult: 0.9,
        xpMult: 1.05
    },
    {
        id: "operative",
        name: "OPERATIVE",
        label: "2. OPERATIVE (СТАНДАРТ)",
        description: "Збалансований стандартний режим бойової тривоги (ціни x1.0).",
        color: 0x00eaff,
        colorHex: "#00eaff",
        enemyHpMult: 1.0,
        enemySpeedMult: 1.0,
        enemyDamageMult: 1.0,
        spawnCountMult: 1.0,
        spawnDelayMult: 1.0,
        scoreMult: 1.0,
        creditMult: 1.0,
        shopPriceMult: 1.0,
        xpMult: 1.0
    },
    {
        id: "veteran",
        name: "VETERAN",
        label: "3. VETERAN (СКЛАДНИЙ)",
        description: "Міцніші роботи, дорожча зброя (ціни x1.15), +25% до очок.",
        color: 0xff9b42,
        colorHex: "#ff9b42",
        enemyHpMult: 1.25,
        enemySpeedMult: 1.1,
        enemyDamageMult: 1.2,
        spawnCountMult: 1.2,
        spawnDelayMult: 0.9,
        scoreMult: 1.25,
        creditMult: 1.0,
        shopPriceMult: 1.15,
        xpMult: 0.96
    },
    {
        id: "nightmare",
        name: "NIGHTMARE",
        label: "4. NIGHTMARE (КОШМАР)",
        description: "Жорсткий штурм і дефіцит ресурсів (ціни x1.3), +50% до очок.",
        color: 0xd66bff,
        colorHex: "#d66bff",
        enemyHpMult: 1.55,
        enemySpeedMult: 1.2,
        enemyDamageMult: 1.45,
        spawnCountMult: 1.35,
        spawnDelayMult: 0.8,
        scoreMult: 1.5,
        creditMult: 1.05,
        shopPriceMult: 1.3,
        xpMult: 0.92
    },
    {
        id: "overdrive",
        name: "OVERDRIVE",
        label: "5. OVERDRIVE (ЕКСТРИМ)",
        description: "Максимум загрози, дорогий магазин (ціни x1.45), 2x очок!",
        color: 0xff3355,
        colorHex: "#ff3355",
        enemyHpMult: 1.9,
        enemySpeedMult: 1.3,
        enemyDamageMult: 1.75,
        spawnCountMult: 1.5,
        spawnDelayMult: 0.72,
        scoreMult: 2.0,
        creditMult: 1.1,
        shopPriceMult: 1.45,
        xpMult: 0.88
    }
];

export function getDifficultyById(id) {
    return difficulties.find(d => d.id === id) || difficulties[1];
}

export default difficulties;
