import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY234} from '../authoring234-identity.js';
import {GAME_IDENTITY235, gameIdentityAccepts235} from '../authoring235-identity.js';

test('Magnet desktop authoring and Android use their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY235;
  assert(gameIdentityAccepts235(GAME_IDENTITY235));
  assert(gameIdentityAccepts235(android));
  assert(gameIdentityAccepts235(GAME_IDENTITY234));
  assert.equal(gameIdentityAccepts235({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts235({...android, native_manifest234_sha256}), false);
  assert.equal(gameIdentityAccepts235({...android, catalog235_sha256: '0'.repeat(64)}), false);
});
