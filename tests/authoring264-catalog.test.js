import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {ADDITION_BATCHES264} from '../authoring264-batch-data.js';
import {cardMetadata264} from '../authoring264-catalog.js';
import {GAME_IDENTITY261} from '../authoring261-identity.js';
import {GAME_IDENTITY264, gameIdentityAccepts264} from '../authoring264-identity.js';
import {officialCardText264} from '../authoring264-official.js';
import {routeCandidates} from '../scripts/web-db-history.mjs';

test('제작소와 앱의 264 카드 식별값을 확인하고 이전 카드팩도 읽는다', async () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY264;
  const manifest = await readFile(new URL('../data/native-expansion264.json', import.meta.url));
  assert.equal(createHash('sha256').update(manifest).digest('hex'), GAME_IDENTITY264.native_manifest264_sha256);
  assert(gameIdentityAccepts264(GAME_IDENTITY264));
  assert(gameIdentityAccepts264(android));
  assert(gameIdentityAccepts264(GAME_IDENTITY261));
  assert.equal(gameIdentityAccepts264({...android,catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts264({...android,catalog264_sha256:'0'.repeat(64)}), false);
});

test('264 카드는 해당 카드의 앞면, 공식 설명 링크와 팩 테마를 사용한다', async () => {
  const {cards} = JSON.parse(await readFile(new URL('../data/native-expansion264.json', import.meta.url)));
  const themes = ADDITION_BATCHES264[0].themes.flatMap(group=>group.members);
  assert.equal(cards.length,37);
  assert.equal(new Set(themes.map(([sourceId])=>sourceId)).size,cards.length);
  for (const card of cards) {
    const member = themes.find(([sourceId])=>sourceId===card.sourceId);
    assert(member,card.name);
    const [,key] = member;
    assert.equal(cardMetadata264(card.sourceId,key).image,`assets/native264/cards/${card.sourceId}.jpg`,card.name);
    assert(!cardMetadata264(card.sourceId,'wrong-identity')?.image,card.name);
    for (const folder of ['cards','thumbs']) {
      const image = await readFile(new URL(`../assets/native264/${folder}/${card.sourceId}.jpg`,import.meta.url));
      assert.equal(image.readUInt16BE(0),0xffd8,`${folder}/${card.sourceId}`);
    }
    if (!card.token) assert.match(officialCardText264(card.code),/request_locale=ko$/);
    else {
      assert.equal(card.code,21179144);
      assert.equal(card.normalLimit,0);
      assert.equal(card.playable,false);
    }
  }
  assert.match(officialCardText264(60634565),/cid=8477&/);
});

test('웹 이력을 처음 생성할 때도 264 공개 경로를 이전 경로보다 먼저 탐색한다', () => {
  const routes = routeCandidates();
  assert(routes.includes('poc_bootstrap264'));
  assert(routes.indexOf('poc_bootstrap264') < routes.indexOf('poc_bootstrap261'));
});
