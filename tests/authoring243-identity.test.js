import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY235} from '../authoring235-identity.js';
import {GAME_IDENTITY243, gameIdentityAccepts243} from '../authoring243-identity.js';

test('Card pack 243: the studio and Android accept their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY243;
  assert(gameIdentityAccepts243(GAME_IDENTITY243));
  assert(gameIdentityAccepts243(android));
  assert(gameIdentityAccepts243(GAME_IDENTITY235));
  assert.equal(gameIdentityAccepts243({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts243({...android, catalog243_sha256: '0'.repeat(64)}), false);
  assert.equal(gameIdentityAccepts243({...android, catalog244_sha256: 'x'}), false);
});
