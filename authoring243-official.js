import {officialCardText235} from './authoring235-official.js?v=20261129-magnet-fusions235';

const officialIds = {
  "1804528": 5444,
  "11458071": 7112,
  "15792576": 15986,
  "22512237": 6416,
  "26684111": 16652,
  "28573958": 9289,
  "37706769": 16649,
  "38529357": 16646,
  "38730226": 5952,
  "44595286": 5988,
  "48453776": 7113,
  "49905576": 7047,
  "53666449": 13351,
  "55794644": 9287,
  "59023523": 6414,
  "59616123": 8223,
  "59907935": 6417,
  "64927055": 16647,
  "74841885": 7114,
  "81020646": 9970,
  "84636823": 5594,
  "90312154": 16648,
  "91123920": 5954,
  "91188343": 9288,
  "91345518": 5951,
  "91434602": 16645,
  "96474800": 10298,
  "97750534": 11245,
  "99054885": 16826
};

export function officialCardText243(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText235(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
