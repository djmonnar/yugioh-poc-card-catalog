import {GAME_IDENTITY261, gameIdentityAccepts261} from './authoring261-identity.js?v=20261207-necrofear-harpie-kuriboh261';

export const CONTENT_PROFILE264 = Object.freeze({schema: 1, card_set: 'reptilianne-reptile264'});
export const GAME_IDENTITY264 = Object.freeze({...GAME_IDENTITY261,...{
  "catalog264_sha256": "6b07938b6666b64c1c726b4b11b43677c0d58e88e713f5fbac1f11c2cab55c37",
  "native_manifest264_sha256": "7496be5e20993ccc6effc4bda0657a36e91cb4b5952c50d904909d6fc714d5cb"
}});
const webOnly264 = new Set(['catalog234_sha256', 'native_manifest234_sha256']);
const ANDROID_IDENTITY264 = Object.freeze(Object.fromEntries(
  Object.entries(GAME_IDENTITY264).filter(([key]) => !webOnly264.has(key))
));

export function gameIdentityAccepts264(identity) {
  if (identity === null || typeof identity !== 'object' || Array.isArray(identity)) return false;
  if (!Object.hasOwn(identity, 'catalog264_sha256') && !Object.hasOwn(identity, 'native_manifest264_sha256'))
    return gameIdentityAccepts261(identity);
  const expected = [...webOnly264].some(key => Object.hasOwn(identity, key)) ? GAME_IDENTITY264 : ANDROID_IDENTITY264;
  if (!Object.entries(expected).every(([key,value]) => identity[key] === value)) return false;
  return Object.keys(identity).filter(key => !Object.hasOwn(GAME_IDENTITY264,key)).every(key =>
    /^(catalog|native_manifest)\d{3}_sha256$/.test(key) &&
    typeof identity[key] === 'string' && /^[a-f0-9]{64}$/.test(identity[key]) && Number(key.match(/\d{3}/)[0]) > 264);
}
