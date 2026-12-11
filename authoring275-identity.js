import {GAME_IDENTITY272, gameIdentityAccepts272} from './authoring272-identity.js?v=buster-blader-traps272-e6fbfbdc5f08';

export const CONTENT_PROFILE275 = Object.freeze({schema: 1, card_set: 'counter-tribute-gear275'});
export const GAME_IDENTITY275 = Object.freeze({...GAME_IDENTITY272,...{
  "catalog275_sha256": "47039fb80345bd0877d460917a871fcbc68780f66d39d7ed6a29875887bd9d6e",
  "native_manifest275_sha256": "154903c05214359d737924acfd278b9dbc267245c77c453b7cf30bb752ed3db9"
}});
const webOnly275 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY275 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY275).filter(([key]) => !webOnly275.has(key))
));

export function gameIdentityAccepts275(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog275_sha256') && !Object.hasOwn(identity, 'native_manifest275_sha256'))
    return gameIdentityAccepts272(identity);
  const expected = [...webOnly275].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY275 : ANDROID_IDENTITY275;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY275,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 275);
}
