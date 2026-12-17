import {officialCardText296} from './authoring296-official.js?v=frogs-banished-fish296-c80388d99748';

const officialIds = {
  "4923662": 7350,
  "14943837": 8005,
  "17201951": 21901,
  "18271561": 6494,
  "18446701": 9856,
  "29143726": 11261,
  "37038993": 10788,
  "42711820": 21908,
  "43834302": 21905,
  "44508094": 7734,
  "45620686": 7731,
  "52639377": 10647,
  "55465441": 7988,
  "60800381": 7696,
  "65961683": 8259,
  "73580471": 7898,
  "83602069": 7895,
  "86137485": 8739,
  "90953320": 9554
};

export function officialCardText302(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText296(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
