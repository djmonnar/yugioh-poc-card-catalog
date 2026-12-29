// Card packs as the studio needs them: which published game data may be opened,
// and the few card facts the DB row does not carry. The data is packs.js, which
// scripts/build-packs.mjs generates; adding a pack does not change this file.
import {PACKS} from './packs.js';

// Rules of the published game identity (its catalogNNN/native_manifestNNN pins):
//  - Up to pack 207 every complete earlier publication is accepted exactly.
//  - From 161 on, packs the studio does not know yet are accepted when all known
//    pins match, so a pack may reach the DB before the site.
//  - Newer packs need every pin up to the newest one named in the identity.
//  - A web-only pack (234) is missing from the Android routes of later packs. Its
//    pins must then be absent as a pair; half of a pair is never accepted.
const LAST_EXACT = 207, FIRST_OPEN = 161, FIRST_ART = 108;
const PIN = /^(?:catalog|native_manifest)(\d{3})_sha256$/, SHA = /^[a-f0-9]{64}$/;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const has = (value, key) => Object.hasOwn(value, key);

// `packs` is a parameter so tests can ask what the studio knew at an earlier pack.
export function createPackRegistry(packs) {
  const exact = packs.filter(pack => pack.n <= LAST_EXACT), exactPins = exact.flatMap(pack => Object.entries(pack.pins));
  // Pin counts of complete publications: the first one had the three pins of pack 035.
  const layers = new Set();
  let count = 0;
  for (const pack of exact) { count += Object.keys(pack.pins).length; if (!pack.publishedWith) layers.add(count); }

  const same = (identity, pins) => pins.every(([key, value]) => identity[key] === value);
  const onlyNewer = (identity, known, n) => Object.keys(identity).filter(key => !known.has(key)).every(key => {
    const match = PIN.exec(key);
    return match !== null && typeof identity[key] === 'string' && SHA.test(identity[key]) && Number(match[1]) > n;
  });

  function gameIdentityMatches(identity) {
    if (!isRecord(identity)) return false;
    const size = Object.keys(identity).length;
    return layers.has(size) && same(identity, exactPins.slice(0, size));
  }
  function gameIdentityAccepts(identity) {
    if (gameIdentityMatches(identity)) return true;
    if (!isRecord(identity)) return false;
    const newest = packs.filter(pack => pack.n > LAST_EXACT && Object.keys(pack.pins).some(key => has(identity, key))).at(-1);
    const n = newest?.n ?? exact.at(-1).n, known = packs.filter(pack => pack.n <= n);
    if (n < FIRST_OPEN) return false;
    const absent = pack => pack.webOnly && pack.n < n && !Object.keys(pack.pins).some(key => has(identity, key));
    return known.every(pack => absent(pack) || same(identity, Object.entries(pack.pins))) &&
      onlyNewer(identity, new Set(known.flatMap(pack => Object.keys(pack.pins))), n);
  }

  const cards = new Map(), groups = new Map(), official = new Map();
  for (const pack of packs) {
    const number = String(pack.n).padStart(3, '0'), themes = new Map();
    pack.keys.split(' ').forEach((key, i) => {
      const id = pack.first + i;
      cards.set(id, {key, ...(pack.n >= FIRST_ART ? {image: `assets/native${number}/cards/${id}.jpg`} : {}), aliases: pack.aliases?.[id] ?? null,
        limits: {...(pack.speed?.[id] != null ? {maximumSpeedLimit: pack.speed[id]} : {}), ...(pack.normal?.[id] != null ? {maximumNormalLimit: pack.normal[id]} : {})}});
    });
    for (const [key, label, list] of pack.themes) for (const item of list) {
      const [from, to] = Array.isArray(item) ? item : [item, item];
      for (let id = from; id <= to; id++) if (!themes.has(id)) themes.set(id, {key, label});
    }
    groups.set(`Cards${number}`, {label: pack.label, themes: pack.themes.map(([key, label]) => ({key, label})), byCard: themes});
    for (const [code, id] of Object.entries(pack.official ?? {})) official.set(Number(code), id);
  }
  // The page holds the first 12 digits of each identity key. build-packs.mjs checks
  // the full keys against the registered cards.
  const card = (sourceId, identityKey) => {
    const row = cards.get(Number(sourceId));
    return row && typeof identityKey === 'string' && identityKey.startsWith(row.key) ? row : null;
  };

  return {
    gameIdentityMatches, gameIdentityAccepts,
    // Art path, printed copy limits and alias exceptions of a card from pack 108 on.
    packCard(sourceId, identityKey) {
      const row = card(sourceId, identityKey);
      return row?.image ? {image: row.image, aliases: row.aliases, ...row.limits} : null;
    },
    // The DB row carries the search aliases. A row without them (an older response)
    // gets the pack's list, which is the card's two names unless packs.js says otherwise.
    // The page does not hold the printed names again (24 KB compressed), so a DB change
    // that corrects a card's name keeps the old one in search_aliases (README.md).
    packAliases(known, stored, names) {
      if (!known) return stored ?? [];
      return [...new Set(stored?.length ? [...stored, ...known.aliases ?? []] : known.aliases ?? names.filter(Boolean))];
    },
    additionGroup(key) {
      const group = groups.get(key);
      return group ? {key, label: group.label, themes: group.themes} : {key, label: `추가 묶음 ${key.replace(/^Cards/, '')}`, themes: []};
    },
    additionTheme(key, sourceId, identityKey) {
      return card(sourceId, identityKey) && groups.get(key)?.byCard.get(sourceId) || null;
    },
    officialCardText(code) {
      const id = Number.isSafeInteger(code) ? official.get(code) : undefined;
      return id === undefined ? null : `https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=${id}&ope=2&request_locale=ko`;
    },
  };
}

export const {gameIdentityMatches, gameIdentityAccepts, packCard, packAliases, additionGroup, additionTheme, officialCardText} = createPackRegistry(PACKS);
