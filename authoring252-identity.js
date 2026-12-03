import {GAME_IDENTITY248, gameIdentityAccepts248} from './authoring248-identity.js?v=20261202-yokai-volcanic248';

export const CONTENT_PROFILE252 = Object.freeze({schema: 1, card_set: 'undead-joey252'});
export const GAME_IDENTITY252 = Object.freeze({...GAME_IDENTITY248,...{
  "catalog252_sha256": "2d35d1d6b5843be38c2b3a52cfe1ee2c54b33a24e056f6d53febab425e5a2df8",
  "native_manifest252_sha256": "1b4f802be3dd3cfc46e938945b9bfd85573de57ad32e13dba0557c9c6bad5679"
}});
// The Android route (poc_bootstrap252) omits the web-only pack 234 keys, as poc_bootstrap235, 243 and 248 do.
const webOnly252 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY252 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY252).filter(([key]) => !webOnly252.has(key))
));

export function gameIdentityAccepts252(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog252_sha256') && !Object.hasOwn(identity, 'native_manifest252_sha256'))
    return gameIdentityAccepts248(identity);
  const expected = [...webOnly252].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY252 : ANDROID_IDENTITY252;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY252,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 252);
}
