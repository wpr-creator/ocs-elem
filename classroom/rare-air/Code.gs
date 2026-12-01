const RARE_AIR_DOMAIN = '@ofarrellschool.org';
const ROSTER_HEADERS = ['School email', 'Student name'];
const FLIGHT_HEADERS = ['Round ID', 'Completed at', 'School email', 'Fuel', 'Reached Pluto'];

function doGet() {
  try {
    studentEmail_();
    return HtmlService.createHtmlOutputFromFile('Index').setTitle('Rare Air Classroom');
  } catch (_) {
    return HtmlService.createHtmlOutput('<meta name="viewport" content="width=device-width, initial-scale=1"><h1>Classroom flight unavailable</h1><p>Sign in with your school account and ask your teacher for help.</p>');
  }
}

function initializeRareAir_() {
  const properties = PropertiesService.getScriptProperties();
  const spreadsheet = SpreadsheetApp.openById(requiredProperty_('SPREADSHEET_ID'));
  [[ 'Roster', ROSTER_HEADERS ], [ 'Flights', FLIGHT_HEADERS ]].forEach(([name, headers]) => {
    const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
    checkHeaders_(sheet, headers);
  });
  if (!properties.getProperty('TICKET_SECRET')) {
    properties.setProperty('TICKET_SECRET', Utilities.getUuid() + Utilities.getUuid());
  }
}

function requiredProperty_(name) {
  const value = PropertiesService.getScriptProperties().getProperty(name);
  if (!value) throw new Error('Classroom configuration is incomplete.');
  return value;
}

function checkHeaders_(sheet, headers) {
  if (!sheet || sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0]
    .some((value, i) => value !== headers[i])) {
    throw new Error('Classroom configuration is incomplete.');
  }
  return sheet;
}

function classroomSheet_(name, headers) {
  return checkHeaders_(SpreadsheetApp.openById(requiredProperty_('SPREADSHEET_ID')).getSheetByName(name), headers);
}

function studentEmail_() {
  const email = Session.getActiveUser().getEmail().toLowerCase().trim();
  if (!email.endsWith(RARE_AIR_DOMAIN)) throw new Error('Classroom access denied.');
  const mode = requiredProperty_('CLASSROOM_MODE');
  if (mode !== 'live' && mode !== 'test') throw new Error('Classroom access denied.');
  if (mode === 'test' && email !== requiredProperty_('TEST_EMAIL').trim().toLowerCase()) {
    throw new Error('Classroom access denied.');
  }
  const roster = classroomSheet_('Roster', ROSTER_HEADERS);
  const lastRow = roster.getLastRow();
  const rows = lastRow < 2 ? [] : roster.getRange(2, 1, lastRow - 1, 2).getDisplayValues();
  const matches = rows.filter(([address, name]) => address.trim().toLowerCase() === email && name.trim());
  if (matches.length !== 1) throw new Error('Classroom access denied.');
  return email;
}

function signTicket_(email, round) {
  const payload = [email, round.id, round.seed, round.started, RARE_AIR_TURNS].join('|');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, requiredProperty_('TICKET_SECRET')));
}

function beginFlight() {
  const email = studentEmail_();
  const id = Utilities.getUuid();
  const round = {id, seed: parseInt(id.slice(0, 8), 16), started: Date.now()};
  round.signature = signTicket_(email, round);
  return round;
}

function recordFlight(round, responses) {
  const email = studentEmail_();
  if (!round || typeof round.id !== 'string' || !/^[\da-f-]{36}$/.test(round.id) ||
    !Number.isInteger(round.seed) || round.seed < 0 || round.seed > 4294967295 ||
    !Number.isSafeInteger(round.started) || round.started > Date.now() ||
    typeof round.signature !== 'string' || round.signature.length !== 44 ||
    !Array.isArray(responses) || responses.length !== RARE_AIR_TURNS) {
    throw new Error('Invalid classroom flight.');
  }
  const expected = signTicket_(email, round);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) {
    difference |= expected.charCodeAt(i) ^ round.signature.charCodeAt(i);
  }
  if (difference) throw new Error('Invalid classroom flight.');
  const route = rareAirRoute(round.seed);
  const fuel = responses.reduce((total, word, i) => {
    if (word === null) return total;
    const match = rareAirAnswers(route[i]).find(answer => answer.word === word);
    if (!match) throw new Error('Invalid classroom answer.');
    return total + match.fuel;
  }, 0);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const flights = classroomSheet_('Flights', FLIGHT_HEADERS);
    const lastRow = flights.getLastRow();
    if (lastRow > 1 && flights.getRange(2, 1, lastRow - 1, 1)
      .createTextFinder(round.id).matchEntireCell(true).findNext()) return {saved: true};
    if (Date.now() - round.started > 8 * 60 * 60 * 1000) throw new Error('Classroom flight expired.');
    flights.appendRow([round.id, new Date(), email, fuel, fuel >= RARE_AIR_GOAL]);
    SpreadsheetApp.flush();
    return {saved: true};
  } finally {
    lock.releaseLock();
  }
}
