import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildReadingScopeKey,
  isSameAuthIdentity,
  readSceneAnchor,
  writeSceneAnchor,
  computeAnchorFromBlocks,
  computeTargetScrollY,
} from '../../lib/novel-reader/reading-progress.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));

function makeMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
  };
}

test('same-user JWT token refresh preserves auth identity without bumping epoch', () => {
  assert.equal(
    isSameAuthIdentity(
      { ready: false, hasSession: false, userId: '', email: '' },
      { hasSession: true, userId: 'u-1', email: 'reader@example.com' },
    ),
    false,
  );
  assert.equal(
    isSameAuthIdentity(
      { ready: true, hasSession: true, userId: 'u-1', email: 'reader@example.com' },
      { hasSession: true, userId: 'u-1', email: 'reader@example.com' },
    ),
    true,
  );
  assert.equal(
    isSameAuthIdentity(
      { ready: true, hasSession: false, userId: '', email: '' },
      { hasSession: false, userId: '', email: '' },
    ),
    true,
  );
  assert.equal(
    isSameAuthIdentity(
      { ready: true, hasSession: true, userId: 'u-1', email: 'reader@example.com' },
      { hasSession: false, userId: '', email: '' },
    ),
    false,
  );
});

test('paragraph anchor capture and target scroll restoration round-trip across reloads and screen rotation', () => {
  const anchorY = 72;
  const blocksAtScroll = [
    { paraIdx: 43, top: -210, bottom: -38, height: 172 },
    { paraIdx: 44, top: -28, bottom: 172, height: 200 },
    { paraIdx: 45, top: 184, bottom: 340, height: 156 },
  ];
  const captured = computeAnchorFromBlocks({ scrollY: 3420, anchorY, blocks: blocksAtScroll });
  assert.equal(captured.p, 44);
  assert.equal(captured.r, 0.5);
  assert.equal(
    computeTargetScrollY({ scrollY: 0, anchorY, anchor: captured, blockRect: { top: 3392, height: 200 } }),
    3420,
  );
});

test('reading progress storage isolates guest, user, and invite scopes', () => {
  const storage = makeMemoryStorage();
  const userScope = buildReadingScopeKey({ userId: 'usr-123' });
  const inviteScope = buildReadingScopeKey({ inviteToken: 'invite-secret-token-abcdef123456', userId: 'usr-123' });
  writeSceneAnchor(storage, userScope, 'A3-C01-S04', { p: 28, r: 0.375, y: 1840, t: 100 });
  writeSceneAnchor(storage, inviteScope, 'A3-C01-S04', { p: 11, r: 0.2, y: 690, t: 200 });
  assert.deepEqual(readSceneAnchor(storage, userScope, 'A3-C01-S04'), { p: 28, r: 0.375, y: 1840, t: 100 });
  assert.deepEqual(readSceneAnchor(storage, inviteScope, 'A3-C01-S04'), { p: 11, r: 0.2, y: 690, t: 200 });
});

test('reader page preserves DOM on mobile visibilitychange/pageshow instead of wiping body or hard-reloading', () => {
  const readerSource = fs.readFileSync(path.join(root, 'pages/read/[slug].tsx'), 'utf8');
  assert.equal(/visibilityState\s*===\s*['"]hidden['"]\)\s*setBody\(null\)/.test(readerSource), false);
  assert.equal(/window\.location\.reload\(\)/.test(readerSource), false);
  assert.match(readerSource, /revalidateSilently/);
  assert.match(readerSource, /persistCurrentAnchorNow/);
});
