import { test } from "node:test";
import assert from "node:assert/strict";
import difficulties, { getDifficultyById } from "../src/data/difficulties.js";

test("there are 5 difficulties with unique ids", () => {
    assert.equal(difficulties.length, 5);
    const ids = difficulties.map(d => d.id);
    assert.equal(new Set(ids).size, ids.length);
});

test("every difficulty has positive multipliers", () => {
    const keys = ["enemyHpMult", "enemySpeedMult", "enemyDamageMult", "spawnCountMult",
        "spawnDelayMult", "scoreMult", "creditMult", "shopPriceMult", "xpMult"];
    for (const d of difficulties) {
        for (const key of keys) {
            assert.ok(typeof d[key] === "number" && d[key] > 0, `${d.id}.${key}`);
        }
    }
});

test("difficulties are ordered from easiest to hardest", () => {
    for (let i = 1; i < difficulties.length; i++) {
        const prev = difficulties[i - 1];
        const cur = difficulties[i];
        assert.ok(cur.enemyHpMult >= prev.enemyHpMult, `${cur.id} hp`);
        assert.ok(cur.scoreMult >= prev.scoreMult, `${cur.id} score`);
        assert.ok(cur.shopPriceMult >= prev.shopPriceMult, `${cur.id} price`);
    }
});

test("operative is the neutral baseline", () => {
    const op = getDifficultyById("operative");
    assert.equal(op.enemyHpMult, 1);
    assert.equal(op.scoreMult, 1);
    assert.equal(op.shopPriceMult, 1);
});

test("colorHex matches numeric color", () => {
    for (const d of difficulties) {
        assert.equal(d.colorHex.toLowerCase(), "#" + d.color.toString(16).padStart(6, "0"));
    }
});

test("getDifficultyById falls back to operative for unknown ids", () => {
    assert.equal(getDifficultyById("nightmare").id, "nightmare");
    assert.equal(getDifficultyById("nope").id, "operative");
    assert.equal(getDifficultyById(undefined).id, "operative");
});
