import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {normalizeCatalog039} from '../authoring039-panels.js';
import {cardFiltersMatch091, cardQueryTokens091} from '../authoring091-search.js';
import {PACKS} from '../packs.js';
import {gameIdentityAccepts, gameIdentityMatches, officialCardText, packAliases, packCard} from '../registry.js';
import {packEntry, packsSource} from '../scripts/build-packs.mjs';
import {routeCandidates} from '../scripts/web-db-history.mjs';
import {PACK_SOURCE, manifestCards, packAt} from './packs307.js';

const root = new URL('../', import.meta.url), read = file => readFileSync(new URL(file, root));
const number = n => String(n).padStart(3, '0'), sha = value => createHash('sha256').update(value).digest('hex');
const ZERO = '0'.repeat(64), HEX = 'a'.repeat(64), WEB_ONLY = ['catalog234_sha256', 'native_manifest234_sha256'];
const without = (value, ...keys) => Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key)));

// The shipped packs: [pack, cards registered in its data file, identity keys on its Android route].
// Everything below runs for later packs too, which only have to follow this list.
const SHIPPED = [
  [35, 30, 3], [49, 75, 5], [53, 51, 7], [67, 37, 9], [81, 15, 11], [84, 20, 13], [88, 31, 15], [90, 8, 17], [93, 40, 19], [99, 27, 21],
  [103, 15, 23], [108, 9, 25], [109, 12, 27], [120, 26, 29], [122, 25, 31], [125, 23, 33], [126, 28, 35], [130, 28, 37], [135, 38, 39], [136, 25, 41],
  [143, 22, 43], [144, 26, 45], [152, 33, 47], [161, 20, 49], [162, 22, 51], [165, 36, 53], [174, 19, 55], [175, 14, 57], [183, 40, 59], [188, 18, 61],
  [196, 19, 63], [197, 23, 65], [199, 36, 67], [202, 42, 69], [203, 22, 71], [207, 53, 73], [210, 39, 75], [211, 24, 77], [212, 31, 79], [216, 37, 81],
  [226, 34, 83], [234, 17, 83], [235, 19, 85], [243, 29, 87], [246, 58, 89], [248, 27, 91], [252, 27, 93], [253, 41, 95], [257, 22, 97], [258, 26, 99],
  [261, 16, 101], [264, 37, 103], [268, 26, 105], [271, 29, 107], [272, 21, 109], [275, 36, 111], [279, 23, 113], [296, 25, 115], [302, 19, 117],
];
const EXPECTED = [...SHIPPED, ...PACK_SOURCE.slice(SHIPPED.length).map(({pack}, i) => [pack, manifestCards(pack).length, SHIPPED.at(-1)[2] + 2 * (i + 1)])];
// Cards of the shipped packs without an official page: tokens and the Duel Links card 카이트로이드.
const UNOFFICIAL = {246: [60764582, 60764583, 48115278, 66661679, 44308318], 248: [27198002, 23116809], 257: [511000011], 264: [21179144]};
// Pinned examples of official links.
const OFFICIAL = {47432275: 8292, 60634565: 8477};

test('307 packs.js is what the generator makes from the registered cards, with every full identity key checked', () => {
  assert.equal(read('packs.js').toString('utf8').replaceAll('\r\n', '\n'), packsSource());
  assert.deepEqual(PACKS.slice(0, SHIPPED.length).map(pack => pack.n), SHIPPED.map(([n]) => n));
  assert.deepEqual(PACKS.map(pack => pack.n), PACK_SOURCE.map(pack => pack.pack));
  assert.deepEqual(PACK_SOURCE.filter(pack => pack.unofficial).slice(0, 1).map(pack => [pack.pack, pack.unofficial]), [[257, [511000011]]]);
  const cards = new Map();
  for (const [n, count] of EXPECTED) {
    const listed = manifestCards(n);
    assert.equal(listed.length, count, `${n}팩`);
    for (const card of listed) {
      if (cards.has(card.sourceId)) assert.equal(cards.get(card.sourceId), card.identity_key);
      cards.set(card.sourceId, card.identity_key);
    }
  }
  // The page keeps 12 digits: they must tell all registered cards apart.
  assert.equal(new Set([...cards.values()].map(key => key.slice(0, 12))).size, cards.size);
  for (const pack of PACKS) for (const [i, key] of pack.keys.split(' ').entries()) {
    assert.equal(key.length, 12);
    assert(cards.get(pack.first + i).startsWith(key), `${pack.n}팩 ${pack.first + i}`);
  }
});

test('307 the generator refuses a pack whose pins, keys, order or themes do not match its cards', () => {
  const pack = structuredClone(PACK_SOURCE.at(-1)), n = number(pack.pack), manifest = JSON.parse(read(`data/native-expansion${n}.json`));
  const run = (change, cards = () => {}) => {
    const next = structuredClone(pack), list = structuredClone(manifest);
    cards(list.cards);
    const bytes = Buffer.from(JSON.stringify(list));
    next.pins[`native_manifest${n}_sha256`] = sha(bytes);
    change(next, bytes);
    const codes = new Set(EXPECTED.slice(0, -1).flatMap(([number]) => manifestCards(number).map(card => card.code)));
    return packEntry(next, bytes, {codes, keys: new Map()});
  };
  assert.equal(run(() => {}).n, pack.pack);
  assert.throws(() => run(next => { next.pins[`native_manifest${n}_sha256`] = ZERO; }), /지문이 다릅니다/);
  assert.throws(() => run(next => { next.pins[`catalog${n}_sha256`] = 'x'; }), /64자리/);
  assert.throws(() => run(next => { delete next.pins[`catalog${n}_sha256`]; }), /지문이 필요/);
  assert.throws(() => run(next => { next.themes[0].cards = [1]; }), /테마의 카드가 이 팩에 없습니다/);
  assert.throws(() => run(next => { next.themes = next.themes.slice(0, 1); next.themes[0].cards = [manifest.cards[0].sourceId]; }), /테마가 없는 카드/);
  assert.throws(() => run(next => { next.official = {1: 1}; }), /등록되지 않은 카드/);
  assert.throws(() => run(next => { delete next.official[manifest.cards[0].code]; }), /unofficial/);
  assert.throws(() => run(() => {}, cards => { cards[1].sourceId += 100; }), /이어져야/);
  assert.throws(() => run(() => {}, cards => { cards[0].identity_key = 'x'; }), /식별값/);
});

for (const [index, [n, count, androidKeys]] of EXPECTED.entries()) test(`307 카드팩 ${n}: 제작소·앱의 식별값, 앞면, 공식 설명 링크와 팩 테마`, () => {
  const pack = packAt(n), full = pack.GAME_IDENTITY, android = without(full, ...WEB_ONLY), source = PACK_SOURCE[index];
  const [last, file] = Object.keys(source.pins).slice(-2), accepts = pack.gameIdentityAccepts, previous = index ? packAt(EXPECTED[index - 1][0]).GAME_IDENTITY : null;
  assert.equal(Object.keys(android).length, androidKeys);
  // Packs 108 and 109 reached the DB together, so the pins up to 108 alone were never a publication.
  const complete = !source.publishedWith;
  for (const identity of [full, android]) {
    assert.equal(accepts(identity), complete, 'the studio and the Android identity');
    assert.equal(gameIdentityAccepts(identity), complete, 'the same identity today');
  }
  assert.equal(gameIdentityMatches(full), complete && n <= 207);
  assert.equal(pack.gameIdentityMatches(full), complete && n <= 207);
  if (n >= 126) assert.equal(sha(read(`data/native-expansion${number(n)}.json`)), full[file]);
  if (previous) assert.equal(accepts(previous), n !== 109, 'the previous pack');
  // The web-only pack is simply absent on its own Android route.
  for (const base of n === 234 ? [full] : [full, android]) {
    assert.equal(accepts({...base, [last]: ZERO}), false);
    assert.equal(accepts({...base, [file]: ZERO}), false);
    assert.equal(accepts(without(base, last)), false);
    assert.equal(accepts(without(base, file)), false);
  }
  assert.equal(accepts({...previous, [last]: full[last]}), false, 'half of this pack');
  if (n > 234) for (const key of WEB_ONLY) {
    assert.equal(accepts({...android, [key]: full[key]}), false, 'half of the web-only pair');
    assert.equal(accepts({...full, [key]: ZERO}), false);
  }
  // A pack that reached the DB before the site: only newer numbers and well-formed pins.
  const later = {[`catalog${number(n + 1)}_sha256`]: HEX};
  assert.equal(accepts({...full, ...later}), n >= 161);
  assert.equal(accepts({...android, [Object.keys(later)[0]]: 'x'}), false);
  assert.equal(accepts({...android, catalog999_sha256: 'x'}), false);
  assert.equal(accepts({...full, extra: HEX}), false);
  if (n > 249) { assert.equal(accepts({...android, catalog249_sha256: 'x'}), false); assert.equal(accepts({...android, catalog249_sha256: HEX}), false); }

  const unofficial = index < SHIPPED.length ? UNOFFICIAL[n] ?? [] : [...source.unofficial ?? [], ...manifestCards(n).filter(card => card.token).map(card => card.code)];
  const cards = manifestCards(n), repeated = new Set(n === 235 ? manifestCards(234).map(card => card.sourceId) : []), own = cards.filter(card => !repeated.has(card.sourceId));
  const batch = pack.ADDITION_BATCHES.at(-1), members = batch.themes.flatMap(theme => theme.members);
  assert.equal(cards.length, count);
  assert.equal(new Set(members.map(([id]) => id)).size, own.length);
  const files = Object.fromEntries(['cards', 'thumbs'].map(folder => [folder, readdirSync(new URL(`assets/native${number(n)}/${folder}/`, root))]));
  for (const list of Object.values(files)) assert.deepEqual(list.sort(), own.map(card => `${card.sourceId}.jpg`).sort());
  for (const card of own) {
    const member = members.find(([id]) => id === card.sourceId);
    assert(member, card.name);
    assert.equal(member[1], card.identity_key);
    const metadata = pack.cardMetadata(card.sourceId, member[1]);
    if (n < 108) assert.equal(metadata, null);
    else {
      assert.equal(metadata.image, `assets/native${number(n)}/cards/${card.sourceId}.jpg`, card.name);
      assert.deepEqual(metadata.searchAliases, [...new Set(card.searchAliases)], card.name);
      assert.equal(metadata.maximumSpeedLimit, n >= 120 ? card.speedLimit ?? undefined : undefined, card.name);
      assert.equal(metadata.maximumNormalLimit, n >= 120 && card.normalLimit < 3 ? card.normalLimit : undefined, card.name);
    }
    for (const key of ['wrong-identity', ZERO, undefined, null]) assert.equal(pack.cardMetadata(card.sourceId, key), null, card.name);
    for (const folder of ['cards', 'thumbs']) assert.equal(read(`assets/native${number(n)}/${folder}/${card.sourceId}.jpg`).readUInt16BE(0), 0xffd8, `${folder}/${card.sourceId}`);
    if (source.official) {
      if (unofficial.includes(card.code)) {
        assert.equal(officialCardText(card.code), null, card.name);
        assert.equal(card.token, !source.unofficial?.includes(card.code), card.name);
        if (card.token) { assert.equal(card.normalLimit, 0); assert.equal(card.playable, false); }
      } else assert.match(pack.officialCardText(card.code), /request_locale=ko$/, card.name);
    }
  }
});

test('307 the pinned official links and copy limits stay as they are', () => {
  for (const [code, id] of Object.entries(OFFICIAL)) assert.match(officialCardText(Number(code)), new RegExp(`cid=${id}&`));
  assert.equal(officialCardText(43583400), null);
  const capped = PACKS.flatMap(pack => Object.entries({...pack.speed, ...pack.normal}).map(([id]) => Number(id)));
  assert.equal(new Set(capped.filter(id => id < 4049)).size, 43, 'the cards registered up to pack 302');
});

test('307 a DB row without its names or picture still gets them from the pack, and stored values win', () => {
  const card = manifestCards(302)[0], known = packCard(card.sourceId, card.identity_key), names = [card.name, card.nameEnglish];
  assert.equal(known.image, `assets/native302/cards/${card.sourceId}.jpg`);
  for (const stored of [undefined, null, []]) assert.deepEqual(packAliases(known, stored, names), card.searchAliases);
  assert.deepEqual(packAliases(known, ['새 이름'], names), ['새 이름']);
  assert.deepEqual(packAliases(null, undefined, names), []);
  const special = PACKS.find(pack => pack.aliases), [id, aliases] = Object.entries(special.aliases)[0], row = manifestCards(special.n).find(item => item.sourceId === Number(id));
  assert.deepEqual(packAliases(packCard(row.sourceId, row.identity_key), undefined, [row.name, row.nameEnglish]), aliases);
  assert.deepEqual(aliases, [...new Set(row.searchAliases)]);
});

test('307 a card whose name was corrected in the DB is still found by its printed name, which stays in search_aliases', () => {
  const printed = manifestCards(302)[0], row = {source_id: printed.sourceId, identity_key: printed.identity_key, code: printed.code, name: '고친 이름', name_english: printed.nameEnglish, search_aliases: ['고친 이름', printed.nameEnglish, printed.name]};
  const [card] = normalizeCatalog039({bootstrap: {catalog: {cards: [row]}}, entities: []});
  assert.equal(card.name_ko, '고친 이름');
  assert.deepEqual(card.search_aliases, row.search_aliases);
  for (const query of ['고친 이름', printed.name, printed.nameEnglish]) assert(cardFiltersMatch091(card, {query}, cardQueryTokens091(query)), query);
  assert.match(read('README.md').toString('utf8'), /`search_aliases`에 이전 이름을 남깁니다/);
});

test('웹 이력을 처음 생성할 때도 최신 공개 경로를 이전 경로보다 먼저 탐색한다', () => {
  const routes = routeCandidates();
  for (const [newer, older] of [[261, 259], [264, 261]]) {
    assert(routes.includes(`poc_bootstrap${newer}`));
    assert(routes.indexOf(`poc_bootstrap${newer}`) < routes.indexOf(`poc_bootstrap${older}`));
  }
});

test('307 no per-pack module is left: a new pack is data only', () => {
  const left = readdirSync(root).filter(name => /^authoring\d{3}-(identity|catalog|official|batch-data)\.js$/.test(name));
  assert.deepEqual(left, ['authoring170-catalog.js'], 'authoring170-catalog.js is the card list screen, not a pack.');
  assert(existsSync(new URL('data/card-packs.json', root)));
});
