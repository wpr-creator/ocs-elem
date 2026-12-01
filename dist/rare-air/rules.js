const RARE_AIR_TURNS = 7;
const RARE_AIR_PLUTO_TURNS = 6;
const RARE_AIR_GOAL = 27;
const RARE_AIR_MAX_FUEL = 5;
// Mercury and Venus are behind the launch point; Pluto is a dwarf planet.
const rareAirStops = [
  {name: 'Mercury', fuel: null, x: 94, radius: 7, base: '#aba39d', patches: ['#d9d0bb','#7d7470','#665d5a']},
  {name: 'Venus', fuel: null, x: 177, radius: 12, base: '#d9ad6b', patches: ['#f6d69b','#a47e53','#866443']},
  {name: 'Earth', fuel: 0, x: 260, radius: 15, base: '#538fdc', patches: ['#77d1a5','#d6effb','#3557ac']},
  {name: 'Mars', fuel: 6, x: 343, radius: 10, base: '#ce7d60', patches: ['#e8ad83','#9a5049','#743d42']},
  {name: 'Jupiter', fuel: 10, x: 443, radius: 28, base: '#d2ad8c', patches: ['#f4d9ae','#aa7865','#805b54']},
  {name: 'Saturn', fuel: 14, x: 553, radius: 23, base: '#d5bd7b', patches: ['#f4e1a3','#ac9360','#82744e']},
  {name: 'Uranus', fuel: 18, x: 653, radius: 16, base: '#86c9cb', patches: ['#b4e7e4','#6da4b6','#4b7b97']},
  {name: 'Neptune', fuel: 22, x: 753, radius: 16, base: '#4f6bd1', patches: ['#7898eb','#354ba6','#29387b']},
  {name: 'Pluto', fuel: 27, x: 853, radius: 8, base: '#bf939b', patches: ['#f3ceb0','#976e90','#825b79']}
];
function rareAirDestination(fuel) {
  const reached = rareAirStops.filter(stop => stop.fuel !== null && fuel >= stop.fuel);
  return reached[reached.length - 1];
}

const rareAirAliases = {
  aeroplane: 'airplane', plane: 'airplane', bicycle: 'bike', puppy: 'dog',
  kitten: 'cat', starfish: 'sea star', killerwhale: 'orca', 'bathing suit': 'swimsuit',
  racquet: 'racket', ladybird: 'ladybug', lightningbug: 'firefly',
  tennisshoes: 'sneakers', trainers: 'sneakers', parasol: 'umbrella',
  'surf board': 'surfboard', 'sun screen': 'sunscreen', coloringpencil: 'colored pencil',
  colouringpencil: 'colored pencil', tv: 'television',
  'e book': 'ebook', cellphone: 'phone', 'cell phone': 'phone', 'mobile phone': 'phone',
  'ice cream': 'ice cream', 'flip flop': 'flip flops', 'sea lion': 'sea lion',
  puppies: 'dog', bunnies: 'rabbit', bunny: 'rabbit', 'guinea pigs': 'guinea pig',
  'colouring pencil': 'colored pencil', 'colour pencil': 'colored pencil',
  'color pencil': 'colored pencil', 'colouring book': 'coloring book',
  grey: 'gray', 'polar bear': 'polar bear', 'fire truck': 'fire engine',
  'garbage truck': 'trash truck', 'rubbish bin': 'trash can', 'trash bin': 'trash can',
  'dust bin': 'trash can', 'bin': 'trash can', 'jogging': 'running',
  'soccer football': 'soccer', 'soda pop': 'soda', 'pop': 'soda',
  'hot cocoa': 'hot chocolate', 'cocoa': 'hot chocolate', 'doughnut': 'donut',
  'doughnuts': 'donut', 'french fries': 'fries', 'french fry': 'fries',
  'candy floss': 'cotton candy', 'plushie': 'stuffed animal', 'stuffie': 'stuffed animal',
  'teddy': 'teddy bear', 'dinosaur toy': 'toy dinosaur'
};

function rareAirKey(text) {
  return String(text).toLowerCase().trim().replace(/^(?:(?:a|an|the|my|some)\s+)+/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

const rareAirAliasKeys = Object.fromEntries(
  Object.entries(rareAirAliases).map(([alias, word]) => [rareAirKey(alias), rareAirKey(word)])
);
const rareAirPlurals = {
  mice: 'mouse', geese: 'goose', ponies: 'pony', wolves: 'wolf', flies: 'fly',
  blueberries: 'blueberry', blackberries: 'blackberry', raspberries: 'raspberry',
  strawberries: 'strawberry', tomatoes: 'tomato', sandwiches: 'sandwich',
  foxes: 'fox', buses: 'bus', leaves: 'leaf', knives: 'knife',
  feet: 'foot', teeth: 'tooth', children: 'child', people: 'person',
  shelves: 'shelf', scarves: 'scarf', loaves: 'loaf'
};

function rareAirForms(key) {
  const forms = [key, rareAirAliasKeys[key] || key];
  if (rareAirPlurals[key]) forms.push(rareAirPlurals[key]);
  if (key.length > 3 && key.endsWith('s') && !key.endsWith('ss')) {
    const singular = key.slice(0, -1);
    forms.push(rareAirAliasKeys[singular] || singular);
  }
  if (key.length > 4 && key.endsWith('ies')) forms.push(key.slice(0, -3) + 'y');
  if (key.length > 4 && /(?:ches|shes|xes|zes|sses)$/.test(key)) forms.push(key.slice(0, -2));
  return [...new Set(forms.map(form => rareAirAliasKeys[form] || form))];
}

function rareAirScore(word) {
  const frequencies = rareAirForms(rareAirKey(word)).map(form => rareAirFrequency[form])
    .filter(value => value && value[0] > 0).sort((a, b) => b[0] - a[0]);
  if (!frequencies.length) return {fuel: 1, zipf: null, estimated: false};
  const [zipf, estimated] = frequencies[0];
  return {fuel: Math.max(1, Math.min(RARE_AIR_MAX_FUEL, Math.round(7.5 - zipf))),
    zipf, estimated: Boolean(estimated)};
}

function rareAirAnswers(id) {
  return rareAirQuestions[id][1].split('|').map(word => ({word, ...rareAirScore(word)}));
}

function rareAirOutcome(fuels) {
  const total = fuels.reduce((sum, value) => sum + value, 0);
  const plutoReady = fuels.length >= RARE_AIR_PLUTO_TURNS &&
    fuels.slice(0, RARE_AIR_PLUTO_TURNS).reduce((sum, value) => sum + value, 0) >= RARE_AIR_GOAL;
  return {fuel: total, reachedPluto: total >= RARE_AIR_GOAL, plutoReady,
    champion: fuels.length === RARE_AIR_TURNS && plutoReady && fuels[RARE_AIR_PLUTO_TURNS] === RARE_AIR_MAX_FUEL};
}

function rareAirDistance(a, b) {
  const rows = Array.from({length: a.length + 1}, (_, i) => [i]);
  rows[0] = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

function rareAirCheck(id, text) {
  const key = rareAirKey(text);
  if (!key || key.length > 30) return {};
  const answers = rareAirAnswers(id);
  const forms = rareAirForms(key);
  const match = answers.find(({word}) => rareAirForms(rareAirKey(word)).some(form => forms.includes(form)));
  if (match) return {match};
  if (key.length < 2) return {};

  const phonetic = word => word.replace(/ph/g, 'f').replace(/ck/g, 'k')
    .replace(/qu/g, 'kw').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k')
    .replace(/(.)\1+/g, '$1').replace(/e$/, '').replace(/[aeiou]+/g, 'a');
  const suggestions = answers.map(({word}) => {
    const target = rareAirKey(word);
    const distance = Math.min(...forms.map(form => rareAirDistance(form, target)));
    const soundMatch = key.length >= 4 && phonetic(key) === phonetic(target);
    const limit = Math.max(key.length, target.length) >= 6 ? 2 : 1;
    return {word, rank: soundMatch ? 0 : distance, allowed: soundMatch || distance <= limit};
  }).filter(item => item.allowed).sort((a, b) => a.rank - b.rank);
  return {suggestions: suggestions.slice(0, 3).map(item => item.word)};
}

function rareAirRoute(seed) {
  const ids = rareAirQuestions.map((_, id) => id);
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, RARE_AIR_TURNS);
}

function rareAirDailyGame(dayKey) {
  if (typeof dayKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) throw new Error('Invalid game date.');
  const stamp = Date.parse(dayKey + 'T00:00:00Z');
  if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== dayKey) throw new Error('Invalid game date.');
  const number = Math.floor((stamp - Date.UTC(2026, 11, 1)) / 86400000) + 1;
  if (number < 1) throw new Error('Invalid game date.');
  let seed = 2166136261;
  for (const char of dayKey) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  return {dayKey, number, seed};
}
