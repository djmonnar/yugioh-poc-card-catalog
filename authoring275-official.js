import {officialCardText272} from './authoring272-official.js?v=buster-blader-traps272-e6fbfbdc5f08';

const officialIds = {
  "313513": 7622,
  "16261341": 13350,
  "17589298": 7152,
  "19041767": 7332,
  "20951752": 6696,
  "21840375": 5680,
  "22624373": 7592,
  "23265594": 6181,
  "24857466": 6410,
  "32271987": 8433,
  "32296881": 6690,
  "36045450": 6169,
  "36733451": 7517,
  "37534148": 7634,
  "39711336": 5428,
  "39890958": 12585,
  "40830387": 6844,
  "42309337": 7236,
  "42444868": 13354,
  "47060347": 7053,
  "47829960": 5828,
  "55696885": 7150,
  "55818463": 7147,
  "57902462": 6374,
  "59811955": 6935,
  "62271284": 6912,
  "66742250": 6067,
  "67468948": 6694,
  "68007326": 5899,
  "72237166": 7518,
  "77527210": 5251,
  "82099401": 7208,
  "82213171": 7148,
  "85399281": 7048,
  "88989706": 5417,
  "89055154": 13352
};

export function officialCardText275(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText272(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
