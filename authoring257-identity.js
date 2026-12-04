import {GAME_IDENTITY253, gameIdentityAccepts253} from './authoring253-identity.js?v=20261204-spell-venom253';

export const CONTENT_PROFILE257 = Object.freeze({schema: 1, card_set: 'barbarian-spirit257'});
export const GAME_IDENTITY257 = Object.freeze({...GAME_IDENTITY253,...{
  "catalog257_sha256": "3f0767218e8df24a909c3f203c6e41717c6e9a4ce2271b895bede8f1d058a3db",
  "native_manifest257_sha256": "155874df7cf5669890f2e38cc2ce704f893ccf663eb79c62ab1e6f5c3df2940d"
}});
// The Android route (poc_bootstrap257) omits the web-only pack 234 keys, as poc_bootstrap235, 243, 248 and 253 do.
const webOnly257 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY257 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY257).filter(([key]) => !webOnly257.has(key))
));

export function gameIdentityAccepts257(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog257_sha256') && !Object.hasOwn(identity, 'native_manifest257_sha256'))
    return gameIdentityAccepts253(identity);
  const expected = [...webOnly257].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY257 : ANDROID_IDENTITY257;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY257,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 257);
}
