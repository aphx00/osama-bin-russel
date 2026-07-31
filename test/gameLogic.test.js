import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, stepGame } from '../src/gameLogic.js';

test('creates a default game state', () => {
  const state = createInitialState();

  assert.equal(state.score, 0);
  assert.equal(state.player.health, 100);
  assert.deepEqual(state.bullets, []);
  assert.deepEqual(state.enemies, []);
});

test('removes a hit enemy and increases score', () => {
  const state = createInitialState();
  state.started = true;
  state.bullets.push({ x: 50, y: 50, radius: 4, speed: 400, angle: 0, color: '#ffd166' });
  state.enemies.push({ x: 50, y: 50, radius: 14, health: 1, speed: 40 });

  stepGame(state, { left: false, right: false, up: false, down: false, shoot: false }, 0.016);

  assert.equal(state.score, 100);
  assert.deepEqual(state.enemies, []);
});

test('upgrades the weapon when the score threshold is reached', () => {
  const state = createInitialState();
  state.started = true;
  state.score = 500;

  stepGame(state, { left: false, right: false, up: false, down: false, shoot: false }, 0.016);

  assert.equal(state.player.weaponLevel, 1);
  assert.equal(state.player.weaponName, 'Spread Shot');
});

test('fires a spread pattern when the spread loadout is selected', () => {
  const state = createInitialState();
  state.started = true;
  state.player.weaponMode = 'spread';
  state.player.weaponName = 'Spread Shot';

  stepGame(state, { left: false, right: false, up: false, down: false, shoot: true }, 0.016);

  assert.equal(state.bullets.length, 3);
});

test('fires a single high-speed round for the sniper loadout', () => {
  const state = createInitialState();
  state.started = true;
  state.player.weaponMode = 'sniper';
  state.player.weaponName = 'Sniper Rifle';

  stepGame(state, { left: false, right: false, up: false, down: false, shoot: true }, 0.016);

  assert.equal(state.bullets.length, 1);
});

test('breaks an obstacle after it is hit by a bullet', () => {
  const state = createInitialState();
  state.started = true;
  state.bullets.push({ x: 100, y: 100, radius: 4, speed: 400, angle: 0, color: '#ffd166' });
  state.obstacles[0].health = 1;

  stepGame(state, { left: false, right: false, up: false, down: false, shoot: false }, 0.016);

  assert.equal(state.obstacles.length, 3);
});
