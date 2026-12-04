import {officialCardText253} from './authoring253-official.js?v=20261204-spell-venom253';

const officialIds = {
  "5037726": 10100,
  "5577149": 17137,
  "6540606": 6440,
  "12503902": 6219,
  "20394040": 4560,
  "38167722": 7469,
  "39389320": 11226,
  "40453765": 4018,
  "42233477": 11277,
  "55416843": 11265,
  "60306104": 6746,
  "63509474": 13548,
  "70156997": 6439,
  "74213995": 20058,
  "78621186": 11278,
  "78794994": 7223,
  "79161790": 8691,
  "79333300": 6442,
  "88307361": 7434,
  "89731911": 6083,
  "97705809": 6747
};

export function officialCardText257(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText253(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
