import { test } from "node:test";
import assert from "node:assert/strict";
import weapons, {
    grenadeTypes,
    waveBuffs,
    experimentalPerks,
    getWeaponById,
    getGrenadeById
} from "../src/data/weapons.js";

const uniqueIds = list => new Set(list.map(x => x.id)).size === list.length;

test("all shop catalogs have unique ids", () => {
    for (const list of [weapons, grenadeTypes, waveBuffs, experimentalPerks]) {
        assert.ok(uniqueIds(list));
    }
});

test("there are 5 weapons and the starter one is free", () => {
    assert.equal(weapons.length, 5);
    assert.equal(weapons[0].id, "pulse_smg");
    assert.equal(weapons[0].price, 0);
});

test("weapon prices grow along the list", () => {
    for (let i = 1; i < weapons.length; i++) {
        assert.ok(weapons[i].price > weapons[i - 1].price, weapons[i].id);
    }
});

test("weapon stats are valid", () => {
    for (const w of weapons) {
        assert.ok(Number.isInteger(w.pellets) && w.pellets >= 1, w.id);
        assert.ok(w.fireRateMult > 0 && w.damageMult > 0 && w.speedMult > 0, w.id);
        assert.ok(w.spread >= 0 && w.pierce >= 0 && w.bulletRadius > 0, w.id);
        assert.match(w.accentHex, /^#[0-9a-f]{6}$/i);
        assert.equal(w.accentHex.toLowerCase(), "#" + w.accent.toString(16).padStart(6, "0"));
    }
});

test("there are 3 grenade types and FRAG is free", () => {
    assert.deepEqual(grenadeTypes.map(g => g.id), ["frag", "emp", "plasma"]);
    assert.equal(getGrenadeById("frag").price, 0);
});

test("buffs and perks have positive prices", () => {
    for (const item of [...waveBuffs, ...experimentalPerks]) {
        assert.ok(item.price > 0, item.id);
    }
});

test("lookup helpers fall back to the first entry", () => {
    assert.equal(getWeaponById("hyper_railgun").name, "HYPER RAILGUN");
    assert.equal(getWeaponById("missing").id, "pulse_smg");
    assert.equal(getGrenadeById("emp").id, "emp");
    assert.equal(getGrenadeById("missing").id, "frag");
});
