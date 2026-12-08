import {officialCardText264} from './authoring264-official.js?v=20261208-reptilianne-reptile264';

const officialIds = {
  "4587638": 8586,
  "5779502": 15961,
  "8483333": 7064,
  "9637706": 6340,
  "11024707": 20502,
  "11830996": 8351,
  "28139785": 12440,
  "42502956": 11165,
  "42908201": 13403,
  "49144107": 9754,
  "50675040": 16267,
  "50781944": 8329,
  "56535497": 8380,
  "57346400": 6697,
  "59784896": 4920,
  "60534585": 8995,
  "60666820": 11244,
  "63595262": 8986,
  "65303664": 8597,
  "69112325": 8494,
  "73304257": 15502,
  "76539047": 6267,
  "77121851": 5881,
  "78082039": 8585,
  "83986578": 5016,
  "97922283": 8996
};

export function officialCardText268(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText264(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
