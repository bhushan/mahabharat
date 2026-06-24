'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/mechanics.js');

test('tickTimer: counts down and clamps at zero', () => {
  assert.ok(Math.abs(M.tickTimer(0.1, 0.016) - 0.084) < 1e-9);
  assert.equal(M.tickTimer(0.01, 0.05), 0);
  assert.equal(M.tickTimer(0, 0.016), 0);
});

test('canJump: needs both coyote AND buffer windows open', () => {
  assert.equal(M.canJump(0.05, 0.1), true);
  assert.equal(M.canJump(0, 0.1), false);   // no coyote (left ground too long ago)
  assert.equal(M.canJump(0.1, 0), false);   // no buffered press
});

test('jumpCut: shortens a rising jump only when released this frame', () => {
  assert.equal(M.jumpCut(-10, true, 0.45), -4.5); // released while rising -> cut
  assert.equal(M.jumpCut(-10, false, 0.45), -10); // still held -> full height
  assert.equal(M.jumpCut(5, true, 0.45), 5);      // already falling -> unchanged
});

test('lookAhead: biases the camera toward facing direction', () => {
  assert.equal(M.lookAhead(1, 90), 90);
  assert.equal(M.lookAhead(-1, 90), -90);
});

test('decay: eases a value toward zero by rate, never overshooting', () => {
  assert.ok(Math.abs(M.decay(10, 0.1) - 9) < 1e-9);
  assert.equal(M.decay(0.0001, 0.5), 0); // snaps to 0 under epsilon
});
