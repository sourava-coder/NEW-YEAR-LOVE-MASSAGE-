import assert from 'node:assert/strict';
import {
  evaluateHeartDrawing,
  sampleHeartPoints,
} from '../src/services/heartRecognition.js';
import {
  createSessionToken,
  generateResponseId,
  RESPONSE_ID_PATTERN,
  safeComparePassword,
  sanitizeMessageInput,
  verifySessionToken,
} from '../api/_lib/security.js';
import { surpriseConfig } from '../src/config/surpriseConfig.js';

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('\nRunning The Golden Journey logic & security tests...\n');

// 1. Heart recognition tests
const target = sampleHeartPoints(340, 320, 128);

test('heart recognition accepts a closely traced heart', () => {
  const jittered = target.map((p, i) => ({
    x: p.x + Math.sin(i * 0.5) * 6,
    y: p.y + Math.cos(i * 0.4) * 6,
  }));
  const res = evaluateHeartDrawing(jittered, target, 340, 320);
  assert.equal(res.matched, true, `Expected match, got ${JSON.stringify(res)}`);
  assert.ok(res.score >= 85);
});

test('heart recognition rejects a tiny dot or short stroke', () => {
  const tiny = target.slice(0, 6);
  const res = evaluateHeartDrawing(tiny, target, 340, 320);
  assert.equal(res.matched, false);
  assert.equal(res.reason, 'too_short');
});

test('heart recognition rejects an incomplete half heart', () => {
  const half = target.slice(0, 52);
  const res = evaluateHeartDrawing(half, target, 340, 320);
  assert.equal(res.matched, false);
  assert.ok(['too_small', 'incomplete'].includes(res.reason));
});

test('heart recognition rejects a wide but incomplete arc', () => {
  // Spans both axes (right lobe down past bottom point) without closing the heart
  const sparse = target.slice(22, 82);
  const res = evaluateHeartDrawing(sparse, target, 340, 320);
  assert.equal(res.matched, false);
  assert.equal(res.reason, 'incomplete');
});

test('heart recognition rejects a straight horizontal line', () => {
  const line = Array.from({ length: 60 }, (_, i) => ({ x: 40 + i * 4.5, y: 160 }));
  const res = evaluateHeartDrawing(line, target, 340, 320);
  assert.equal(res.matched, false);
});

test('heart recognition rejects a random wide scribble covering the whole canvas', () => {
  const scribble = [];
  for (let y = 10; y < 310; y += 20) {
    for (let x = 10; x < 330; x += 20) {
      scribble.push({ x, y });
    }
  }
  const res = evaluateHeartDrawing(scribble, target, 340, 320);
  assert.equal(res.matched, false, `Expected scribble rejection, got ${JSON.stringify(res)}`);
});

// 2. Security tests
test('safeComparePassword matches exact secret and rejects mismatch', () => {
  assert.equal(safeComparePassword('Priti2027!', 'Priti2027!'), true);
  assert.equal(safeComparePassword('wrong', 'Priti2027!'), false);
  assert.equal(safeComparePassword('', 'Priti2027!'), false);
});

test('HMAC session tokens verify validly and reject tampering', () => {
  process.env.SURPRISE_SESSION_SECRET = 'test-secret-0123456789abcdef0123456789';
  const token = createSessionToken();
  assert.ok(token && token.includes('.'));
  assert.equal(verifySessionToken(token), true);
  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifySessionToken(tampered), false);
  assert.equal(verifySessionToken('invalid'), false);
});

test('generateResponseId produces unpredictable URL-safe tokens matching DB constraint', () => {
  const ids = new Set();
  for (let i = 0; i < 20; i++) {
    const id = generateResponseId();
    assert.match(id, RESPONSE_ID_PATTERN);
    ids.add(id);
  }
  assert.equal(ids.size, 20);
});

test('sanitizeMessageInput trims valid text and rejects empty or oversized messages', () => {
  const ok = sanitizeMessageInput({ message: '  Happy New Year Sourav!  ', senderName: 'Priti' });
  assert.equal(ok.ok, true);
  assert.equal(ok.message, 'Happy New Year Sourav!');
  assert.equal(ok.senderName, 'Priti');

  const empty = sanitizeMessageInput({ message: '   ' });
  assert.equal(empty.ok, false);

  const tooLong = sanitizeMessageInput({ message: 'a'.repeat(2001) });
  assert.equal(tooLong.ok, false);

  const ctrl = sanitizeMessageInput({ message: 'Hello\u0000\u0007\nMy Love' });
  assert.equal(ctrl.ok, true);
  assert.equal(ctrl.message, 'Hello\nMy Love');
});

// 3. Config integrity
test('surpriseConfig has no leaked password and contains 6 memories & 6 rockets', () => {
  const serialized = JSON.stringify(surpriseConfig).toLowerCase();
  assert.equal('secretpassword' in surpriseConfig.password, false);
  assert.equal(serialized.includes('supabase_service_role_key'), false);
  assert.equal(surpriseConfig.memories.items.length, 6);
  assert.equal(surpriseConfig.rockets.items.length, 6);
});

console.log(`\nAll ${passed} tests passed.\n`);
