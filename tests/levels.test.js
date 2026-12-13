import { test } from "node:test";
import assert from "node:assert/strict";
import levels from "../src/data/levels.js";

const WIDTH = 960;
const HEIGHT = 540;

const allEnemyTypes = level => [
    ...(level.enemyTypes || []),
    ...(level.roomB?.enemyTypes || [])
];

test("there are 5 sectors with sequential ids", () => {
    assert.equal(levels.length, 5);
    levels.forEach((level, i) => assert.equal(level.id, i + 1));
});

test("every sector has a name, music and a second room", () => {
    for (const level of levels) {
        assert.ok(level.name, `level ${level.id} name`);
        assert.ok(level.musicKey, `level ${level.id} music`);
        assert.ok(level.roomB && level.roomB.name, `level ${level.id} roomB`);
    }
});

test("only the last sector has the boss", () => {
    const bossLevels = levels.filter(l => l.hasBoss || l.roomB?.hasBoss);
    assert.equal(bossLevels.length, 1);
    assert.equal(bossLevels[0].id, levels.length);
});

test("wave and spawn settings are positive", () => {
    for (const level of levels) {
        assert.ok(Number.isInteger(level.wavesTotal) && level.wavesTotal > 0, `level ${level.id}`);
        assert.ok(level.spawnDelay > 0 && level.maxEnemies > 0, `level ${level.id}`);
    }
});

test("enemy types have valid stats", () => {
    for (const level of levels) {
        const types = allEnemyTypes(level);
        assert.ok(types.length > 0, `level ${level.id} has enemies`);
        for (const e of types) {
            const tag = `level ${level.id} ${e.type}`;
            assert.ok(e.type && e.name, tag);
            assert.ok(e.health > 0 && e.size > 0, tag);
            assert.ok(e.speed >= 0 && e.damage >= 0, tag);
            assert.ok(e.score >= 0 && e.xp >= 0 && e.credits >= 0, tag);
            assert.ok(e.weight > 0, tag);
            if (e.minWave !== undefined) {
                assert.ok(e.minWave >= 1 && e.minWave <= level.wavesTotal, `${tag} minWave`);
            }
        }
    }
});

test("main room spawns something on the first wave", () => {
    for (const level of levels) {
        const firstWave = (level.enemyTypes || []).filter(e => (e.minWave ?? 1) <= 1);
        assert.ok(firstWave.length > 0, `level ${level.id}`);
    }
});

test("props and medkits are placed inside the arena", () => {
    for (const level of levels) {
        const rooms = [level, level.roomB].filter(Boolean);
        for (const room of rooms) {
            const points = [
                ...(room.obstacles || []),
                ...(room.decorations || []),
                ...(room.medkitPositions || [])
            ];
            for (const p of points) {
                assert.ok(p.x >= 0 && p.x <= WIDTH && p.y >= 0 && p.y <= HEIGHT,
                    `level ${level.id} point ${p.x},${p.y}`);
            }
        }
    }
});
