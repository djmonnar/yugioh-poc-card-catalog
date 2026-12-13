import {GAME_IDENTITY275, gameIdentityAccepts275} from './authoring275-identity.js?v=counter-tribute-gear275-154903c05214';

export const CONTENT_PROFILE279 = Object.freeze({schema: 1, card_set: 'blue-eyes-cyber-ogre279'});
export const GAME_IDENTITY279 = Object.freeze({...GAME_IDENTITY275,...{
  "catalog279_sha256": "c6ec2b2ba10d3f31f6109041d5553979824cf1e1d513350bee111cf3f0114b83",
  "native_manifest279_sha256": "3273e4409fddb98d32c0ff3de46411e0cbdbf9b653ec2b1ef0c3bd95d3115708"
}});
const webOnly279 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY279 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY279).filter(([key]) => !webOnly279.has(key))
));

export function gameIdentityAccepts279(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog279_sha256') && !Object.hasOwn(identity, 'native_manifest279_sha256'))
    return gameIdentityAccepts275(identity);
  const expected = [...webOnly279].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY279 : ANDROID_IDENTITY279;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY279,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 279);
}
