import {GAME_IDENTITY252, gameIdentityAccepts252} from './authoring252-identity.js?v=20261203-undead-joey252';

export const CONTENT_PROFILE253 = Object.freeze({schema: 1, card_set: 'spell-venom253'});
export const GAME_IDENTITY253 = Object.freeze({...GAME_IDENTITY252,...{
  "catalog253_sha256": "9f09bf1fb640fa52e00487bd7eda01cdee88a9a9da4ac81b2b9e3ec5543248ac",
  "native_manifest253_sha256": "295c1885d3bf06ee035d11b2deb2c701ee59812ec2b6b499ffaeed8d6e08a06a"
}});
// The Android route (poc_bootstrap253) omits the web-only pack 234 keys, as poc_bootstrap235, 243, 248 and 252 do.
const webOnly253 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY253 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY253).filter(([key]) => !webOnly253.has(key))
));

export function gameIdentityAccepts253(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog253_sha256') && !Object.hasOwn(identity, 'native_manifest253_sha256'))
    return gameIdentityAccepts252(identity);
  const expected = [...webOnly253].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY253 : ANDROID_IDENTITY253;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY253,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 253);
}
