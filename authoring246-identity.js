import {GAME_IDENTITY243, gameIdentityAccepts243} from './authoring243-identity.js?v=20261201-sky-agent243';

export const CONTENT_PROFILE246 = Object.freeze({schema: 1, card_set: 'ice-toy246'});
export const GAME_IDENTITY246 = Object.freeze({...GAME_IDENTITY243,...{
  "catalog246_sha256": "a3ce4aad1b5f1997db10f5182a5bed11a4ca9d64ed9cd428aac7c1d880b198be",
  "native_manifest246_sha256": "f0f99afeb5c6cbf36f371a931c74b4695a98e27d698d31f87727eb143ae268d6"
}});
// The Android route (poc_bootstrap246) omits the web-only pack 234 keys, as poc_bootstrap235 and 243 do.
const webOnly246 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY246 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY246).filter(([key]) => !webOnly246.has(key))
));

export function gameIdentityAccepts246(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog246_sha256') && !Object.hasOwn(identity, 'native_manifest246_sha256'))
    return gameIdentityAccepts243(identity);
  const expected = [...webOnly246].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY246 : ANDROID_IDENTITY246;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY246,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 246);
}
