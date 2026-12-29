import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';

// Card packs of the studio: data/card-packs.json (one entry per pack, edited or
// appended) plus the registered cards in data/native-expansionNNN.json give
// packs.js, the only pack data the page loads. registry.js holds the rules and
// does not change for a new pack.
//   node scripts/build-packs.mjs           write packs.js
//   node scripts/build-packs.mjs --check   fail when packs.js is stale
// scripts/build-authoring.mjs runs the same check before it bundles.
export const KEY_DIGITS = 12;
const FIRST_ART = 108;          // From this pack on the page derives a card's art path and aliases itself.
const FIRST_LIMITS = 120;       // Copy limits printed for a card are pinned from this pack on.
const FIRST_FILE_PIN = 126;     // From this pack on native_manifestNNN_sha256 is the hash of the data file itself.
const FIRST_OFFICIAL = 212;     // From this pack on every card links its official text, except tokens and `unofficial` cards.
const SHA = /^[a-f0-9]{64}$/;
const number = n => String(n).padStart(3, '0');
const need = (ok, message) => { if (!ok) throw new Error(message); };
const unique = list => [...new Set(list)];
const expand = list => list.flatMap(item => Array.isArray(item) ? Array.from({length: item[1] - item[0] + 1}, (_, i) => item[0] + i) : [item]);

// data/card-packs.json stays readable and gives one small diff per new pack.
export function formatPacks({schema, packs}) {
  const line = value => JSON.stringify(value, null, 1).replace(/\n\s*/g, ' ').replace(/([[{]) /g, '$1').replace(/ ([\]}])/g, '$1');
  const body = packs.map(pack => '    {\n' + Object.entries(pack).map(([key, value]) => {
    if (key === 'pins') return `      "pins": {\n${Object.entries(value).map(([k, v]) => `        ${line(k)}: ${line(v)}`).join(',\n')}\n      }`;
    if (key === 'themes') return `      "themes": [\n${value.map(theme => `        ${line(theme)}`).join(',\n')}\n      ]`;
    return `      ${line(key)}: ${line(value)}`;
  }).join(',\n') + '\n    }').join(',\n');
  const text = `{\n  "schema": ${schema},\n  "packs": [\n${body}\n  ]\n}\n`;
  need(JSON.stringify(JSON.parse(text)) === JSON.stringify({schema, packs}), '팩 목록을 같은 내용으로 적을 수 없습니다.');
  return text;
}

// known: every card up to this pack, by code (for official links; packs 212 and 216 also
// link older cards) and by source ID (pack 235 lists the cards of the web-only pack 234 again).
export function packEntry(pack, manifestBytes, known = {codes: new Set(), keys: new Map()}) {
  const n = number(pack.pack), at = `${n}팩`, listed = JSON.parse(manifestBytes).cards, cards = listed.filter(card => !known.keys.has(card.sourceId));
  need(cards.length && listed.every(card => !known.keys.has(card.sourceId) || known.keys.get(card.sourceId) === card.identity_key), `${at}: 이전 팩과 번호가 겹치는 카드가 있습니다.`);
  const pins = Object.entries(pack.pins ?? {});
  need(pack.pack === 35 || pins.length === 2 && pins[0][0] === `catalog${n}_sha256` && pins[1][0] === `native_manifest${n}_sha256`, `${at}: 카탈로그와 표시 자료 지문이 필요합니다.`);
  need(pins.every(([, value]) => SHA.test(value)), `${at}: 지문은 64자리 16진수입니다.`);
  if (pack.pack >= FIRST_FILE_PIN) need(createHash('sha256').update(manifestBytes).digest('hex') === pack.pins[`native_manifest${n}_sha256`], `${at}: data/native-expansion${n}.json의 지문이 다릅니다.`);
  need(typeof pack.label === 'string' && pack.label && Array.isArray(pack.themes) && pack.themes.length, `${at}: 묶음 이름과 테마가 필요합니다.`);

  // The page keeps a short prefix of each identity key; the full keys are checked here.
  const first = cards[0].sourceId, ids = new Set(cards.map(card => card.sourceId));
  cards.forEach((card, i) => {
    need(card.sourceId === first + i, `${at}: 카드 번호는 ${first}부터 이어져야 합니다.`);
    need(card.artKey === `Cards${n}/${card.sourceId}` && SHA.test(card.identity_key), `${at}: ${card.sourceId}의 그림 이름이나 식별값이 다릅니다.`);
  });
  const placed = new Set();
  const themes = pack.themes.map(theme => {
    const list = expand(theme.cards);
    need(theme.key && theme.label && list.length && list.every(id => ids.has(id)), `${at}: ${theme.label} 테마의 카드가 이 팩에 없습니다.`);
    list.forEach(id => placed.add(id));
    return [theme.key, theme.label, theme.cards];
  });
  need(placed.size === cards.length, `${at}: 테마가 없는 카드가 있습니다. ${cards.filter(card => !placed.has(card.sourceId)).map(card => card.sourceId).join(', ')}`);

  for (const card of cards) { known.codes.add(card.code); known.keys.set(card.sourceId, card.identity_key); }
  const official = Object.entries(pack.official ?? {});
  need(official.every(([code, id]) => known.codes.has(Number(code)) && Number.isSafeInteger(id) && id > 0), `${at}: 등록되지 않은 카드의 공식 카드 번호가 있습니다.`);
  if (pack.pack >= FIRST_OFFICIAL) {
    const unlinked = cards.filter(card => !card.token && !pack.official?.[card.code]).map(card => card.code);
    need(JSON.stringify(unlinked) === JSON.stringify(pack.unofficial ?? []), `${at}: 공식 카드 번호가 없는 카드는 unofficial에 적어야 합니다. ${unlinked.join(', ')}`);
  }

  const speed = {}, normal = {}, aliases = {};
  for (const card of cards) {
    if (pack.pack >= FIRST_LIMITS && card.speedLimit != null) speed[card.sourceId] = card.speedLimit;
    if (pack.pack >= FIRST_LIMITS && card.normalLimit < 3) normal[card.sourceId] = card.normalLimit;
    // Almost every alias list is the Korean and English name; only the others are stored.
    if (pack.pack >= FIRST_ART && JSON.stringify(unique([card.name, card.nameEnglish])) !== JSON.stringify(unique(card.searchAliases))) aliases[card.sourceId] = unique(card.searchAliases);
  }
  const filled = (key, value) => Object.keys(value).length ? {[key]: value} : {};
  return {n: pack.pack, ...(pack.publishedWith ? {publishedWith: pack.publishedWith} : {}), ...(pack.webOnly ? {webOnly: true} : {}),
    pins: pack.pins, label: pack.label, themes, first, keys: cards.map(card => card.identity_key.slice(0, KEY_DIGITS)).join(' '),
    ...filled('speed', speed), ...filled('normal', normal), ...filled('aliases', aliases), ...filled('official', Object.fromEntries(official))};
}

export function packsSource(root = new URL('../', import.meta.url)) {
  const {schema, packs} = JSON.parse(readFileSync(new URL('data/card-packs.json', root), 'utf8'));
  need(schema === 1 && Array.isArray(packs), 'data/card-packs.json의 형식이 다릅니다.');
  const files = readdirSync(new URL('data/', root)).filter(name => /^native-expansion\d{3}\.json$/.test(name)).sort();
  need(JSON.stringify(files) === JSON.stringify(packs.map(pack => `native-expansion${number(pack.pack)}.json`)), '팩 순서가 번호순이 아니거나 data의 카드 자료와 목록이 다릅니다.');
  const base = JSON.parse(readFileSync(new URL('data/native-base035.json', root), 'utf8')).cards;
  const known = {codes: new Set(base.map(card => card.code)), keys: new Map(base.map(card => [card.sourceId, card.identity_key]))};
  const rows = packs.map(pack => packEntry(pack, readFileSync(new URL(`data/native-expansion${number(pack.pack)}.json`, root)), known));
  return `// Generated by scripts/build-packs.mjs from data/card-packs.json and data/native-expansion*.json. Do not edit.\nexport const PACKS = [\n${rows.map(row => JSON.stringify(row)).join(',\n')}\n];\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), target = new URL('../packs.js', import.meta.url);
  need(args.every(arg => arg === '--check'), 'Usage: node scripts/build-packs.mjs [--check]');
  const source = packsSource();
  if (args.length) need(readFileSync(target, 'utf8').replaceAll('\r\n', '\n') === source, 'packs.js is stale. Run node scripts/build-packs.mjs.');
  else writeFileSync(target, source);
  console.log(JSON.stringify({mode: args.length ? 'verified' : 'built', file: fileURLToPath(target), bytes: Buffer.byteLength(source)}));
}
