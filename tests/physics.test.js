'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/physics.js');

test('rectsOverlap: detects overlap', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 5, y: 5, w: 10, h: 10 };
  assert.equal(P.rectsOverlap(a, b), true);
});

test('rectsOverlap: edge-touching does not count as overlap', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 10, y: 0, w: 10, h: 10 };
  assert.equal(P.rectsOverlap(a, b), false);
});

test('rectsOverlap: fully separated', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  const b = { x: 100, y: 100, w: 10, h: 10 };
  assert.equal(P.rectsOverlap(a, b), false);
});

test('clamp: bounds a value', () => {
  assert.equal(P.clamp(5, 0, 10), 5);
  assert.equal(P.clamp(-3, 0, 10), 0);
  assert.equal(P.clamp(99, 0, 10), 10);
});

test('applyGravity: increases downward velocity but caps at maxFall', () => {
  const e = { vy: 0 };
  P.applyGravity(e, 0.8, 12);
  assert.equal(e.vy, 0.8);
  e.vy = 11.5;
  P.applyGravity(e, 0.8, 12);
  assert.equal(e.vy, 12); // capped
});

test('moveAndCollide: landing on a platform sets onGround and zeroes vy', () => {
  const platforms = [{ x: 0, y: 100, w: 200, h: 20 }];
  const e = { x: 10, y: 80, w: 16, h: 24, vx: 0, vy: 10 };
  P.moveAndCollide(e, platforms);
  assert.equal(e.onGround, true);
  assert.equal(e.vy, 0);
  assert.equal(e.y, 76); // platform.y - h = 100 - 24
});

test('moveAndCollide: horizontal wall stops rightward motion', () => {
  const platforms = [{ x: 50, y: 0, w: 20, h: 200 }];
  const e = { x: 30, y: 10, w: 16, h: 24, vx: 10, vy: 0 };
  P.moveAndCollide(e, platforms);
  assert.equal(e.x, 34); // wall.x - w = 50 - 16
  assert.equal(e.vx, 0);
});

test('moveAndCollide: hitting ceiling stops upward motion', () => {
  const platforms = [{ x: 0, y: 0, w: 200, h: 20 }];
  const e = { x: 10, y: 25, w: 16, h: 24, vx: 0, vy: -10 };
  P.moveAndCollide(e, platforms);
  assert.equal(e.y, 20); // platform.y + h
  assert.equal(e.vy, 0);
});

test('moveAndCollide: free fall through empty space, no ground', () => {
  const e = { x: 0, y: 0, w: 16, h: 24, vx: 0, vy: 5 };
  P.moveAndCollide(e, []);
  assert.equal(e.onGround, false);
  assert.equal(e.y, 5);
});

test('isStomp: true when player falls onto enemy top', () => {
  const player = { x: 10, y: 0, w: 16, h: 24, vy: 6 };
  const enemy = { x: 12, y: 24, w: 20, h: 24 };
  assert.equal(P.isStomp(player, enemy), true);
});

test('isStomp: false when player moving up into enemy', () => {
  const player = { x: 10, y: 30, w: 16, h: 24, vy: -6 };
  const enemy = { x: 12, y: 24, w: 20, h: 24 };
  assert.equal(P.isStomp(player, enemy), false);
});

test('isStomp: false when player hits enemy from the side', () => {
  const player = { x: 10, y: 24, w: 16, h: 24, vy: 1 };
  const enemy = { x: 12, y: 24, w: 20, h: 24 };
  // player feet (48) well below enemy mid (36) => side hit
  assert.equal(P.isStomp(player, enemy), false);
});

test('arrowHits: arrow within enemy box registers, outside does not', () => {
  const arrow = { x: 30, y: 30, w: 12, h: 4 };
  const hit = { x: 28, y: 20, w: 20, h: 24 };
  const miss = { x: 200, y: 200, w: 20, h: 24 };
  assert.equal(P.arrowHits(arrow, hit), true);
  assert.equal(P.arrowHits(arrow, miss), false);
});
