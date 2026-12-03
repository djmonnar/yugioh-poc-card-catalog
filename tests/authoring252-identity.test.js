import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY248} from '../authoring248-identity.js';
import {GAME_IDENTITY252, gameIdentityAccepts252} from '../authoring252-identity.js';

test('Card pack 252: the studio and Android accept their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY252;
  assert(gameIdentityAccepts252(GAME_IDENTITY252));
  assert(gameIdentityAccepts252(android));
  assert(gameIdentityAccepts252(GAME_IDENTITY248));
  assert.equal(Object.keys(android).length, 93);
  assert.equal(gameIdentityAccepts252({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts252({...android, catalog252_sha256: '0'.repeat(64)}), false);
  assert.equal(gameIdentityAccepts252({...android, catalog249_sha256: 'x'}), false);
});
