// What the studio knew when card pack `n` was the newest one, for the tests that
// pin each pack: same rules (registry.js), shorter list. The full identity keys
// and alias lists come from the registered cards in data/native-expansionNNN.json.
import {readFileSync} from 'node:fs';
import {PACKS} from '../packs.js';
import {createPackRegistry} from '../registry.js';

const read = file => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
export const PACK_SOURCE = read('card-packs').packs;
const manifests = new Map();
export function manifestCards(n) {
  if (!manifests.has(n)) manifests.set(n, read(`native-expansion${String(n).padStart(3, '0')}`).cards);
  return manifests.get(n);
}
const rows = new Map();
const row = id => {
  const pack = PACKS.find(pack => id >= pack.first && id < pack.first + pack.keys.split(' ').length);
  if (pack && !rows.has(pack.n)) rows.set(pack.n, new Map(manifestCards(pack.n).map(card => [card.sourceId, card])));
  return rows.get(pack?.n)?.get(id);
};
const expand = list => list.flatMap(item => Array.isArray(item) ? Array.from({length: item[1] - item[0] + 1}, (_, i) => item[0] + i) : [item]);

export function packAt(n) {
  const known = createPackRegistry(PACKS.filter(pack => pack.n <= n)), source = PACK_SOURCE.filter(pack => pack.pack <= n);
  const latest = source.at(-1), first = n === 67 ? 35 : source.find(pack => pack.publishedWith === n)?.pack ?? n;
  if (latest?.pack !== n) throw new Error(`등록되지 않은 카드팩 ${n}`);
  return {
    GAME_IDENTITY: Object.freeze(Object.assign({}, ...source.map(pack => pack.pins))),
    CONTENT_PROFILE: latest.set ? Object.freeze({schema: 1, card_set: latest.set}) : undefined,
    gameIdentityMatches: known.gameIdentityMatches,
    gameIdentityAccepts: known.gameIdentityAccepts,
    officialCardText: known.officialCardText,
    // Art, printed limits and the aliases used when the DB row has none.
    cardMetadata(id, key) {
      const card = known.packCard(id, key), names = row(Number(id));
      if (!card) return null;
      const {aliases, ...rest} = card;
      return {...rest, searchAliases: known.packAliases(card, undefined, [names.name, names.nameEnglish])};
    },
    // The recent-additions groups published with this pack, with full identity keys.
    ADDITION_BATCHES: source.filter(pack => pack.pack >= first).map(pack => ({key: `Cards${String(pack.pack).padStart(3, '0')}`, label: pack.label,
      themes: pack.themes.map(theme => ({key: theme.key, label: theme.label, members: expand(theme.cards).map(id => [id, row(id).identity_key])}))})),
  };
}
