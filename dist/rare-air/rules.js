const RARE_AIR_TURNS = 6;
const RARE_AIR_GOAL = 18;
const rareAirAliases = {
  aeroplane: 'airplane', plane: 'airplane', bicycle: 'bike', puppy: 'dog',
  kitten: 'cat', starfish: 'sea star', killerwhale: 'orca', 'bathing suit': 'swimsuit',
  racquet: 'racket', ladybird: 'ladybug', lightningbug: 'firefly',
  tennisshoes: 'sneakers', trainers: 'sneakers', parasol: 'umbrella',
  'surf board': 'surfboard', 'sun screen': 'sunscreen', coloringpencil: 'colored pencil',
  colouringpencil: 'colored pencil', tv: 'television',
  'e book': 'ebook', cellphone: 'phone', 'cell phone': 'phone', 'mobile phone': 'phone',
  'ice cream': 'ice cream', 'flip flop': 'flip flops', 'sea lion': 'sea lion',
  bunnies: 'rabbit', bunny: 'rabbit', 'guinea pigs': 'guinea pig',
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

function rareAirAnswers(id) {
  const [, familiar, lessObvious] = rareAirQuestions[id];
  return [familiar, lessObvious].flatMap((group, tier) =>
    group.split('|').map(word => ({word, fuel: tier ? 4 : 2})));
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
