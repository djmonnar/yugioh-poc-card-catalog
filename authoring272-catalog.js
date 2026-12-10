import {cardMetadata271} from './authoring271-catalog.js?v=white-winged-beast271-8f6d90d9cbac';

const entries = {
  "3925": [
    "9667fe854d903d016cfd369dd27e3a837521939a7f6cf68493efbb7dbd3d671e",
    [
      "안전지대",
      "Safe Zone"
    ],
    null,
    3
  ],
  "3926": [
    "6f2c1f6719d88e5259a20e5219b5d44e898f7c15e7adc0a0a386ca2ab0888804",
    [
      "리미트 리버스",
      "Limit Reverse"
    ],
    null,
    3
  ],
  "3927": [
    "e42ae3c7fa930878abcbd0630d7b5fe009c3703b6ef6617faad888d4e6a631a7",
    [
      "파문의 베리어 －웨이브 포스－",
      "Drowning Mirror Force"
    ],
    null,
    3
  ],
  "3928": [
    "7468a159c09c9a46b8f4b9b0c760395f381a88858168daa04f73a92121324693",
    [
      "인과절단",
      "Karma Cut"
    ],
    null,
    3
  ],
  "3929": [
    "5d680e07918407be6c9821d4925b6976f4321d4464084a7be3a10b229a78fe74",
    [
      "파괴검－드래곤버스터블레이드",
      "Dragon Buster Destruction Sword"
    ],
    null,
    3
  ],
  "3930": [
    "53f6abde06d1348b49e60dab4e8630df30570c22b58537dc07141515c0622f18",
    [
      "파괴검－위저드버스터블레이드",
      "Wizard Buster Destruction Sword"
    ],
    null,
    3
  ],
  "3931": [
    "3378ffe45a6f427021ae9a9be35ffe6bffead4371f4348a63f4d3814138bab3e",
    [
      "파괴검－암즈버스터블레이드",
      "Robot Buster Destruction Sword"
    ],
    null,
    3
  ],
  "3932": [
    "c5e2889f21b1ecd154f2643ebe8b2c0942fd314d8193e77a89517754f85d8866",
    [
      "툰 버스터 블레이더",
      "Toon Buster Blader"
    ],
    null,
    3
  ],
  "3933": [
    "33c0c538e5689bb6db9ade4d7aba79c1208a5f7b931616e3523c48f81980eb10",
    [
      "용파괴의 상징",
      "Emblem of Dragon Destroyer"
    ],
    null,
    3
  ],
  "3934": [
    "58dda3bd96b37ad4fe015348a2c0af256307876bebfa25589422fc5283327d82",
    [
      "숙련된 백마도사",
      "Skilled White Magician"
    ],
    null,
    3
  ],
  "3935": [
    "76887dcab3b98fdfb5ba983d4839b94023718b6c08c8c7dcfd7f4563baf4c48a",
    [
      "파괴검 마스터－버스터 블레이더",
      "Buster Blader, the Destruction Swordmaster"
    ],
    null,
    3
  ],
  "3936": [
    "22062080449e6f0d71125c10a9e30aed6853f82c8ba3dc71b34fe2c7a2dd39b7",
    [
      "파괴검의 추억",
      "Destruction Sword Memories"
    ],
    null,
    3
  ],
  "3937": [
    "5fee74539c23a0a03a815f09fb574ae58845b325fa06086a559e8316a343f0cb",
    [
      "파괴검일섬",
      "Destruction Sword Flash"
    ],
    null,
    3
  ],
  "3938": [
    "9e56ee5871ee00d538e1d0a6d5bd65275680a5c6a4889e6d45f654985bbf443b",
    [
      "파괴검사의 숙명",
      "Karma of the Destruction Swordsman"
    ],
    null,
    3
  ],
  "3939": [
    "ee5374ae4b607470d1a88b6fa2047dcac3e0ae45969b4fde43a2979ef9ddfbb3",
    [
      "파괴검사의 반룡",
      "Buster Whelp of the Destruction Swordsman"
    ],
    null,
    3
  ],
  "3940": [
    "a07bdf32f30fe5406f159996691234a5bb0b18f45face5ad3a713dbb0d4f7214",
    [
      "용파괴의 검사－버스터 블레이더",
      "Buster Blader, the Dragon Destroyer Swordsman"
    ],
    null,
    3
  ],
  "3941": [
    "a92d199ff259c3b82b0d120a3758ce08cb55ba03d79f6801477507081446ce14",
    [
      "파괴검사융합",
      "Destruction Swordsman Fusion"
    ],
    null,
    3
  ],
  "3942": [
    "c9df0114a2254f580efb81a223f0b3eb5a6e386f1c3d3e5d9da0d852c2b738f1",
    [
      "마법 재생",
      "Spell Reproduction"
    ],
    null,
    3
  ],
  "3943": [
    "7b74d3a9bf939d917af47c4ab08de540b56f1872d6444740fbd1ba72e9d109d4",
    [
      "마법돌의 채굴",
      "Magical Stone Excavation"
    ],
    null,
    3
  ],
  "3944": [
    "7568c714317f245c2b477be3adf705dc2195bc4855e6040b967ebf04cb4f0514",
    [
      "부기트랩",
      "Boogie Trap"
    ],
    null,
    3
  ],
  "3945": [
    "577c6d0b8d5eaa42d256f648f54dd5673e1afcc3b54694dcdedc2ec930d498be",
    [
      "취사소생",
      "Monster Reborn Reborn"
    ],
    null,
    3
  ]
};

export function cardMetadata272(sourceId, identityKey) {
  const entry = Object.hasOwn(entries, sourceId) ? entries[sourceId] : null;
  if (entry && entry[0] === identityKey)
    return {image: 'assets/native272/cards/' + sourceId + '.jpg', searchAliases: entry[1],
      ...(entry[2] != null ? {maximumSpeedLimit: entry[2]} : {}), ...(entry[3] < 3 ? {maximumNormalLimit: entry[3]} : {})};
  return cardMetadata271(sourceId, identityKey);
}
