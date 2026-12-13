import {officialCardText275} from './authoring275-official.js?v=counter-tribute-gear275-154903c05214';

const officialIds = {
  "8240199": 12292,
  "11443677": 16842,
  "17725109": 20605,
  "17947697": 20602,
  "22634473": 15579,
  "24382602": 12331,
  "36734924": 12251,
  "36935434": 6859,
  "37057012": 6856,
  "38517737": 12253,
  "45467446": 12290,
  "45644898": 12293,
  "53347303": 6082,
  "57043986": 13843,
  "61070601": 18848,
  "62089826": 16653,
  "64202399": 14953,
  "64268668": 6854,
  "67724434": 20802,
  "67768675": 21432,
  "72855441": 12291,
  "80326401": 20604,
  "90440725": 6858
};

export function officialCardText279(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText275(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
