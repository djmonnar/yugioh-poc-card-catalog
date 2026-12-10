import {GAME_IDENTITY271, gameIdentityAccepts271} from './authoring271-identity.js?v=white-winged-beast271-8f6d90d9cbac';

export const CONTENT_PROFILE272 = Object.freeze({schema: 1, card_set: 'buster-blader-traps272'});
export const GAME_IDENTITY272 = Object.freeze({...GAME_IDENTITY271,...{
  "catalog272_sha256": "145ce0abd3a540ec027a1952378a37c9de486022cc7fb71a01abd097744b3211",
  "native_manifest272_sha256": "e6fbfbdc5f089b5d2d19403f66c771d0a6ced5f73d45819505def4b0f619049b"
}});
const webOnly272 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY272 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY272).filter(([key]) => !webOnly272.has(key))
));

export function gameIdentityAccepts272(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog272_sha256') && !Object.hasOwn(identity, 'native_manifest272_sha256'))
    return gameIdentityAccepts271(identity);
  const expected = [...webOnly272].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY272 : ANDROID_IDENTITY272;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY272,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 272);
}
