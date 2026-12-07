import {GAME_IDENTITY258, gameIdentityAccepts258} from './authoring258-identity.js?v=20261207-archfiend-pharaoh258';

export const CONTENT_PROFILE261 = Object.freeze({schema: 1, card_set: 'necrofear-harpie-kuriboh261'});
export const GAME_IDENTITY261 = Object.freeze({...GAME_IDENTITY258,...{
  "catalog261_sha256": "376f76cdf2149bdd48f1ded7d145bac25bc78e27d45aa8771a1fbccddafcb4ba",
  "native_manifest261_sha256": "85101e21306ff2f0d63786fd2e3f552ae3ad22d02f02516c0f31d387d2421ae7"
}});
const webOnly261 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY261 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY261).filter(([key]) => !webOnly261.has(key))
));

export function gameIdentityAccepts261(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog261_sha256') && !Object.hasOwn(identity, 'native_manifest261_sha256'))
    return gameIdentityAccepts258(identity);
  const expected = [...webOnly261].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY261 : ANDROID_IDENTITY261;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY261,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 261);
}
