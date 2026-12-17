import {GAME_IDENTITY296, gameIdentityAccepts296} from './authoring296-identity.js?v=frogs-banished-fish296-c80388d99748';

export const CONTENT_PROFILE302 = Object.freeze({schema: 1, card_set: 'synchro-warrior302'});
export const GAME_IDENTITY302 = Object.freeze({...GAME_IDENTITY296,...{
  "catalog302_sha256": "2ce375cd0349b6ef32d1866e2ff36dc0849551894d3c4b4d7b2288699951ca0b",
  "native_manifest302_sha256": "a3613b5b414f047d00075fd0a20bda4f081fed2e443a430d60f397100ef4f709"
}});
const webOnly302 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY302 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY302).filter(([key]) => !webOnly302.has(key))
));

export function gameIdentityAccepts302(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog302_sha256') && !Object.hasOwn(identity, 'native_manifest302_sha256'))
    return gameIdentityAccepts296(identity);
  const expected = [...webOnly302].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY302 : ANDROID_IDENTITY302;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY302,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 302);
}
