import {cardMetadata234} from './authoring234-catalog.js?v=20261129-magnet-warrior234';

const entries = {
  "3585": [
    "14c529b4e425421808b36c9e949eb235f6678a308e5b03cf69174aaefd38f74f",
    [
      "초전도전기 플라즈마 매그넘",
      "Conduction Warrior Plasma Magnum"
    ],
    null,
    3
  ],
  "3586": [
    "78bb8fbb5873de706d48e3091076d84e6b041ef4056d81307028a466383e4dc4",
    [
      "초전도전기 인페리온 매그넘",
      "Imperion Magnum the Superconductive Battlebot"
    ],
    null,
    3
  ]
};

export function cardMetadata235(sourceId, identityKey) {
  const entry = Object.hasOwn(entries, sourceId) ? entries[sourceId] : null;
  if (entry && entry[0] === identityKey)
    return {image: 'assets/native235/cards/' + sourceId + '.jpg', searchAliases: entry[1],
      ...(entry[2] != null ? {maximumSpeedLimit: entry[2]} : {}), ...(entry[3] < 3 ? {maximumNormalLimit: entry[3]} : {})};
  return cardMetadata234(sourceId, identityKey);
}
