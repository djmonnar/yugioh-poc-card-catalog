import {officialCardText257} from './authoring257-official.js?v=20261204-barbarian-spirit257';

const officialIds = {
  "4081094": 6062,
  "6133894": 5996,
  "10389794": 9579,
  "13386503": 6033,
  "18378582": 5976,
  "19508728": 11771,
  "21070956": 5792,
  "22993208": 10348,
  "25343280": 6024,
  "31076103": 6063,
  "37478723": 15287,
  "45154513": 17126,
  "48469380": 22134,
  "48675364": 7110,
  "57135971": 13171,
  "59388357": 10349,
  "59834564": 10472,
  "61231400": 10400,
  "63679166": 22162,
  "65403020": 6073,
  "78243409": 5878,
  "78697395": 6061,
  "83903521": 7726,
  "87985506": 22175,
  "90764871": 22163,
  "98745000": 5519
};

export function officialCardText258(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText257(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
