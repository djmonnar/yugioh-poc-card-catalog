import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY252} from '../authoring252-identity.js';
import {GAME_IDENTITY253, gameIdentityAccepts253} from '../authoring253-identity.js';

test('Card pack 253: the studio and Android accept their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY253;
  assert(gameIdentityAccepts253(GAME_IDENTITY253));
  assert(gameIdentityAccepts253(android));
  assert(gameIdentityAccepts253(GAME_IDENTITY252));
  assert.equal(Object.keys(android).length, 95);
  assert.equal(gameIdentityAccepts253({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts253({...android, catalog253_sha256: '0'.repeat(64)}), false);
  assert.equal(gameIdentityAccepts253({...android, catalog249_sha256: 'x'}), false);
});
