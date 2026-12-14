import {GAME_IDENTITY279, gameIdentityAccepts279} from './authoring279-identity.js?v=blue-eyes-cyber-ogre279-3273e4409fdd';

export const CONTENT_PROFILE296 = Object.freeze({schema: 1, card_set: 'frogs-banished-fish296'});
export const GAME_IDENTITY296 = Object.freeze({...GAME_IDENTITY279,...{
  "catalog296_sha256": "9871d0f7132d197104dd2b7a5c5d1778b560cb402c6c2b9a0813fc5bad944f0f",
  "native_manifest296_sha256": "c80388d99748735ddbd4f986d286ad5c9e92bb962156a8bf003243d2060b8270"
}});
const webOnly296 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY296 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY296).filter(([key]) => !webOnly296.has(key))
));

export function gameIdentityAccepts296(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog296_sha256') && !Object.hasOwn(identity, 'native_manifest296_sha256'))
    return gameIdentityAccepts279(identity);
  const expected = [...webOnly296].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY296 : ANDROID_IDENTITY296;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY296,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 296);
}
