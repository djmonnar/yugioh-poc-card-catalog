import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY257} from '../authoring257-identity.js';
import {GAME_IDENTITY258, gameIdentityAccepts258} from '../authoring258-identity.js';

test('Card pack 258: the studio and Android accept their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY258;
  assert(gameIdentityAccepts258(GAME_IDENTITY258));
  assert(gameIdentityAccepts258(android));
  assert(gameIdentityAccepts258(GAME_IDENTITY257));
  assert.equal(Object.keys(android).length, 99);
  assert.equal(gameIdentityAccepts258({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts258({...android, catalog258_sha256: '0'.repeat(64)}), false);
  assert.equal(gameIdentityAccepts258({...android, catalog249_sha256: 'x'}), false);
});
