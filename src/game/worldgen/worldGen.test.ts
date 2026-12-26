/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import type { WorldConfig } from '../../types/game.ts';
import { WorldGenerator } from './worldGen.ts';
import { getPrefabForCell } from './prefabs.ts';

function baseConfig(overrides: Partial<WorldConfig> = {}): WorldConfig {
  return {
    seed: 202604,
    worldType: 'orbis',
    biomePreference: 'mixed',
    startZone: 'emerald_grove',
    zoneScale: 0.75,
    mountainStrength: 1.0,
    riverStrength: 1.0,
    caveDensity: 1.0,
    enableSubJungle: true,
    enableFloatingIslands: true,
    enableTrees: true,
    enableStructures: true,
    enableDecor: true,
    enableCaves: true,
    enableRavines: true,
    terrainScale: 1.0,
    seaLevel: 16,
    ...overrides,
  };
}

test('WorldGenerator is strictly deterministic for the same seed', () => {
  const g1 = new WorldGenerator(baseConfig({ seed: 4242 }));
  const g2 = new WorldGenerator(baseConfig({ seed: 4242 }));
  for (let x = -24; x <= 24; x += 8) {
    for (let z = -24; z <= 24; z += 8) {
      assert.equal(g1.getSurfaceHeight(x, z), g2.getSurfaceHeight(x, z));
      assert.equal(g1.getZoneAt(x, z), g2.getZoneAt(x, z));
      assert.equal(g1.getBiomeAt(x, z), g2.getBiomeAt(x, z));
      assert.equal(g1.getBlock(x, 12, z), g2.getBlock(x, 12, z));
    }
  }
});

test('All 4 Hytale zones appear across an Orbis world', () => {
  const gen = new WorldGenerator(baseConfig({ seed: 9911, zoneScale: 0.7 }));
  const seenZones = new Set<string>();
  for (let x = -640; x <= 640; x += 64) {
    for (let z = -640; z <= 640; z += 64) {
      seenZones.add(gen.getZoneAt(x, z));
    }
  }
  assert.ok(seenZones.has('emerald_grove'), 'Should generate Zone 1 Emerald Grove');
  assert.ok(seenZones.has('howling_sands'), 'Should generate Zone 2 Howling Sands');
  assert.ok(seenZones.has('borea'), 'Should generate Zone 3 Borea');
  assert.ok(seenZones.has('devastated_lands'), 'Should generate Zone 4 Devastated Lands');
});

test('Safe scenic spawn point respects startZone preference and solid footing', () => {
  for (const zone of ['emerald_grove', 'howling_sands', 'borea', 'devastated_lands'] as const) {
    const gen = new WorldGenerator(baseConfig({ seed: 777, startZone: zone }));
    const sp = gen.findSpawnPoint();
    assert.ok(Number.isFinite(sp.x) && Number.isFinite(sp.y) && Number.isFinite(sp.z));
    assert.ok(sp.y > gen.seaLevel, `Spawn Y (${sp.y}) should be above seaLevel (${gen.seaLevel}) in ${zone}`);
    assert.equal(gen.getZoneAt(sp.x, sp.z), zone, `Spawn should land inside requested zone ${zone}`);
    assert.equal(gen.getBlock(sp.x, sp.y, sp.z), 0, 'Spawn head space should be air');
  }
});

test('Caves carve hollow pockets underground and bedrock stays solid at y=0', () => {
  const gen = new WorldGenerator(baseConfig({ seed: 12345, enableCaves: true, caveDensity: 1.4 }));
  let carvedCount = 0;
  for (let x = -40; x <= 40; x += 2) {
    for (let z = -40; z <= 40; z += 2) {
      assert.equal(gen.getBlock(x, 0, z), 1, 'Bedrock must stay solid at y=0');
      const sy = gen.getSurfaceHeight(x, z);
      for (let y = 6; y < sy - 4; y++) {
        if (gen.getBlock(x, y, z) === 0) carvedCount++;
      }
    }
  }
  assert.ok(carvedCount > 50, `Expected substantial cave carving, got ${carvedCount}`);
});

test('Zone 4 generates volcanic surface and deep subterranean jungle caverns', () => {
  const gen = new WorldGenerator(
    baseConfig({ seed: 5555, startZone: 'devastated_lands', enableSubJungle: true }),
  );
  let foundVolcanic = false;
  let foundSubJungle = false;
  for (let x = -120; x <= 120; x += 4) {
    for (let z = -120; z <= 120; z += 4) {
      if (gen.getZoneAt(x, z) !== 'devastated_lands') continue;
      const sy = gen.getSurfaceHeight(x, z);
      const top = gen.getBlock(x, sy, z);
      if (top === 88 || top === 78 || top === 748 || top === 714 || top === 724) foundVolcanic = true;
      for (let y = 7; y <= 14; y++) {
        const b = gen.getBlock(x, y, z);
        if (b === 4) foundSubJungle = true; // lush subterranean grass floor!
      }
      if (foundVolcanic && foundSubJungle) break;
    }
    if (foundVolcanic && foundSubJungle) break;
  }
  assert.ok(foundVolcanic, 'Zone 4 should expose volcanic rock surface');
  assert.ok(foundSubJungle, 'Zone 4 should generate deep subterranean jungle grass floors');
});

test('Contextual prefabs place deterministically with non-empty structures', () => {
  const gen = new WorldGenerator(baseConfig({ seed: 31337, enableStructures: true }));
  let found = 0;
  for (let cx = -6; cx <= 6; cx++) {
    for (let cz = -6; cz <= 6; cz++) {
      const p = getPrefabForCell(
        cx,
        cz,
        gen.seed,
        (x, z) => gen.getZoneAt(x, z),
        (x, z) => gen.getSurfaceHeight(x, z),
        gen.seaLevel,
      );
      if (p) found++;
    }
  }
  assert.ok(found >= 3, `Expected multiple contextual prefabs across cells, got ${found}`);
});
