import {cardMetadata296} from './authoring296-catalog.js?v=frogs-banished-fish296-c80388d99748';

const entries = {
  "4030": [
    "c1f6fd448a42609b3f42a34c03ce6ff5b23ebfb096e6f1651a5ade6dae4f86bc",
    [
      "가가가 실드",
      "Gagagashield"
    ],
    null,
    3
  ],
  "4031": [
    "73add1d7935fabed2cc6a340b0b182807fd60c5ec971ac3ad9ada9dea1218d62",
    [
      "기브 & 테이크",
      "Give and Take"
    ],
    null,
    3
  ],
  "4032": [
    "36afecbbc0f9c086982ee8c7c0c687b2882d6312e120e05dc10dcb2c3b0e0169",
    [
      "시끄러운 매미",
      "Noisy Gnat"
    ],
    null,
    3
  ],
  "4033": [
    "ef538dc81e4e6ddc51c16ff96dd5e082d7a9bf04ca03c79344135abbbafd6550",
    [
      "공투하는 랜드스타의 검사",
      "Comrade Swordsman of Landstar"
    ],
    null,
    3
  ],
  "4034": [
    "042b725b345dbccc0735ea8ff9a569745c176b165ef8f5ab1f88f4ffd6f6b883",
    [
      "스타더스트 드래곤",
      "Stardust Dragon"
    ],
    null,
    3
  ],
  "4035": [
    "e70ea5ea076e95568a15e80cd62ab05e3bc4a6a92078f5c2c521785808f3189e",
    [
      "TG 하이퍼 라이브러리언",
      "T.G. Hyper Librarian"
    ],
    null,
    3
  ],
  "4036": [
    "3a132ea085ba93708a33e1075430f0b46204d1d40cb8a931457ad586cac258d3",
    [
      "블랙 로즈 드래곤",
      "Black Rose Dragon",
      "블랙로즈 드래곤"
    ],
    null,
    3
  ],
  "4037": [
    "38df4644dec0497f4c70d7588e897bfe29d015a081d6d9bd748fff56565d2ab3",
    [
      "헬 트윈 컵",
      "Stygian Sergeants"
    ],
    null,
    3
  ],
  "4038": [
    "ca7951764d81fd3230f5e665ac3124b60944787f924b887d41738d72b08fac85",
    [
      "데브리 드래곤",
      "Debris Dragon"
    ],
    null,
    3
  ],
  "4039": [
    "26b9b2fa21711db190ae278272e81b98e0d936bb19c3b1f6c30c64c55a7d0049",
    [
      "싱크로 펠로우즈",
      "Synchro Fellowship"
    ],
    null,
    3
  ],
  "4040": [
    "35cdc5d293ab8603665dc9617fa867f5ec32137e418f52ad39ea1d74f87d0f46",
    [
      "풀스피드 워리어",
      "Full-Speed Warrior"
    ],
    null,
    3
  ],
  "4041": [
    "800cd91abe14446f1558386f4238689db4f62418c821c7c45900b556b2bdcdb5",
    [
      "정크 워리어",
      "Junk Warrior"
    ],
    null,
    3
  ],
  "4042": [
    "2ada13d7f455e41810685b76b502b13be4b0990cc22fcaa89752de2c3f34e54c",
    [
      "전생룡 삼사라",
      "Samsara, Dragon of Rebirth"
    ],
    null,
    3
  ],
  "4043": [
    "b9f802f25a515d6e8432eaa272045fe55247543bf1f79605e66ebcc57f668230",
    [
      "마계투사 발뭉",
      "Underworld Fighter Balmung"
    ],
    null,
    3
  ],
  "4044": [
    "bd8c98fabf029fefef4c44a21c7e29c65d11df73ecea8919e6ff518683de0a7e",
    [
      "스크랩 워리어",
      "Scrap Warrior"
    ],
    null,
    3
  ],
  "4045": [
    "3a8288146f9567e30e1f300f51aec332329aee4d00bbc8b24308472c6ecc223e",
    [
      "쥬락 벨히프트",
      "Jurrac Velphito"
    ],
    null,
    3
  ],
  "4046": [
    "0cd343f85dd4b2c3c778a4faea709cb51d7a901e6fbb1198cd82aa1949539f8a",
    [
      "염자룡 퓨라리스",
      "Puralis, the Purple Pyrotile"
    ],
    null,
    3
  ],
  "4047": [
    "1fac1c19db6b1582e51ac5715c3101342d67b195ec5d9644f42afc2c2fbefbac",
    [
      "카오스 버스트",
      "Chaos Burst"
    ],
    null,
    3
  ],
  "4048": [
    "dcf8d4968a0b0933dec5875ff29534100fcf1e4aff53fe30137e43b303aced1c",
    [
      "헬 블래스트",
      "Chthonian Blast"
    ],
    null,
    3
  ]
};

export function cardMetadata302(sourceId, identityKey) {
  const entry = Object.hasOwn(entries, sourceId) ? entries[sourceId] : null;
  if (entry && entry[0] === identityKey)
    return {image: 'assets/native302/cards/' + sourceId + '.jpg', searchAliases: entry[1],
      ...(entry[2] != null ? {maximumSpeedLimit: entry[2]} : {}), ...(entry[3] < 3 ? {maximumNormalLimit: entry[3]} : {})};
  return cardMetadata296(sourceId, identityKey);
}
