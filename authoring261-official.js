import {officialCardText258} from './authoring258-official.js?v=20261207-archfiend-pharaoh258';

const officialIds = {
  "6309986": 16402,
  "7021574": 16399,
  "14509651": 14581,
  "16404809": 11150,
  "34419588": 16400,
  "39392286": 14165,
  "41442341": 5482,
  "44632120": 16397,
  "47432275": 8292,
  "51993760": 14582,
  "52971673": 9348,
  "66386380": 14166,
  "70914287": 16401,
  "71036835": 16398,
  "87988305": 14583,
  "89086566": 7554
};

export function officialCardText261(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText258(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
