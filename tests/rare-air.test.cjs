const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHmac} = require('node:crypto');
const assert = require('node:assert/strict');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const source = files => files.map(file => readFileSync(path.join(root, file), 'utf8')).join('\n');
const rules = source(['dist/rare-air/questions.js', 'dist/rare-air/rules.js']);
const backend = source(['classroom/rare-air/Code.gs']);

test('route is deterministic with six unique questions and both fuel tiers', () => {
  const evaluate = code => vm.runInNewContext(rules + '\n' + code);
  const route = evaluate('rareAirRoute(5)');
  assert.equal(route.length, 6);
  assert.equal(new Set(route).size, 6);
  assert.deepEqual(Array.from(route), Array.from(evaluate('rareAirRoute(5)')));
  assert.equal(evaluate("rareAirCheck(6, 'BIKES').match.fuel"), 2);
  assert.equal(evaluate("rareAirCheck(6, 'helicopter').match.fuel"), 4);
  assert.equal(evaluate("rareAirCheck(6, 'helecopter').match"), undefined);
  assert.ok(evaluate("rareAirCheck(6, 'helecopter').suggestions.includes('helicopter')"));
  assert.ok(evaluate('rareAirQuestions.every((_, id) => rareAirAnswers(id).every(a => rareAirCheck(id, a.word).match?.fuel === a.fuel))'));
});

test('classroom authorization, score recomputation and exactly-once save using a fictional roster', () => {
  const tester = 'jordan.example@ofarrellschool.org';
  const props = new Map([['SPREADSHEET_ID', 'mock-sheet'], ['CLASSROOM_MODE', 'test'],
    ['TEST_EMAIL', tester], ['TICKET_SECRET', 'mock-secret']]);
  let email = tester;
  const data = {
    Roster: [['School email', 'Student name'], [tester, 'Jordan Example'],
      ['avery.example@ofarrellschool.org', 'Avery Example']],
    Flights: [['Round ID', 'Completed at', 'School email', 'Fuel', 'Reached Pluto']]
  };
  const sheet = rows => ({
    getLastRow: () => rows.length,
    appendRow: row => rows.push(row),
    getRange: (row, col, count, width) => ({
      getDisplayValues: () => rows.slice(row - 1, row - 1 + count).map(r => r.slice(col - 1, col - 1 + width)),
      createTextFinder: id => ({matchEntireCell: () => ({findNext: () => rows.some(r => r[0] === id)})})
    })
  });
  const context = vm.createContext({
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
  run('const round = beginFlight(); const words = rareAirRoute(round.seed).map(id => rareAirAnswers(id).find(a => a.fuel === 4).word);');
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
  assert.equal(data.Flights[1][3], 24);
  assert.equal(data.Flights[1][4], true);
});
