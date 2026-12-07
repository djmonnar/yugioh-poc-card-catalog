import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {ADDITION_BATCHES261} from '../authoring261-batch-data.js';
import {cardMetadata261} from '../authoring261-catalog.js';
import {GAME_IDENTITY258} from '../authoring258-identity.js';
import {GAME_IDENTITY261, gameIdentityAccepts261} from '../authoring261-identity.js';
import {officialCardText261} from '../authoring261-official.js';
import {routeCandidates} from '../scripts/web-db-history.mjs';

test('제작소와 앱의 261 카드 식별값을 확인하고 이전 카드팩도 읽는다', async () => {
  const {catalog234_sha256, native_manifest234_sha256, ...android} = GAME_IDENTITY261;
  const manifest = await readFile(new URL('../data/native-expansion261.json', import.meta.url));
  assert.equal(createHash('sha256').update(manifest).digest('hex'), GAME_IDENTITY261.native_manifest261_sha256);
  assert(gameIdentityAccepts261(GAME_IDENTITY261));
  assert(gameIdentityAccepts261(android));
  assert(gameIdentityAccepts261(GAME_IDENTITY258));
  assert.equal(gameIdentityAccepts261({...android,catalog234_sha256}), false);
  assert.equal(gameIdentityAccepts261({...android,catalog261_sha256:'0'.repeat(64)}), false);
});

test('261 카드는 해당 카드의 앞면, 공식 설명 링크와 팩 테마를 사용한다', async () => {
  const {cards} = JSON.parse(await readFile(new URL('../data/native-expansion261.json', import.meta.url)));
  const themes = ADDITION_BATCHES261[0].themes.flatMap(group=>group.members);
  assert.equal(cards.length,16);
  assert.equal(new Set(themes.map(([sourceId])=>sourceId)).size,cards.length);
  for (const card of cards) {
    const member = themes.find(([sourceId])=>sourceId===card.sourceId);
    assert(member,card.name);
    const [,key] = member;
    assert.equal(cardMetadata261(card.sourceId,key).image,`assets/native261/cards/${card.sourceId}.jpg`,card.name);
    assert(!cardMetadata261(card.sourceId,'wrong-identity')?.image,card.name);
    for (const folder of ['cards','thumbs']) {
      const image = await readFile(new URL(`../assets/native261/${folder}/${card.sourceId}.jpg`,import.meta.url));
      assert.equal(image.readUInt16BE(0),0xffd8,`${folder}/${card.sourceId}`);
    }
    assert.match(officialCardText261(card.code),/request_locale=ko$/);
  }
  assert.match(officialCardText261(47432275),/cid=8292&/);
});

test('웹 이력을 처음 생성할 때도 261 공개 경로를 이전 경로보다 먼저 탐색한다', () => {
  const routes = routeCandidates();
  assert(routes.includes('poc_bootstrap261'));
  assert(routes.indexOf('poc_bootstrap261') < routes.indexOf('poc_bootstrap259'));
});
