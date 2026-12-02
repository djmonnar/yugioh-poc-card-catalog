import {GAME_IDENTITY246, gameIdentityAccepts246} from './authoring246-identity.js?v=20261202-ice-toy246';

export const CONTENT_PROFILE248 = Object.freeze({schema: 1, card_set: 'yokai-volcanic248'});
export const GAME_IDENTITY248 = Object.freeze({...GAME_IDENTITY246,...{
  "catalog248_sha256": "06be874d05856de4634cd27d9a429e0e6de517f530579f52d8f5b74efaddeb4f",
  "native_manifest248_sha256": "f1104c0a3e129430473ee621f18b164edcf4aea93afb5c7a9c492923957bf02a"
}});
// The Android route (poc_bootstrap248) omits the web-only pack 234 keys, as poc_bootstrap235, 243 and 246 do.
const webOnly248 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY248 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY248).filter(([key]) => !webOnly248.has(key))
));

export function gameIdentityAccepts248(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog248_sha256') && !Object.hasOwn(identity, 'native_manifest248_sha256'))
    return gameIdentityAccepts246(identity);
  const expected = [...webOnly248].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY248 : ANDROID_IDENTITY248;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY248,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 248);
}
