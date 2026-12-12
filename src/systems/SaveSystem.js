const SETTINGS_KEY = "neon_protocol_settings_v1";
const PROGRESS_KEY = "neon_protocol_save_v1";
const CHECKPOINT_KEY = "neon_protocol_checkpoint_v1";
const HIGH_SCORE_KEY = "neon_protocol_highscore_v1";
const RECORDS_KEY = "neon_protocol_records_v1";
const DIFFICULTY_KEY = "neon_protocol_difficulty_v1";
const KEYBINDS_KEY = "neon_protocol_keybinds_v1";
const CUSTOMIZE_KEY = "neon_protocol_customize_v1";

const DEFAULT_SETTINGS = {
    musicVolume: 0.55,
    sfxVolume: 0.75,
    musicMuted: false,
    sfxMuted: false
};

export const DEFAULT_KEYBINDS = {
    moveUp: "W",
    moveDown: "S",
    moveLeft: "A",
    moveRight: "D",
    dash: "SPACE",
    grenade: "G",
    cycleGrenade: "R",
    cycleWeapon: "Q",
    interact: "E",
    shop: "B",
    bonuses: "TAB",
    pause: "ESC"
};

export const KEYBIND_LABELS = {
    moveUp: "РУХ ВГОРУ",
    moveDown: "РУХ ВНИЗ",
    moveLeft: "РУХ ЛІВОРУЧ",
    moveRight: "РУХ ПРАВОРУЧ",
    dash: "РИВОК (УКЛОН)",
    grenade: "КИНУТИ ГРАНАТУ",
    cycleGrenade: "ТИП ГРАНАТИ",
    cycleWeapon: "ЗМІНА ЗБРОЇ",
    interact: "ДВЕРІ / ПОРТАЛ",
    shop: "МАГАЗИН (МІЖ ХВИЛЯМИ)",
    bonuses: "ПЕРЕГЛЯД БОНУСІВ",
    pause: "ПАУЗА"
};

export const DEFAULT_CUSTOMIZATION = {
    bodyKey: "player_body_1",
    headKey: "player_head_1",
    accentColor: 0x00eaff,
    accentHex: "#00eaff"
};

export default class SaveSystem {
    static loadSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (!raw) return { ...DEFAULT_SETTINGS };
            return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
        } catch {
            return { ...DEFAULT_SETTINGS };
        }
    }

    static saveSettings(settings) {
        try {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        } catch {
            
        }
    }

    static loadKeybinds() {
        try {
            const raw = localStorage.getItem(KEYBINDS_KEY);
            if (!raw) return { ...DEFAULT_KEYBINDS };
            return { ...DEFAULT_KEYBINDS, ...JSON.parse(raw) };
        } catch {
            return { ...DEFAULT_KEYBINDS };
        }
    }

    static saveKeybinds(keybinds) {
        try {
            localStorage.setItem(KEYBINDS_KEY, JSON.stringify(keybinds));
        } catch {
            
        }
    }

    static loadCustomization() {
        try {
            const raw = localStorage.getItem(CUSTOMIZE_KEY);
            if (!raw) return { ...DEFAULT_CUSTOMIZATION };
            return { ...DEFAULT_CUSTOMIZATION, ...JSON.parse(raw) };
        } catch {
            return { ...DEFAULT_CUSTOMIZATION };
        }
    }

    static saveCustomization(data) {
        try {
            localStorage.setItem(CUSTOMIZE_KEY, JSON.stringify(data));
        } catch {
            
        }
    }

    static getSelectedDifficulty() {
        try {
            return localStorage.getItem(DIFFICULTY_KEY) || "operative";
        } catch {
            return "operative";
        }
    }

    static setSelectedDifficulty(diffId) {
        try {
            localStorage.setItem(DIFFICULTY_KEY, diffId);
        } catch {
            
        }
    }

    static saveProgress(data) {
        try {
            const payload = {
                ...data,
                savedAt: Date.now()
            };
            localStorage.setItem(PROGRESS_KEY, JSON.stringify(payload));
        } catch {
            
        }
    }

    static loadProgress() {
        try {
            const raw = localStorage.getItem(PROGRESS_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed.currentLevel !== "number") return null;
            return parsed;
        } catch {
            return null;
        }
    }

    static clearProgress() {
        try {
            localStorage.removeItem(PROGRESS_KEY);
        } catch {
            
        }
    }

    static saveSectorCheckpoint(data) {
        try {
            localStorage.setItem(CHECKPOINT_KEY, JSON.stringify(data));
        } catch {
            
        }
    }

    static loadSectorCheckpoint() {
        try {
            const raw = localStorage.getItem(CHECKPOINT_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch {
            return null;
        }
    }

    static clearSectorCheckpoint() {
        try {
            localStorage.removeItem(CHECKPOINT_KEY);
        } catch {
            
        }
    }

    static getHighScore() {
        try {
            const val = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
            return Number.isFinite(val) ? val : 0;
        } catch {
            return 0;
        }
    }

    static updateHighScore(score) {
        try {
            const current = this.getHighScore();
            if (score > current) {
                localStorage.setItem(HIGH_SCORE_KEY, String(score));
                return score;
            }
            return current;
        } catch {
            return score;
        }
    }

    static loadRecords() {
        try {
            const raw = localStorage.getItem(RECORDS_KEY);
            if (!raw) return { bestByDifficulty: {}, history: [] };
            const parsed = JSON.parse(raw);
            return {
                bestByDifficulty: parsed.bestByDifficulty || {},
                history: Array.isArray(parsed.history) ? parsed.history : []
            };
        } catch {
            return { bestByDifficulty: {}, history: [] };
        }
    }

    static recordRunResult(entry) {
        const records = this.loadRecords();
        const diffId = entry.difficultyId || "operative";
        const prevBest = records.bestByDifficulty[diffId]?.score ?? 0;
        const isNewRecord = entry.score > prevBest;

        const cleanEntry = {
            score: entry.score ?? 0,
            difficultyId: diffId,
            difficultyName: entry.difficultyName || "OPERATIVE",
            kills: entry.kills ?? 0,
            elapsedTime: entry.elapsedTime ?? 0,
            sector: entry.sector ?? "RESEARCH LAB",
            weaponName: entry.weaponName || "PULSE SMG",
            victory: Boolean(entry.victory),
            date: new Date().toLocaleDateString("uk-UA")
        };

        if (isNewRecord || !records.bestByDifficulty[diffId]) {
            records.bestByDifficulty[diffId] = cleanEntry;
        }

        records.history.unshift(cleanEntry);
        records.history.sort((a, b) => b.score - a.score);
        records.history = records.history.slice(0, 8);

        try {
            localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
        } catch {
            
        }

        const overallBest = this.updateHighScore(cleanEntry.score);
        return {
            isNewRecord,
            overallBest,
            diffBest: records.bestByDifficulty[diffId].score
        };
    }
}
