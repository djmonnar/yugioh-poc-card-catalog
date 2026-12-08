import {GAME_IDENTITY264, gameIdentityAccepts264} from './authoring264-identity.js?v=20261208-reptilianne-reptile264';

export const CONTENT_PROFILE268 = Object.freeze({schema: 1, card_set: 'beast-support268'});
export const GAME_IDENTITY268 = Object.freeze({...GAME_IDENTITY264,...{
  "catalog268_sha256": "0c1dd9ecefbf7cfd5cc3757a47c3ec0bb5752646ba5f30e7a12df4563dc2ce78",
  "native_manifest268_sha256": "3b4456ea5715dd360bbc23f9f704b57f1634b93cc58e8ecfec56ffac76e7d990"
}});
const webOnly268 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY268 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY268).filter(([key]) => !webOnly268.has(key))
));

export function gameIdentityAccepts268(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog268_sha256') && !Object.hasOwn(identity, 'native_manifest268_sha256'))
    return gameIdentityAccepts264(identity);
  const expected = [...webOnly268].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY268 : ANDROID_IDENTITY268;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY268,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 268);
}
