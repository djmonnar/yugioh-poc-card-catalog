import {officialCardText268} from './authoring268-official.js?v=20261209-beast-support268';

const officialIds = {
  "5614808": 13145,
  "6116731": 19830,
  "6205579": 12744,
  "8843569": 16410,
  "19885332": 14985,
  "21579049": 19749,
  "24384095": 10465,
  "24508238": 6980,
  "27189308": 10640,
  "32825095": 13143,
  "39049051": 17259,
  "43633088": 19828,
  "49930315": 13303,
  "50920465": 11036,
  "52596406": 19461,
  "53620899": 13400,
  "57964143": 19750,
  "62487836": 13551,
  "63731062": 13545,
  "69695704": 8371,
  "70843274": 19826,
  "78229193": 13144,
  "79627627": 19829,
  "81896370": 6704,
  "86174055": 9566,
  "89907227": 13461,
  "89907228": 13488,
  "91434208": 19513,
  "98684051": 19462
};

export function officialCardText271(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText268(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
