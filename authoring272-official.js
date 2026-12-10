import {officialCardText271} from './authoring271-official.js?v=white-winged-beast271-8f6d90d9cbac';

const officialIds = {
  "27551": 7636,
  "2602411": 12129,
  "3428069": 12126,
  "6390406": 5673,
  "15155568": 12180,
  "29228529": 5354,
  "32104431": 12474,
  "38296564": 9549,
  "38601126": 12130,
  "41940225": 12167,
  "46363422": 5648,
  "47475363": 12347,
  "49823708": 12127,
  "50213848": 13620,
  "61190918": 12146,
  "71587526": 6619,
  "76218313": 12128,
  "78348934": 12168,
  "86240887": 12153,
  "96704974": 13103,
  "98494543": 5688
};

export function officialCardText272(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText271(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
