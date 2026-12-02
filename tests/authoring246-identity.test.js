import assert from 'node:assert/strict';
import test from 'node:test';
import {GAME_IDENTITY243} from '../authoring243-identity.js';
import {GAME_IDENTITY246, gameIdentityAccepts246} from '../authoring246-identity.js';

test('Card pack 246: the studio and Android accept their exact published catalog identities', () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY246;
  assert(gameIdentityAccepts246(GAME_IDENTITY246));
  assert(gameIdentityAccepts246(android));
  assert(gameIdentityAccepts246(GAME_IDENTITY243));
  assert.equal(Object.keys(android).length, 89);
  assert.equal(gameIdentityAccepts246({...android, catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts246({...android, catalog246_sha256: '0'.repeat(64)}), false);
  assert.equal(gameIdentityAccepts246({...android, catalog247_sha256: 'x'}), false);
});
