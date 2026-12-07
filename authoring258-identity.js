import {GAME_IDENTITY257, gameIdentityAccepts257} from './authoring257-identity.js?v=20261204-barbarian-spirit257';

export const CONTENT_PROFILE258 = Object.freeze({schema: 1, card_set: 'archfiend-pharaoh258'});
export const GAME_IDENTITY258 = Object.freeze({...GAME_IDENTITY257,...{
  "catalog258_sha256": "83bbf7e9798cb7e581e2c1fd405a744f4a36986026b7a834338fc4129965a2ff",
  "native_manifest258_sha256": "e087334dcda096fa36d309fcfb8fe0494d44c8b9c55bb4c66bb76d698ca71124"
}});
// The Android route (poc_bootstrap258) omits the web-only pack 234 keys, as poc_bootstrap235, 243, 248 and 257 do.
const webOnly258 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY258 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY258).filter(([key]) => !webOnly258.has(key))
));

export function gameIdentityAccepts258(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog258_sha256') && !Object.hasOwn(identity, 'native_manifest258_sha256'))
    return gameIdentityAccepts257(identity);
  const expected = [...webOnly258].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY258 : ANDROID_IDENTITY258;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY258,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 258);
}
