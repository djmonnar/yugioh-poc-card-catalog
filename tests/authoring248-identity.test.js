import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY246} from '../authoring246-identity.js';
import {GAME_IDENTITY248, gameIdentityAccepts248} from '../authoring248-identity.js';

test('Card pack 248: the studio and Android accept their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY248;
  assert(gameIdentityAccepts248(GAME_IDENTITY248));
  assert(gameIdentityAccepts248(android));
  assert(gameIdentityAccepts248(GAME_IDENTITY246));
  assert.equal(Object.keys(android).length, 91);
  assert.equal(gameIdentityAccepts248({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts248({...android, catalog248_sha256: '0'.repeat(64)}), false);
  assert.equal(gameIdentityAccepts248({...android, catalog249_sha256: 'x'}), false);
});
