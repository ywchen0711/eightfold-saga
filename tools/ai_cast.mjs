// node tools/ai_cast.mjs - writes art/cast.json: the appearance tags the AI painter uses (C:\LongmenTactics\tools\ai_cast.py)
// for the eight heroes and the ten hired companions (made from their own look in js/data/chars.js: hair, colours, skin,
// extras, age and weapons), the named townsfolk of the story (hand-written from their titles and lines), and every boss
// (hand-written from its name and enemy family, coloured by its hue). A leading '!' on the face marks someone who must
// not be painted pretty (older, bearded, scarred, burly or monstrous).
import fs from 'fs';
import { DB } from '../js/data/index.js';

// the nearest of a few plain colour words to a hex colour
const NAMED = { black: '1e1a18', 'dark brown': '4a3020', brown: '7a5030', auburn: 'a8502a', red: 'b83030', 'dark red': '7a2020', orange: 'd87a30',
  blonde: 'e0c070', 'platinum blonde': 'e8dcc0', white: 'f0f0f0', grey: 'a8a8a8', 'dark grey': '5a5a66', silver: 'c8ccd8', blue: '3a5a8a',
  'light blue': '8ab0d8', navy: '2a2e4a', teal: '2a7a7a', green: '5a9a4a', 'dark green': '3a5a30', olive: '6a6a3a', purple: '6a4a8a',
  lavender: 'a890c8', violet: '8a6ab8', pink: 'e090a8', gold: 'd8b860', beige: 'c8b090', tan: 'a8805a', crimson: 'a83030', maroon: '6a2a2a' };
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
function colour(h) {
  if (!h) return '';
  const c = rgb(h); let best = '', d = 1e9;
  for (const [n, v] of Object.entries(NAMED)) { const o = rgb(v), e = (c[0] - o[0]) ** 2 + (c[1] - o[1]) ** 2 + (c[2] - o[2]) ** 2; if (e < d) { d = e; best = n; } }
  return best;
}
function skin(h) { const [r, g, b] = rgb(h), l = (r + g + b) / 3; return l > 205 ? 'pale skin' : l > 175 ? '' : l > 145 ? 'tan skin' : 'dark skin'; }
// the same words said the way hair and cloth are
const hairCol = (h) => ({ gold: 'blonde', 'dark grey': 'grey' })[colour(h)] || colour(h);
const cloth = (h) => ({ 'platinum blonde': 'cream', blonde: 'yellow', auburn: 'rust', tan: 'khaki' })[colour(h)] || colour(h);
// a boss's rank hue (degrees) as a colour word
const hue = (h) => ['red', 'orange', 'yellow', 'green', 'green', 'green', 'teal', 'blue', 'blue', 'purple', 'magenta', 'pink'][Math.floor(((h % 360) + 15) / 30) % 12];

const HAIR = { short: 'short hair', long: 'long hair', spiky: 'spiky hair', messy: 'messy hair', pony: 'ponytail', bun: 'hair bun', bald: 'bald',
  hood: 'hair under hood', braid: 'single braid', wavy: 'wavy hair', mask: 'short hair' };
const EXTRA = { goggles: 'goggles around neck', shades: 'sunglasses on head', cap: 'cap', veil: 'mouth veil, gold circlet', ribbon: 'red hair ribbon',
  hood: 'hood', beard: 'full beard', eyepatch: 'eyepatch', hat: 'witch hat', feather: 'red feather', scar: 'scar on face', mask: 'ninja mask, mouth mask' };
const WPN = { gun: 'holding musket', mace: 'holding mace', staff: 'holding staff', bow: 'holding bow', sword: 'holding sword', whip: 'holding whip',
  greatsword: 'holding greatsword', katana: 'holding katana', scythe: 'holding scythe', axe: 'holding axe', fist: 'fighting stance', rapier: 'holding rapier',
  dagger: 'holding dagger', spear: 'holding spear', thrown: 'shuriken' };
// what each one wears (the look gives only colours) and their face, from the title and bio
const WEAR = {
  jeff: 'work apron, mechanic, rolled sleeves', erin: 'healer robe, herb pouch', josh: 'squire tunic, small shield', jasper: 'hunter clothes, quiver',
  lyra: 'dancer outfit, bare midriff, gold jewelry', gareth: 'plate armor, knight, cape', chizuru: 'hakama, white kimono top', morrow: 'scholar robe, old book',
  bram: 'leather apron, blacksmith, muscular', agnes: 'nun habit', tova: 'hunter clothes, quiver', lin: 'monk robe, muscular, prayer beads',
  quill: 'mage robe', rook: 'pirate coat, bandana', elio: 'bard outfit, feathered hat, lute', kaz: 'mercenary armor, muscular', hexa: 'witch dress',
  kage: 'ninja outfit',
};
const FACE = {
  jeff: 'calm eyes, slight smile', erin: 'kind eyes, gentle smile, closed mouth', josh: 'determined eyes, open mouth, smile', jasper: 'big eyes, grin',
  lyra: 'sharp eyes, closed mouth', gareth: 'stern eyes, closed mouth', chizuru: 'cold eyes, closed mouth', morrow: 'tired eyes, sunken cheeks, closed mouth',
  bram: 'squinting, wide face, grin', agnes: 'soft eyes, closed mouth', tova: 'narrow eyes, closed mouth', lin: 'calm eyes, square jaw, closed mouth',
  quill: 'round eyes, open mouth', rook: 'smirk, rough face', elio: 'half-closed eyes, smile', kaz: 'stern eyes, square jaw, frown',
  hexa: 'half-closed eyes, smirk', kage: 'sharp eyes',
};

function who(f, age) {
  return age <= 12 ? (f ? '1girl, little girl' : '1boy, little boy') : age <= 17 ? (f ? '1girl, teenage girl' : '1boy, teenage boy')
    : age >= 60 ? (f ? '1girl, old woman' : '1boy, old man') : age >= 38 ? (f ? '1girl, middle-aged woman' : '1boy, middle-aged man')
    : age >= 30 ? (f ? '1girl, mature female' : '1boy, adult man') : (f ? '1girl, young woman' : '1boy, young man');
}

function hero(c) {
  const lk = c.look, f = c.gender === 'f', out = [who(f, c.age)];
  const s = skin(lk.skin); if (s) out.push(s);
  if (lk.hair === 'bald') out.push('bald'); else if (lk.hair !== 'hood') out.push(`${hairCol(lk.hairCol)} hair, ${HAIR[lk.hair] || 'short hair'}`);
  else out.push(`${hairCol(lk.hairCol)} hair`);
  if (EXTRA[lk.extra] && lk.extra !== 'hat') out.push(lk.extra === 'hood' ? `${cloth(lk.cloth2)} hood` : lk.extra === 'beard' ? `${colour(lk.hairCol)} full beard` : EXTRA[lk.extra]);
  if (lk.extra === 'hat') out.push(`${cloth(lk.cloth2)} witch hat`);
  out.push(`${cloth(lk.cloth)} ${WEAR[c.id]}, ${cloth(lk.cloth2)} trim`);
  const w = c.equip && c.equip.wpn1 && Object.keys(c.wl || {}).sort((a, b) => c.wl[b] - c.wl[a])[0];
  if (WPN[w]) out.push(WPN[w]);
  out.push('fantasy');
  const plain = c.age >= 33 || ['beard', 'scar', 'eyepatch'].includes(lk.extra) || lk.hair === 'bald';
  return { name: c.zh, tags: out.join(', '), face: (plain ? '!' : '') + FACE[c.id], chibi: true };
}

// the story's townsfolk (js/data/world.js npcs and the people who speak in js/data/events.js)
const NPCS = {
  npc_king: ['國王', '1boy, old man, white hair, long white beard, crown, red royal robe, gold trim, fur cape, holding scepter, fantasy', '!stern eyes, wrinkles', true],
  npc_commander: ['騎士團長', '1boy, middle-aged man, burly, tan skin, short grey hair, grey beard, scar on cheek, silver plate armor, blue cape, holding sword, fantasy', '!stern eyes, frown'],
  npc_garret: ['加瑞特', '1boy, old man, thin, bald, white mustache, monocle, brown work apron, gears, holding wrench, fantasy', '!squinting, wrinkles, smile', true],
  npc_villageelder: ['村長', '1boy, old man, chubby, balding, grey hair, grey mustache, green vest, brown farmer clothes, holding walking stick, fantasy', '!worried, wrinkles'],
  npc_oldsage: ['老賢者', '1boy, old man, very long white beard, bald, wrinkled skin, white hooded robe, holding wooden staff, fantasy', '!closed eyes, wrinkles, smile'],
  npc_willow: ['長老薇洛', '1girl, old woman, grey hair, hair bun, green shawl, beige robe, holding herbs, fantasy', '!kind eyes, wrinkles, closed mouth'],
  npc_fisherman: ['漁夫', '1boy, middle-aged man, tan skin, stubble, bucket hat, blue fisherman clothes, rolled sleeves, holding fishing rod, fantasy', '!squinting, rough face, open mouth'],
  npc_lighthouse: ['燈塔守', '1boy, old man, thin, grey hair, grey beard, navy wool coat, knit cap, holding lantern, fantasy', '!tired eyes, wrinkles'],
  npc_guildmaster: ['工會長', '1girl, middle-aged woman, sturdy, red hair, short hair, goggles on head, brown leather apron, holding hammer, fantasy', '!sharp eyes, smirk'],
  npc_abbot: ['院長', '1boy, old man, chubby, bald, round face, grey monk robe, fur collar, prayer beads, fantasy', '!kind eyes, closed mouth'],
  npc_priestess: ['神殿祭司', '1girl, young woman, dark skin, black hair, long hair, gold headdress, white linen dress, gold jewelry, desert, fantasy', 'calm eyes, closed mouth'],
  npc_astrologer: ['占星師', '1boy, old man, thin, hooked nose, long grey beard, purple robe, star pattern, pointy hat, holding telescope, fantasy', '!narrow eyes, wrinkles'],
  npc_dwarfking: ['矮人王', '1boy, dwarf, old man, short, stocky, braided red beard, iron crown, heavy armor, holding hammer, fantasy', '!bushy eyebrows, frown'],
  npc_elfqueen: ['精靈女王', '1girl, elf, pointy ears, pale skin, platinum blonde hair, very long hair, leaf crown, white and green gown, fantasy', 'gentle eyes, closed mouth'],
  npc_shrinemaiden: ['神社巫女', '1girl, teenage girl, black hair, long hair, hime cut, miko, white and red clothes, holding gohei, fantasy', 'calm eyes, closed mouth'],
  npc_harbormaster: ['港長', '1boy, middle-aged man, fat, red face, bald, mutton chops, navy captain coat, captain hat, holding pipe, fantasy', '!grin, double chin'],
  npc_oracle: ['星之巫女', '1girl, young woman, pale skin, silver hair, very long hair, blindfold, white robe, star ornaments, fantasy', 'closed mouth'],
};

// the bosses: [tags with HUE for the boss's own hue colour, face]. Monsters get 'no humans' and no face.
const BOSS = {
  b_alphawolf: ['no humans, giant white wolf, silver fur, scars, snarling, fangs, fantasy'],
  b_banditking: ['1boy, middle-aged man, burly, fat, tan skin, shaved head, black beard, eyepatch, HUE bandana, fur vest, holding large axe, fantasy', '!angry, grin, missing tooth'],
  b_sewerking: ['no humans, giant slime, HUE slime, crown, dripping, sewer, fantasy'],
  b_blightroot: ['no humans, plant monster, withered tree roots, HUE thorns, glowing eyes, fantasy'],
  b_minegolem: ['no humans, golem, rock body, HUE crystals, glowing eyes, mine, fantasy'],
  b_guardian: ['no humans, ancient robot, stone and metal golem, HUE runes, single glowing eye, fantasy'],
  b_marshhydra: ['no humans, hydra, multiple heads, HUE scales, swamp, fantasy'],
  b_siren: ['1girl, siren, monster girl, mermaid, HUE scales, HUE long wet hair, fins for ears, pale skin, fantasy', 'half-closed eyes, closed mouth'],
  b_icewyrm: ['no humans, white dragon, ice dragon, HUE crystal scales, frost, wings, fantasy'],
  b_faeriequeen: ['1girl, fairy, fairy wings, HUE hair, very long hair, pointy ears, flower crown, HUE petal dress, fantasy', 'empty eyes, sad, closed mouth'],
  b_steamtitan: ['no humans, giant robot, steampunk, brass and iron, HUE glow, smokestacks, gears, fantasy'],
  b_sphinx: ['no humans, sphinx, lion body, HUE fur, pharaoh headdress, wings, fantasy'],
  b_ghostcaptain: ['1boy, ghost, skeleton, pirate captain, tattered HUE coat, tricorn hat, translucent, holding cutlass, fantasy', '!glowing eyes, skull face'],
  b_pharaoh: ['1boy, mummy, undead, old man, bandages, gold pharaoh headdress, HUE robe, gold jewelry, holding crook, fantasy', '!glowing eyes, sunken cheeks'],
  b_sandworm: ['no humans, giant sandworm, HUE segmented body, circular mouth, many teeth, desert, fantasy'],
  b_onilord: ['1boy, oni, giant, muscular, HUE skin, horns, wild white hair, tiger skin, holding kanabo, fantasy', '!angry, fangs, bulging eyes'],
  b_pirateking: ['1boy, middle-aged man, burly, tan skin, black curly hair, thick black beard, scar on face, HUE pirate coat, pirate hat, holding flintlock, fantasy', '!grin, gold tooth'],
  b_frostgeneral: ['1boy, skeleton, undead knight, HUE ice armor, frost, horned helmet, holding greatsword, fantasy', '!glowing eyes, skull face'],
  b_seadragon: ['no humans, sea serpent, eastern dragon, HUE scales, fins, waves, fantasy'],
  b_forgegolem: ['no humans, giant golem, molten metal body, HUE fire, glowing cracks, fantasy'],
  b_eldertreant: ['no humans, treant, ancient tree, moss, HUE leaves, face in bark, fantasy'],
  b_firedragon: ['no humans, red dragon, HUE scales, fire breath, horns, large wings, fantasy'],
  b_skyguardian: ['no humans, flying robot, angelic machine, white stone, HUE glowing wings, halo, fantasy'],
  b_vizier: ['1boy, middle-aged man, thin, gaunt, olive skin, pointed black goatee, HUE turban, HUE vizier robe, gold jewelry, holding curved dagger, desert, fantasy', '!narrow eyes, sneer, hooked nose'],
  b_morvane: ['1boy, undead king, lich, corpse, rotting skin, HUE tattered royal robe, rusted crown, holding scepter, fantasy', '!glowing eyes, sunken cheeks, skull face'],
  b_ishtra: ['1girl, witch, mature female, pale skin, HUE long wavy hair, HUE dark dress, mirror, water, fantasy', 'cold eyes, smirk, closed mouth'],
  b_gorrak: ['1boy, middle-aged man, giant, very muscular, scarred face, buzz cut, grey hair, HUE heavy iron armor, cape, holding greatsword, fantasy', '!angry, square jaw, frown'],
  b_nyx: ['1girl, demon girl, horns, dark skin, HUE hair, very long hair, starry black dress, eclipse halo, fantasy', 'empty eyes, glowing eyes, closed mouth'],
  b_astra: ['1girl, goddess, white hair, very long floating hair, HUE star halo, white robe, starry sky, fantasy', 'golden eyes, expressionless, closed mouth'],
  b_sorrax: ['no humans, evil god, giant demon, HUE void, many eyes, horns, black tentacles, dark aura, fantasy'],
};

const cast = {};
for (const c of Object.values(DB.chars)) cast[c.id] = hero(c);
for (const [id, [name, tags, face, chibi]] of Object.entries(NPCS)) cast[id] = { name, tags, face, chibi: !!chibi };
for (const b of Object.values(DB.bosses)) {
  const t = BOSS[b.id]; if (!t) { console.warn('no tags for boss', b.id); continue; }
  const h = b.id === 'b_frostgeneral' ? 'light blue' : hue(b.hue);
  cast[b.id] = { name: b.zh, tags: t[0].replace(/HUE/g, h), face: t[1] || '', chibi: true };
}
fs.mkdirSync(new URL('../art/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../art/cast.json', import.meta.url), JSON.stringify(cast, null, 1));
const n = Object.values(cast);
console.log(n.length, 'entries,', n.filter((c) => c.chibi).length, 'chibi');
