import {GAME_IDENTITY235, gameIdentityAccepts235} from './authoring235-identity.js?v=20261129-starter-wire236';

export const CONTENT_PROFILE243 = Object.freeze({schema: 1, card_set: 'sky-agent243'});
export const GAME_IDENTITY243 = Object.freeze({...GAME_IDENTITY235,...{
  "catalog243_sha256": "1023490ecaa5851c8def5d55adfbb5ee3998500ed26bcbfcee81821ebe6e2ce1",
  "native_manifest243_sha256": "7a6dcc58a750c1dacb9ec7aae54c23d7d548549747e56995abb03a8397374b27"
}});
// The Android route (poc_bootstrap243) omits the web-only pack 234 keys, as poc_bootstrap235 does.
const webOnly243 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY243 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY243).filter(([key]) => !webOnly243.has(key))
));

export function gameIdentityAccepts243(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog243_sha256') && !Object.hasOwn(identity, 'native_manifest243_sha256'))
    return gameIdentityAccepts235(identity);
  const expected = [...webOnly243].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY243 : ANDROID_IDENTITY243;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY243,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 243);
}
