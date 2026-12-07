import {cardMetadata258} from './authoring258-catalog.js?v=20261207-archfiend-pharaoh258';

const entries = {
  "3817": [
    "336dddbff8599739bab6170368498fcfe9ab1a4a57f3e453b718c5d839c86c14",
    [
      "커스 네크로피어",
      "Curse Necrofear"
    ],
    null,
    3
  ],
  "3818": [
    "1e52862ce6c82c97603b36cc918bc4edc751a45ae6e4a01e42ffecb2725e22a2",
    [
      "악령을 조종하는 퍼핏마스터",
      "Puppet Master"
    ],
    null,
    3
  ],
  "3819": [
    "82dd2f740c6fd2c7635151177436443f34a69a78c2cd3abea6e6ad5ee0ab1b7d",
    [
      "원한의 사악령",
      "Dark Spirit of Malice"
    ],
    null,
    3
  ],
  "3820": [
    "33f25397f3fac4c84011ca2a2d2ce9e0ae74b391704af471c29f6f3dadefa07f",
    [
      "해피 퍼퓨머",
      "Harpie Perfumer"
    ],
    null,
    3
  ],
  "3821": [
    "158bd2554aa791b92eff1b47dc2cbd63b92ba747175b00c49b0cf93ad0bbbfff",
    [
      "해피 오라클",
      "Harpie Oracle"
    ],
    null,
    3
  ],
  "3822": [
    "46ca29aba8858d86373943cc59b0cc38cec8aeab382677dc571e28b417415504",
    [
      "말살의 사악령",
      "Dark Spirit of Banishment"
    ],
    null,
    3
  ],
  "3823": [
    "183720796be035ffdf8aa31c4b7ae580033955ca215f9d7c196b6f62fa9b3a7c",
    [
      "크리밴디트",
      "Kuribandit"
    ],
    null,
    3
  ],
  "3824": [
    "5742b07e7a060c91c765eb29244efeadc6cd82dd0c2abe2be4c2d22a57d65838",
    [
      "크리베",
      "Kuribeh"
    ],
    null,
    3
  ],
  "3825": [
    "501425e40300caa076dc1ac1c1d2c3c295bfa9c76928fa80546aae8540adea31",
    [
      "크리부",
      "Kuriboo"
    ],
    null,
    3
  ],
  "3826": [
    "0c43b97bd31c45c7ce6715ee394ada1b455e5bc03c5eb0f8f08d7f0eda21d652",
    [
      "크리비",
      "Kuribee"
    ],
    null,
    3
  ],
  "3827": [
    "f27162992f77a04868ce570045efbfc1baa0beb8364f5364e8b70932a2afb368",
    [
      "크리바",
      "Kuribah"
    ],
    null,
    3
  ],
  "3828": [
    "efa2074928f9aed680ddbe4ee56af70de24e84c813fc7884ba118c265221fc3a",
    [
      "크리바빌론",
      "Kuribabylon"
    ],
    null,
    3
  ],
  "3829": [
    "6c5019ef9ab22cfbf065880ce275758bccca97524b92a6836dd791a42e948fae",
    [
      "트윈클 파이브스타",
      "Five Star Twilight"
    ],
    null,
    0
  ],
  "3830": [
    "ed1f59bdc053494b7014766c7c8c8584b2219592eb6421db3a05dd8fa6f2735b",
    [
      "기뢰화",
      "Detonate"
    ],
    null,
    3
  ],
  "3831": [
    "ac38359b44e10d31347e2c4acd1dda0d0cc5bd0df33d487ef1ccac89a64c09d3",
    [
      "토큰 부활제",
      "Token Sundae"
    ],
    null,
    3
  ],
  "3832": [
    "30c4ac230e68821b80b8aaa8d25f81d29de3cc722619f3007d4ae62f03bd3dfe",
    [
      "크리본",
      "Kuribon"
    ],
    null,
    3
  ]
};

export function cardMetadata261(sourceId, identityKey) {
  const entry = Object.hasOwn(entries, sourceId) ? entries[sourceId] : null;
  if (entry && entry[0] === identityKey)
    return {image: 'assets/native261/cards/' + sourceId + '.jpg', searchAliases: entry[1],
      ...(entry[2] != null ? {maximumSpeedLimit: entry[2]} : {}), ...(entry[3] < 3 ? {maximumNormalLimit: entry[3]} : {})};
  return cardMetadata258(sourceId, identityKey);
}
