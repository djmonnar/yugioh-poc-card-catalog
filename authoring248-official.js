import {officialCardText246} from './authoring246-official.js?v=20261202-ice-toy246';

const officialIds = {
  "5851097": 9153,
  "8955148": 13812,
  "23116808": 6920,
  "24096228": 5629,
  "27198001": 7363,
  "32120116": 7863,
  "39033131": 7357,
  "41386308": 11168,
  "45700805": 23145,
  "49238328": 14144,
  "52198054": 11597,
  "52512994": 7937,
  "60681372": 8886,
  "64806765": 16189,
  "65422840": 7358,
  "68722455": 7804,
  "69133798": 8878,
  "72060415": 15047,
  "72566043": 13811,
  "82616239": 21623,
  "84138874": 18921,
  "84211599": 15756,
  "88753985": 6198,
  "95990456": 7654,
  "98596596": 6864
};

export function officialCardText248(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText246(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
