import {cardMetadata253} from './authoring253-catalog.js?v=20261204-spell-venom253';

const entries = {
  "3769": [
    "1876044b042ffcc155dba797a799d909b521a26d072067c2b753eee9af5f051d",
    [
      "패밀리어 나이트",
      "Familiar Knight"
    ],
    null,
    3
  ],
  "3770": [
    "80b401c727e00b5b1f15229b60e623fb747fd08da6c6ee9439358154f64253fc",
    [
      "레어메탈화 마법반사장갑",
      "Rare Metalmorph"
    ],
    null,
    3
  ],
  "3771": [
    "a37eabd63a6b5f235da0ac1b8bc7511b52c40421680b7ef841967969641492a7",
    [
      "야만족의 광연 LV5",
      "Feast of the Wild LV5"
    ],
    null,
    3
  ],
  "3772": [
    "470e5cfefaf967e5dc3105b07e1ffeaf9a412e46767dfa248919c71c5686f440",
    [
      "바바리안 하울링",
      "Battleguard Howling"
    ],
    null,
    3
  ],
  "3773": [
    "56b7a59825f2a5c912d415bc24cf5cd73b50e03816781c588658c9f2ba840cac",
    [
      "바바리안 레이지",
      "Battleguard Rage"
    ],
    null,
    3
  ],
  "3774": [
    "3bd257a8025213a184d28cc63f8a125590a80cb5aae1134be6b5ae4317e27c1f",
    [
      "바바리안 에코즈",
      "Battleguard Echoes"
    ],
    null,
    3
  ],
  "3775": [
    "5d8c0bfdb5debca7259781f0ea2c417655bdd7e2e6cccfd1747992a6c08938bc",
    [
      "바바리안 킹",
      "Battleguard King"
    ],
    null,
    3
  ],
  "3776": [
    "f6a3cf6b77e6f45c750a5b43e8954565a8264981b8f0265b37974ecbd7dae8a4",
    [
      "바바리안 2호",
      "Swamp Battleguard"
    ],
    null,
    3
  ],
  "3777": [
    "30faf5670d32012273b31e10912f43d93576794b69d2ab24797e3a8a9f372be8",
    [
      "바바리안 1호",
      "Lava Battleguard"
    ],
    null,
    3
  ],
  "3778": [
    "300e9659380c2851e76d9fb54283b574bc1e7d7e055dba04fd202347a24501bb",
    [
      "바바리안 0호",
      "Battleguard Cadet"
    ],
    null,
    3
  ],
  "3779": [
    "9186b800834fa52711552d21aa9a3071e3b8fe66f3dd6a5911d558716a7d7dbc",
    [
      "카이트로이드",
      "Kiteroid"
    ],
    2,
    3
  ],
  "3780": [
    "3e369a0f619ea1709674e51b49aa70d2b880a1cdebe89382e5327f4351566ace",
    [
      "반전 세계",
      "Inverse Universe"
    ],
    null,
    3
  ],
  "3781": [
    "77d7153576c229f2f628110b51a2ba6549d24dc0ea75ef7a8394ffd297d78e97",
    [
      "진입금지! No Entry!!",
      "No Entry!!"
    ],
    null,
    3
  ],
  "3782": [
    "bb1d0ab5a89e7b183f784856fd6ff48c513a016976426904b85276dbb8cd147a",
    [
      "슈퍼 차지",
      "Supercharge"
    ],
    null,
    3
  ],
  "3783": [
    "ae6fa3f6bcd096b76d1bc9c2c9cd589681cf856fc60f207bb499df77298ba938",
    [
      "전선부활의 제물",
      "Symbols of Duty"
    ],
    null,
    3
  ],
  "3784": [
    "843ae6396d5f5bc893f047644579ba531b1e198ad5d4595bd4b4fe546a74b054",
    [
      "화이트 샐비지",
      "Whitefish Salvage"
    ],
    null,
    3
  ],
  "3785": [
    "d804a23626501e5381405816617c7566244f694369828d888ae16a8e30d247bf",
    [
      "광령술－「성」",
      "Spiritual Light Art - Hijiri"
    ],
    null,
    3
  ],
  "3786": [
    "3ac0e2d252823dbaae57f4d7e3f1adb4fea08fd0ba46fad0946e89d11df2da43",
    [
      "암령술－\"욕망\"",
      "Dark Spirit Art - Greed"
    ],
    null,
    3
  ],
  "3787": [
    "1518074e1d68f471de2af9c6bdb10e4e3fdfc1d7fa3fe4117f36dfc060938f21",
    [
      "풍령술－「아」",
      "Spiritual Wind Art - Miyabi"
    ],
    null,
    3
  ],
  "3788": [
    "d3ad75c69c3dabeaa879e769bdb9eb5ad6e8c86a1b52a47a71e9176a02780fe0",
    [
      "지령술－「철」",
      "Spiritual Earth Art - Kurogane"
    ],
    null,
    3
  ],
  "3789": [
    "93c1e8cc4fdd86ba324c4a6ae5b2929d553a65292911169a55f88d93d547dbbd",
    [
      "수령술－「규」",
      "Spiritual Water Art - Aoi"
    ],
    null,
    3
  ],
  "3790": [
    "6caee90b2897a1f6c08db69f29a2830706804603475f3e2d7ae288452fe722fc",
    [
      "초고심해왕 실러캔스",
      "Superancient Deepsea King Coelacanth"
    ],
    null,
    3
  ]
};

export function cardMetadata257(sourceId, identityKey) {
  const entry = Object.hasOwn(entries, sourceId) ? entries[sourceId] : null;
  if (entry && entry[0] === identityKey)
    return {image: 'assets/native257/cards/' + sourceId + '.jpg', searchAliases: entry[1],
      ...(entry[2] != null ? {maximumSpeedLimit: entry[2]} : {}), ...(entry[3] < 3 ? {maximumNormalLimit: entry[3]} : {})};
  return cardMetadata253(sourceId, identityKey);
}
