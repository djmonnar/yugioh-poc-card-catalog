import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY253} from '../authoring253-identity.js';
import {GAME_IDENTITY257, gameIdentityAccepts257} from '../authoring257-identity.js';

test('Card pack 257: the studio and Android accept their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY257;
  assert(gameIdentityAccepts257(GAME_IDENTITY257));
  assert(gameIdentityAccepts257(android));
  assert(gameIdentityAccepts257(GAME_IDENTITY253));
  assert.equal(Object.keys(android).length, 97);
  assert.equal(gameIdentityAccepts257({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts257({...android, catalog257_sha256: '0'.repeat(64)}), false);
  assert.equal(gameIdentityAccepts257({...android, catalog249_sha256: 'x'}), false);
});
