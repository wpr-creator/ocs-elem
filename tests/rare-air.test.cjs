const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHmac} = require('node:crypto');
const assert = require('node:assert/strict');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const source = files => files.map(file => readFileSync(path.join(root, file), 'utf8')).join('\n');
const rules = source(['dist/rare-air/questions.js', 'dist/rare-air/frequency.js', 'dist/rare-air/rules.js']);
const backend = source(['classroom/rare-air/Code.gs']);

test('route is deterministic with six unique questions and corpus-based fuel', () => {
  const evaluate = code => vm.runInNewContext(rules + '\n' + code);
  const route = evaluate('rareAirRoute(5)');
  assert.equal(route.length, 6);
  assert.equal(new Set(route).size, 6);
  assert.deepEqual(Array.from(route), Array.from(evaluate('rareAirRoute(5)')));
  assert.equal(evaluate("rareAirCheck(6, 'BIKES').match.fuel"), evaluate("rareAirCheck(6, 'bike').match.fuel"));
  assert.equal(evaluate("rareAirCheck(6, 'helicopter').match.fuel"), 3);
  assert.equal(evaluate("rareAirCheck(6, 'helecopter').match"), undefined);
  assert.ok(evaluate("rareAirCheck(6, 'helecopter').suggestions.includes('helicopter')"));
  assert.ok(evaluate('rareAirQuestions.every((_, id) => rareAirAnswers(id).every(a => rareAirCheck(id, a.word).match?.fuel === a.fuel))'));
});

test('classroom authorization, score recomputation and exactly-once save using a fictional roster', () => {
  const tester = 'jordan.example@ofarrellschool.org';
  const props = new Map([['SPREADSHEET_ID', 'mock-sheet'], ['CLASSROOM_MODE', 'test'],
    ['TEST_EMAIL', tester], ['TICKET_SECRET', 'mock-secret'],
    ['TEACHER_EMAILS', 'teacher.example@ofarrellschool.org']]);
  let email = tester;
  const data = {
    Roster: [['School email', 'Student name'], [tester, 'Jordan Example'],
      ['avery.example@ofarrellschool.org', 'Avery Example']],
    Flights: [['Round ID', 'Completed at', 'School email', 'Fuel', 'Reached Pluto']]
  };
  const sheet = rows => ({
    getLastRow: () => rows.length,
    getDataRange: () => ({getDisplayValues: () => rows, getValues: () => rows}),
    appendRow: row => rows.push(row),
    getRange: (row, col, count, width) => ({
      getDisplayValues: () => rows.slice(row - 1, row - 1 + count).map(r => r.slice(col - 1, col - 1 + width)),
      setValues: values => values.forEach((valuesRow, i) => valuesRow.forEach((value, j) => { rows[row - 1 + i][col - 1 + j] = value; })),
      createTextFinder: id => ({matchEntireCell: () => ({findNext: () => rows.some(r => r[0] === id)})})
    })
  });
  const context = vm.createContext({
    CacheService: {getScriptCache: () => ({get: () => null, put() {}})},
    Session: {getActiveUser: () => ({getEmail: () => email})},
    PropertiesService: {getScriptProperties: () => ({getProperty: key => props.get(key)})},
    SpreadsheetApp: {openById: () => ({getSheetByName: name => sheet(data[name])}), flush() {}},
    LockService: {getScriptLock: () => ({waitLock() {}, releaseLock() {}})},
    Utilities: {
      getUuid: () => 'b5d5bc12-2e4e-44a2-99b5-1f20c6c1eeea',
      computeHmacSha256Signature: (payload, key) => createHmac('sha256', key).update(payload).digest(),
      base64EncodeWebSafe: bytes => bytes.toString('base64').replaceAll('+', '-').replaceAll('/', '_')
    }
  });
  const run = code => vm.runInContext(code, context);
  run(rules + '\n' + backend);
  run('const round = beginFlight(); const words = rareAirRoute(round.seed).map(id => rareAirAnswers(id).reduce((best, answer) => answer.fuel > best.fuel ? answer : best).word);');
  assert.throws(() => run('recordFlight({...round, seed: round.seed + 1}, words)'), /Invalid classroom flight/);
  assert.throws(() => run("recordFlight(round, ['injected', ...words.slice(1)])"), /Invalid classroom answer/);
  email = 'avery.example@ofarrellschool.org';
  assert.throws(() => run('beginFlight()'), /access denied/);
  props.set('CLASSROOM_MODE', 'live');
  assert.throws(() => run('recordFlight(round, words)'), /Invalid classroom flight/);
  email = 'off-list@ofarrellschool.org';
  assert.throws(() => run('beginFlight()'), /access denied/);
  email = '';
  assert.throws(() => run('beginFlight()'), /access denied/);
  email = tester;
  run('recordFlight(round, words); recordFlight(round, words);');
  assert.equal(data.Flights.length, 2);
  assert.equal(data.Flights[1][2], tester);
  assert.equal(data.Flights[1][3], 30);
  assert.equal(data.Flights[1][4], true);
  assert.equal(data.Flights[0][5], 'Scoring version');
  assert.equal(data.Flights[1][5], 'english-usage-1');
  assert.throws(() => run("recordFlight({...round, scoringVersion: 'old'}, words)"), /game was updated/);
  run("const modest = {...round, id: 'a5d5bc12-2e4e-44a2-99b5-1f20c6c1eeea'}; modest.signature = signTicket_('jordan.example@ofarrellschool.org', modest); const modestWords = rareAirRoute(modest.seed).map(id => rareAirAnswers(id).find(a => a.fuel <= 4).word); recordFlight(modest, modestWords);");
  assert.ok(data.Flights[2][3] <= 24);
  assert.equal(data.Flights[2][4], false);
  assert.throws(() => run('getTeacherDisplay()'), /Teacher access required/);
  const date = run('new Date()');
  data.Roster.push(['casey.example@ofarrellschool.org', 'Casey Example']);
  data.Flights.push(['replay', date, tester, 10, false],
    ['avery-first', date, 'avery.example@ofarrellschool.org', 0, false, 'english-usage-1'],
    ['off-roster', date, 'off-list@ofarrellschool.org', 24, true],
    ['casey-legacy', date, 'casey.example@ofarrellschool.org', 24, true]);
  email = 'teacher.example@ofarrellschool.org';
  const display = () => JSON.parse(run('JSON.stringify(getTeacherDisplay())'));
  assert.deepEqual(display(), {
    students: [{name: 'Jordan Example', done: true}, {name: 'Avery Example', done: true},
      {name: 'Casey Example', done: true}],
    top: [{name: 'Jordan Example', fuel: 30}, {name: 'Avery Example', fuel: 0}]
  });
  props.set('CLASSROOM_MODE', 'test');
  assert.equal(display().students.length, 1);
  props.set('ACCESS_MODE', 'code');
  props.set('CLASS_CODE', 'fictional-class');
  props.set('TEACHER_PIN', 'fictional-teacher-pin');
  props.set('CLASSROOM_MODE', 'live');
  email = '';
  assert.throws(() => run("getClassPilots('wrong')"), /Check your code/);
  const pilots = JSON.parse(run("JSON.stringify(getClassPilots('fictional-class'))"));
  assert.equal(pilots.length, 3);
  assert.ok(pilots.every(pilot => !pilot.id.includes('@') && Object.keys(pilot).length === 2));
  assert.throws(() => run("getTeacherDisplay('fictional-class')"), /Check your code/);
  assert.equal(run("getTeacherDisplay('fictional-teacher-pin').students.length"), 3);
  run("const access = {classCode: 'fictional-class', studentId: getClassPilots('fictional-class')[0].id}; const codeRound = beginFlight(access);");
  assert.throws(() => run('beginFlight({...access, studentId: \'invalid\'})'), /Choose your name/);
  assert.throws(() => run('recordFlight(codeRound, words, {...access, studentId: getClassPilots(access.classCode)[1].id})'), /Invalid classroom flight/);
  run('recordFlight(codeRound, words, access)');
  props.set('CLASSROOM_MODE', 'paused');
  assert.throws(() => run("getClassPilots('fictional-class')"), /paused/);

});

 test('reading accepts less obvious real-world answers, plurals and spelling help', () => {
  const evaluate = code => vm.runInNewContext(rules + '\n' + code);
  for (const word of ['billboard', 'billboards', 'subtitles', 'braille', 'receipt', 'street sign']) {
    assert.ok(evaluate(`rareAirCheck(22, ${JSON.stringify(word)}).match.fuel`) >= 3);
  }
  assert.ok(evaluate("rareAirCheck(22, 'bilboard').suggestions.includes('billboard')"));
  assert.equal(evaluate("rareAirCheck(22, 'helicopter').match"), undefined);
});

test('expanded bank supports everyday variants without accepting unrelated words', () => {
  const evaluate = code => vm.runInNewContext(rules + '\n' + code);
  assert.equal(evaluate('rareAirQuestions.length'), 48);
  const cases = [[0, 'a bunny'], [0, 'the guinea pigs'], [3, 'my sneakers'],
    [16, 'boxes'], [17, 'libraries'], [18, 'oysters'], [21, 'dragonflies'],
    [22, 'a billboard'], [22, 'some comic books'], [30, 'hot cocoa'],
    [31, 'carrots'], [32, 'pencil boxes'], [40, 'vet'], [46, 'plushie']];
  for (const [id, text] of cases) {
    assert.ok(evaluate(`rareAirCheck(${id}, ${JSON.stringify(text)}).match`), text);
  }
  assert.equal(evaluate("rareAirCheck(21, 'spider').match"), undefined);
  assert.equal(evaluate("rareAirCheck(21, 'tick').match"), undefined);
  assert.equal(evaluate("rareAirCheck(12, 'penguin').match"), undefined);
  assert.equal(evaluate("rareAirCheck(22, 'banana').match"), undefined);
  assert.ok(evaluate('rareAirQuestions.every(row => row.length === 2 && row.every(value => typeof value === "string" && value.length))'));
  const visited = new Set();
  for (let seed = 0; seed < 100; seed++) {
    for (const id of evaluate(`rareAirRoute(${seed})`)) visited.add(id);
  }
  assert.equal(visited.size, 48);
});

test('rarity comes from measured usage and ignores answer order, inflection and spelling', () => {
  const context = vm.createContext({});
  const evaluate = code => vm.runInContext(code, context);
  evaluate(rules);
  assert.equal(evaluate("rareAirCheck(0, 'dog').match.fuel"), 2);
  assert.equal(evaluate("rareAirCheck(0, 'axolotl').match.fuel"), 5);
  assert.equal(evaluate("rareAirCheck(22, 'book').match.fuel"), 2);
  assert.equal(evaluate("rareAirCheck(22, 'billboard').match.fuel"), 4);
  for (const [id, a, b] of [[0, 'puppies', 'dog'], [0, 'a bunny', 'rabbit'], [9, 'tv', 'television'], [22, 'a billboard', 'billboards']]) {
    assert.equal(evaluate(`rareAirCheck(${id}, ${JSON.stringify(a)}).match?.fuel`),
      evaluate(`rareAirCheck(${id}, ${JSON.stringify(b)}).match?.fuel`));
  }
  const before = evaluate("rareAirCheck(22, 'billboard').match.fuel");
  evaluate("rareAirQuestions[22][1] = rareAirQuestions[22][1].split('|').reverse().join('|')");
  assert.equal(evaluate("rareAirCheck(22, 'billboard').match.fuel"), before);
  assert.equal(evaluate("rareAirScore('not a recorded answer').fuel"), 1);
  assert.equal(evaluate("rareAirCheck(22, 'nonsensewordzzz').match"), undefined);
  assert.ok(evaluate('rareAirQuestions.every((_, id) => rareAirAnswers(id).every(a => a.fuel >= 1 && a.fuel <= 5 && Number.isInteger(a.fuel)))'));
});

test('Pluto requires a strong complete flight and all planet markers have fixed boundaries', () => {
  const evaluate = code => vm.runInNewContext(rules + '\n' + code);
  assert.equal(evaluate('RARE_AIR_GOAL'), 27);
  assert.equal(evaluate('rareAirStops.length'), 9);
  assert.equal(evaluate('rareAirDestination(0).name'), 'Earth');
  assert.equal(evaluate('rareAirDestination(6).name'), 'Mars');
  assert.equal(evaluate('rareAirDestination(10).name'), 'Jupiter');
  assert.equal(evaluate('rareAirDestination(14).name'), 'Saturn');
  assert.equal(evaluate('rareAirDestination(18).name'), 'Uranus');
  assert.equal(evaluate('rareAirDestination(22).name'), 'Neptune');
  assert.equal(evaluate('rareAirDestination(26).name'), 'Neptune');
  assert.equal(evaluate('rareAirDestination(27).name'), 'Pluto');
  assert.equal(evaluate('rareAirDestination(30).name'), 'Pluto');
  assert.ok(evaluate('RARE_AIR_TURNS * 2 < RARE_AIR_GOAL'));
  assert.ok(evaluate('(RARE_AIR_TURNS - 1) * RARE_AIR_MAX_FUEL < RARE_AIR_GOAL'));
  assert.ok(evaluate('rareAirQuestions.every((_, id) => rareAirAnswers(id).some(a => a.fuel === RARE_AIR_MAX_FUEL))'));
});
