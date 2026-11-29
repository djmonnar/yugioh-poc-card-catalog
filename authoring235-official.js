import {officialCardText234} from './authoring234-official.js?v=20261129-magnet-warrior234';

const officialIds = {
  "4628897": 12581,
  "4740489": 12578,
  "12262393": 12735,
  "15502037": 12575,
  "17841166": 12569,
  "24431911": 22110,
  "42023223": 12573,
  "42901635": 12576,
  "47247792": 22137,
  "51826619": 22111,
  "52566270": 16825,
  "54734082": 16485,
  "65514302": 22156,
  "77133792": 12580,
  "79418928": 12574,
  "80352158": 12568,
  "86289475": 22301,
  "87814728": 22112,
  "94940436": 6572
};

export function officialCardText235(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText234(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
