import {GAME_IDENTITY226, gameIdentityAccepts226} from './authoring226-identity.js?v=20261128-lightray-ra226';

export const CONTENT_PROFILE234 = Object.freeze({schema: 1, card_set: 'magnet-warrior234'});
export const GAME_IDENTITY234 = Object.freeze({...GAME_IDENTITY226,...{
  "catalog234_sha256": "f9a4f1bbc0e9eb3fdb636ae107e9bdee1b1fff1dacd74175edd9dad68cd1f9ab",
  "native_manifest234_sha256": "e55cdc91eb04f8c7c910b6f213212a8a3cfafcced7fb2196b078017dfe7a3a0e"
}});

export function gameIdentityAccepts234(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog234_sha256') && !Object.hasOwn(identity, 'native_manifest234_sha256'))
    return gameIdentityAccepts226(identity);
  if (!Object.entries(GAME_IDENTITY234).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY234,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 234);
}
