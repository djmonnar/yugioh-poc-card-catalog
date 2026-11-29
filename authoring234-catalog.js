import {cardMetadata226} from './authoring226-catalog.js?v=20261128-lightray-ra226';

const entries = {
  "3568": [
    "924f29b457e78eb6becc3ade47201ab5dc13287f83f37beb29ec36ebfe8ff2af",
    [
      "마그넷 포스",
      "Magnet Force"
    ],
    null,
    3
  ],
  "3569": [
    "d8a63c4d469ed06589118a0420104fde2f8b96e7a938b08eb03c0958dadb1db6",
    [
      "마그넷 컨버전",
      "Magnet Conversion"
    ],
    null,
    3
  ],
  "3570": [
    "4b536f22c80178752f53f2aa1e12cc56fe2847967bd8014c7993305a67aea7ff",
    [
      "마그넷 필드",
      "Magnetic Field"
    ],
    null,
    3
  ],
  "3571": [
    "18cf09f9869edd2ca5056b6f6560bc6ff2ed747b98cc48ddb3b719dbeca02cb0",
    [
      "마그넷 본딩",
      "Magnet Bonding"
    ],
    null,
    3
  ],
  "3572": [
    "6c3716ec8bc389fd14b011ffb54ecffaea93101f2e84776f94e00eb710c282f9",
    [
      "마그넷 리버스",
      "Magnet Reverse"
    ],
    null,
    3
  ],
  "3573": [
    "7030c9a233a5668b3b6d5ea05949078b7754d5cf924c2974ea4f424af88b284b",
    [
      "마그넷 인덕션",
      "Magnet Induction"
    ],
    null,
    3
  ],
  "3574": [
    "199a1d2bda6021dbbcd45d57b154894d8cae19be9882d423e173756c28784f92",
    [
      "마그넷 서클 LV2",
      "Magnet Circle LV2"
    ],
    null,
    3
  ],
  "3575": [
    "a50d7124443602c970b1cfe1f8335b5a991eece11aae46bee764342ab2615f29",
    [
      "자석의 전사 마그넷 테루스리온",
      "Tellusion the Magna Warrior"
    ],
    null,
    3
  ],
  "3576": [
    "bd07b6de0ef98faea883c4e11f02b0709e411b77233fb80f6608342705977be8",
    [
      "전자석의 전사 마그넷 벨세리온",
      "Berserkion the Electromagna Warrior"
    ],
    null,
    3
  ],
  "3577": [
    "1515125b51a10a588a5600b89ec01e8bf46a4cd449a0972a5e19af32905a6709",
    [
      "마그넷 워리어 Ω＋",
      "Magnet Warrior Omega Plus"
    ],
    null,
    3
  ],
  "3578": [
    "e3ee98adeff44d78a781af86c6c0d0aab7a04e73f16f133575b1f8dcbffd59a6",
    [
      "마그넷 워리어 Σ－",
      "Magnet Warrior Sigma Minus"
    ],
    null,
    3
  ],
  "3579": [
    "4f6402e4504e8474a63658b50f6fa69fbdefc1cd2fc6922a6163f2e021f0c2fb",
    [
      "마그넷 워리어 Σ＋",
      "Magnet Warrior Sigma Plus"
    ],
    null,
    3
  ],
  "3580": [
    "36a2e1dea432d62afa094b3a2fe7251a0d7517663fc4de848931eb441a46028a",
    [
      "마그넷 워리어 ε",
      "Epsilon The Magnet Warrior"
    ],
    null,
    3
  ],
  "3581": [
    "5bc0a4b812c5d840ec3f4c5672c2b58c3ea096b91b3c59e45f40d6016ef02374",
    [
      "마그넷 워리어 δ",
      "Delta The Magnet Warrior"
    ],
    null,
    3
  ],
  "3582": [
    "9a9878d9196db23a1e3f0dab79f5db9a317e0f14f8a815346e055c34dcf1ddd8",
    [
      "엘렉트로 마그넷 워리어 γ",
      "Gamma The Electromagnet Warrior"
    ],
    null,
    3
  ],
  "3583": [
    "264200897f99ae611b83760bb30c73f676f70c4e96f916a32585c0450b607db7",
    [
      "엘렉트로 마그넷 워리어 β",
      "Beta The Electromagnet Warrior"
    ],
    null,
    3
  ],
  "3584": [
    "60bb8b77ff604b79fac84a4312edcb8e85034a3440feae0784bd6ad8be94129b",
    [
      "엘렉트로 마그넷 워리어 α",
      "Alpha The Electromagnet Warrior"
    ],
    null,
    3
  ]
};

export function cardMetadata234(sourceId, identityKey) {
  const entry = Object.hasOwn(entries, sourceId) ? entries[sourceId] : null;
  if (entry && entry[0] === identityKey)
    return {image: 'assets/native234/cards/' + sourceId + '.jpg', searchAliases: entry[1],
      ...(entry[2] != null ? {maximumSpeedLimit: entry[2]} : {}), ...(entry[3] < 3 ? {maximumNormalLimit: entry[3]} : {})};
  return cardMetadata226(sourceId, identityKey);
}
