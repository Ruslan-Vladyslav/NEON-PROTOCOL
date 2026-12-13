import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { installLocalStorage } from "./localStorageMock.js";
import SaveSystem, { DEFAULT_KEYBINDS, KEYBIND_LABELS, DEFAULT_CUSTOMIZATION } from "../src/systems/SaveSystem.js";

let store;
beforeEach(() => {
    store = installLocalStorage();
});

test("every keybind has a label and keys don't conflict", () => {
    assert.deepEqual(Object.keys(KEYBIND_LABELS).sort(), Object.keys(DEFAULT_KEYBINDS).sort());
    const keys = Object.values(DEFAULT_KEYBINDS);
    assert.equal(new Set(keys).size, keys.length);
});

test("settings: defaults, merge and broken json", () => {
    const defaults = SaveSystem.loadSettings();
    assert.equal(defaults.musicMuted, false);
    SaveSystem.saveSettings({ musicVolume: 0.1 });
    const loaded = SaveSystem.loadSettings();
    assert.equal(loaded.musicVolume, 0.1);
    assert.equal(loaded.sfxVolume, defaults.sfxVolume);
    store.set("neon_protocol_settings_v1", "{broken");
    assert.deepEqual(SaveSystem.loadSettings(), defaults);
});

test("keybinds and customization are merged with defaults", () => {
    SaveSystem.saveKeybinds({ dash: "SHIFT" });
    assert.deepEqual(SaveSystem.loadKeybinds(), { ...DEFAULT_KEYBINDS, dash: "SHIFT" });
    SaveSystem.saveCustomization({ headKey: "player_head_5" });
    assert.deepEqual(SaveSystem.loadCustomization(), { ...DEFAULT_CUSTOMIZATION, headKey: "player_head_5" });
});

test("returned defaults are copies", () => {
    const a = SaveSystem.loadKeybinds();
    a.dash = "X";
    assert.equal(SaveSystem.loadKeybinds().dash, DEFAULT_KEYBINDS.dash);
});

test("difficulty defaults to operative", () => {
    assert.equal(SaveSystem.getSelectedDifficulty(), "operative");
    SaveSystem.setSelectedDifficulty("veteran");
    assert.equal(SaveSystem.getSelectedDifficulty(), "veteran");
});

test("progress is saved with timestamp and validated", () => {
    assert.equal(SaveSystem.loadProgress(), null);
    SaveSystem.saveProgress({ currentLevel: 2, score: 100 });
    const p = SaveSystem.loadProgress();
    assert.equal(p.currentLevel, 2);
    assert.equal(typeof p.savedAt, "number");
    store.set("neon_protocol_save_v1", JSON.stringify({ currentLevel: "2" }));
    assert.equal(SaveSystem.loadProgress(), null);
    SaveSystem.clearProgress();
    assert.equal(SaveSystem.loadProgress(), null);
});

test("sector checkpoint can be saved and cleared", () => {
    SaveSystem.saveSectorCheckpoint({ level: 3 });
    assert.deepEqual(SaveSystem.loadSectorCheckpoint(), { level: 3 });
    SaveSystem.clearSectorCheckpoint();
    assert.equal(SaveSystem.loadSectorCheckpoint(), null);
});

test("high score only goes up", () => {
    assert.equal(SaveSystem.getHighScore(), 0);
    assert.equal(SaveSystem.updateHighScore(500), 500);
    assert.equal(SaveSystem.updateHighScore(200), 500);
    assert.equal(SaveSystem.getHighScore(), 500);
    store.set("neon_protocol_highscore_v1", "abc");
    assert.equal(SaveSystem.getHighScore(), 0);
});

test("run results track best per difficulty", () => {
    let r = SaveSystem.recordRunResult({ score: 300, difficultyId: "veteran" });
    assert.deepEqual(r, { isNewRecord: true, overallBest: 300, diffBest: 300 });
    r = SaveSystem.recordRunResult({ score: 100, difficultyId: "veteran" });
    assert.deepEqual(r, { isNewRecord: false, overallBest: 300, diffBest: 300 });
    r = SaveSystem.recordRunResult({ score: 50 });
    assert.equal(r.isNewRecord, true);
    const records = SaveSystem.loadRecords();
    assert.equal(records.bestByDifficulty.operative.score, 50);
    assert.equal(records.bestByDifficulty.operative.weaponName, "PULSE SMG");
});

test("history is sorted by score and limited to 8 entries", () => {
    for (let i = 1; i <= 10; i++) SaveSystem.recordRunResult({ score: i * 10 });
    const { history } = SaveSystem.loadRecords();
    assert.equal(history.length, 8);
    assert.equal(history[0].score, 100);
    assert.equal(history[7].score, 30);
});

test("broken records storage falls back to empty", () => {
    store.set("neon_protocol_records_v1", "not json");
    assert.deepEqual(SaveSystem.loadRecords(), { bestByDifficulty: {}, history: [] });
});
