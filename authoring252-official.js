import {officialCardText248} from './authoring248-official.js?v=20261202-yokai-volcanic248';

const officialIds = {
  "2606417": 23393,
  "3129527": 23376,
  "4881365": 23324,
  "10960419": 11888,
  "11827244": 13691,
  "16734927": 22351,
  "17242022": 23358,
  "18078153": 22345,
  "19747827": 11891,
  "26273196": 15462,
  "40235813": 23374,
  "40275470": 23325,
  "46232525": 11892,
  "46354113": 11889,
  "52823314": 10014,
  "54077752": 22346,
  "65118318": 23392,
  "75527221": 22353,
  "76630812": 23375,
  "76660178": 23326,
  "77482666": 23323,
  "80461466": 22347,
  "80749819": 22350,
  "81684048": 22344,
  "83743222": 11890,
  "89732524": 10817,
  "90788081": 15461
};

export function officialCardText252(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText248(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
