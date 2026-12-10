import {GAME_IDENTITY268, gameIdentityAccepts268} from './authoring268-identity.js?v=20261209-beast-support268';

export const CONTENT_PROFILE271 = Object.freeze({schema: 1, card_set: 'white-winged-beast271'});
export const GAME_IDENTITY271 = Object.freeze({...GAME_IDENTITY268,...{
  "catalog271_sha256": "1edcb24c841ee7c81e295b2731b528cc51de22d4fd903abcbe88e490483468e9",
  "native_manifest271_sha256": "8f6d90d9cbac94e24d28bec5cf603d5baef80d43ed1cbe4f659c0ace9402277a"
}});
const webOnly271 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY271 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY271).filter(([key]) => !webOnly271.has(key))
));

export function gameIdentityAccepts271(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog271_sha256') && !Object.hasOwn(identity, 'native_manifest271_sha256'))
    return gameIdentityAccepts268(identity);
  const expected = [...webOnly271].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY271 : ANDROID_IDENTITY271;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY271,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 271);
}
