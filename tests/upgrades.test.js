import { test } from "node:test";
import assert from "node:assert/strict";
import upgrades from "../src/data/upgrades.js";

const basePlayer = () => ({
    bulletDamage: 1,
    fireRate: 250,
    bulletSpeed: 600,
    maxHealth: 100,
    health: 50,
    hpRegen: 0,
    maxGrenades: 3,
    grenades: 1,
    critChance: 0
});

const byId = id => upgrades.find(u => u.id === id);

test("upgrades have unique ids and required methods", () => {
    assert.equal(new Set(upgrades.map(u => u.id)).size, upgrades.length);
    for (const u of upgrades) {
        assert.equal(typeof u.apply, "function", u.id);
        assert.equal(typeof u.isMaxed, "function", u.id);
    }
});

test("no upgrade is maxed for a fresh player", () => {
    const player = basePlayer();
    for (const u of upgrades) assert.equal(u.isMaxed(player), false, u.id);
});

test("every upgrade eventually reaches its cap and stays there", () => {
    for (const u of upgrades) {
        const player = basePlayer();
        let steps = 0;
        while (!u.isMaxed(player) && steps < 100) {
            u.apply(player);
            steps++;
        }
        assert.ok(u.isMaxed(player), `${u.id} never maxed`);
        // health and grenades are excluded: those upgrades still refill after reaching the cap
        const { health, grenades, ...snapshot } = player;
        u.apply(player);
        const { health: _health, grenades: _grenades, ...after } = player;
        assert.deepEqual(after, snapshot, `${u.id} changed after max`);
    }
});

test("damage upgrade adds 0.35 and caps at 3.5", () => {
    const p = basePlayer();
    byId("damage").apply(p);
    assert.equal(p.bulletDamage, 1.35);
    p.bulletDamage = 3.4;
    byId("damage").apply(p);
    assert.equal(p.bulletDamage, 3.5);
});

test("fire rate upgrade speeds up by 12% with 115ms floor", () => {
    const p = basePlayer();
    byId("fire_rate").apply(p);
    assert.equal(p.fireRate, 220);
    p.fireRate = 120;
    byId("fire_rate").apply(p);
    assert.equal(p.fireRate, 115);
});

test("max health upgrade also heals but not above max", () => {
    const p = basePlayer();
    byId("max_health").apply(p);
    assert.equal(p.maxHealth, 120);
    assert.equal(p.health, 70);
    p.health = 120;
    p.maxHealth = 210;
    byId("max_health").apply(p);
    assert.equal(p.maxHealth, 220);
    assert.equal(p.health, 140);
});

test("grenade upgrade raises limit and gives one grenade", () => {
    const p = basePlayer();
    byId("grenades").apply(p);
    assert.equal(p.maxGrenades, 4);
    assert.equal(p.grenades, 2);
});

test("crit and regen upgrades avoid float drift", () => {
    const p = basePlayer();
    for (let i = 0; i < 3; i++) byId("crit_chance").apply(p);
    assert.equal(p.critChance, 0.24);
    for (let i = 0; i < 3; i++) byId("hp_regen").apply(p);
    assert.equal(p.hpRegen, 2.4);
});
