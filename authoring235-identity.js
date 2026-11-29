import {GAME_IDENTITY234, gameIdentityAccepts234} from './authoring234-identity.js?v=20261129-magnet-warrior234';

export const CONTENT_PROFILE235 = Object.freeze({schema: 1, card_set: 'magnet-warrior235'});
export const GAME_IDENTITY235 = Object.freeze({...GAME_IDENTITY234,...{
  "catalog235_sha256": "8409b8f25686e3a1f6f1b1fdd28b77d33cf4044386bba78f91a2776afd14f6e1",
  "native_manifest235_sha256": "0f11840de78e0f01067b81c77c62f17a94a17f27dc31a09e6f7c5b5ea43a2b01"
}});
const webOnly235 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY235 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY235).filter(([key]) => !webOnly235.has(key))
));

export function gameIdentityAccepts235(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog235_sha256') && !Object.hasOwn(identity, 'native_manifest235_sha256'))
    return gameIdentityAccepts234(identity);
  const expected = [...webOnly235].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY235 : ANDROID_IDENTITY235;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY235,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 235);
}
