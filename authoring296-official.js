import {officialCardText279} from './authoring279-official.js?v=blue-eyes-cyber-ogre279-3273e4409fdd';

const officialIds = {
  "1357146": 8809,
  "9126351": 8469,
  "9910360": 6614,
  "10028593": 9699,
  "10132124": 9639,
  "10456559": 6425,
  "11954712": 9636,
  "21507589": 9847,
  "22842214": 9841,
  "23408872": 9504,
  "30276969": 7812,
  "32703716": 9672,
  "33057951": 9666,
  "46239604": 7788,
  "49522489": 6604,
  "51324455": 9685,
  "56840658": 6426,
  "74271714": 21343,
  "81278754": 7943,
  "84451804": 6424,
  "84569017": 9635,
  "84747429": 9638,
  "87313164": 9686,
  "94467314": 22332,
  "94626050": 9786
};

export function officialCardText296(code) {
  if (!Number.isSafeInteger(code) || !Object.hasOwn(officialIds,code)) return officialCardText279(code);
  return 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=' + officialIds[code] + '&ope=2&request_locale=ko';
}
