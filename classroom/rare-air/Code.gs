const RARE_AIR_DOMAIN = '@ofarrellschool.org';
const ROSTER_HEADERS = ['School email', 'Student name'];
const FLIGHT_HEADERS = ['Round ID', 'Completed at', 'School email', 'Fuel', 'Reached Pluto'];

function doGet(event) {
  try {
    if (event?.parameter?.view === 'teacher') {
      if (!codeAccess_()) requireTeacher_();
      return HtmlService.createHtmlOutputFromFile('Teacher').setTitle('Rare Air Teacher Display');
    }
    if (!codeAccess_()) studentEmail_();
    const template = HtmlService.createTemplateFromFile('Index');
    template.codeAccess = codeAccess_();
    return template.evaluate().setTitle('Rare Air Classroom');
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

function codeAccess_() {
  return PropertiesService.getScriptProperties().getProperty('ACCESS_MODE') === 'code';
}

function checkCode_(value, property) {
  if (typeof value !== 'string' || value.length > 100) throw new Error('Check your code and try again.');
  const cache = CacheService.getScriptCache();
  const key = 'attempts:' + property;
  const attempts = Number(cache.get(key) || 0);
  if (attempts >= 100) throw new Error('Too many attempts. Please wait a minute.');
  const expected = requiredProperty_(property);
  if (expected.length < 8 || value.trim() !== expected) {
    cache.put(key, String(attempts + 1), 60);
    throw new Error('Check your code and try again.');
  }
}

function codeRoster_() {
  const mode = requiredProperty_('CLASSROOM_MODE');
  if (mode !== 'test' && mode !== 'live') throw new Error('Classroom is paused.');
  const rows = classroomSheet_('Roster', ROSTER_HEADERS).getDataRange().getDisplayValues().slice(1);
  const test = mode === 'test' ? requiredProperty_('TEST_EMAIL').trim().toLowerCase() : '';
  return rows.filter(([id, name]) => id && name.trim() && (!test || id.trim().toLowerCase() === test))
    .map(([id, name]) => ({id: id.trim().toLowerCase(), name: name.trim()}));
}

function publicStudent_(student) {
  return {id: Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(student.id,
    requiredProperty_('TICKET_SECRET'))), name: student.name};
}

function getClassPilots(classCode) {
  if (!codeAccess_()) throw new Error('Class code access unavailable.');
  checkCode_(classCode, 'CLASS_CODE');
  return codeRoster_().map(publicStudent_);
}

function flightStudent_(access) {
  if (!codeAccess_()) return studentEmail_();
  checkCode_(access?.classCode, 'CLASS_CODE');
  const student = codeRoster_().find(student => publicStudent_(student).id === access?.studentId);
  if (!student) throw new Error('Choose your name to start.');
  return student.id;
}

function signTicket_(email, round) {
  const payload = [email, round.id, round.seed, round.started, RARE_AIR_TURNS, round.scoringVersion].join('|');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, requiredProperty_('TICKET_SECRET')));
}

function beginFlight(access) {
  const email = flightStudent_(access);
  const id = Utilities.getUuid();
  const round = {id, seed: parseInt(id.slice(0, 8), 16), started: Date.now(), scoringVersion: RARE_AIR_SCORING_VERSION};
  round.signature = signTicket_(email, round);
  return round;
}

function recordFlight(round, responses, access) {
  const email = flightStudent_(access);
  if (round && round.scoringVersion !== RARE_AIR_SCORING_VERSION) throw new Error('The game was updated. Reload and start a new flight.');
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
    const scoringHeader = flights.getRange(1, 6, 1, 1);
    const header = scoringHeader.getDisplayValues()[0][0];
    if (!header) scoringHeader.setValues([['Scoring version']]);
    else if (header !== 'Scoring version') throw new Error('Classroom configuration is incomplete.');
    flights.appendRow([round.id, new Date(), email, fuel, fuel >= RARE_AIR_GOAL, RARE_AIR_SCORING_VERSION]);
    SpreadsheetApp.flush();
    return {saved: true};
  } finally {
    lock.releaseLock();
  }
}

function requireTeacher_(pin) {
  if (codeAccess_()) return checkCode_(pin, 'TEACHER_PIN');
  const email = Session.getActiveUser().getEmail().trim().toLowerCase();
  const teachers = requiredProperty_('TEACHER_EMAILS').toLowerCase().split(',').map(value => value.trim());
  if (!email.endsWith(RARE_AIR_DOMAIN) || !teachers.includes(email)) {
    throw new Error('Teacher access required.');
  }
}

function getTeacherDisplay(pin) {
  requireTeacher_(pin);
  const mode = requiredProperty_('CLASSROOM_MODE');
  if (mode !== 'live' && mode !== 'test') throw new Error('Classroom display unavailable.');
  const testEmail = mode === 'test' ? requiredProperty_('TEST_EMAIL').trim().toLowerCase() : '';
  const roster = classroomSheet_('Roster', ROSTER_HEADERS).getDataRange().getDisplayValues().slice(1);
  const flights = classroomSheet_('Flights', FLIGHT_HEADERS).getDataRange().getValues().slice(1);
  const best = new Map();
  const completed = new Set();
  for (const [, date, address, fuel, , scoringVersion] of flights) {
    if (typeof address !== 'string' || !Number.isInteger(fuel) || fuel < 0 ||
      fuel > RARE_AIR_TURNS * RARE_AIR_MAX_FUEL || !(date instanceof Date) || !Number.isFinite(date.getTime())) continue;
    const email = address.trim().toLowerCase();
    completed.add(email);
    if (scoringVersion !== RARE_AIR_SCORING_VERSION) continue;
    const time = date.getTime();
    const previous = best.get(email);
    if (!previous || fuel > previous.fuel || (fuel === previous.fuel && time < previous.time)) {
      best.set(email, {fuel, time});
    }
  }
  const seen = new Set();
  const students = [];
  for (const [address, name] of roster) {
    const email = address.trim().toLowerCase();
    if ((!codeAccess_() && !email.endsWith(RARE_AIR_DOMAIN)) || !email || !name.trim() || seen.has(email) ||
      (mode === 'test' && email !== testEmail)) continue;
    seen.add(email);
    students.push({name: name.trim(), done: completed.has(email), score: best.get(email) || null});
  }
  const top = students.filter(student => student.score).sort((a, b) =>
    b.score.fuel - a.score.fuel || a.score.time - b.score.time || a.name.localeCompare(b.name)
  ).slice(0, 3);
  return {
    students: students.map(({name, done}) => ({name, done})),
    top: top.map(({name, score}) => ({name, fuel: score.fuel}))
  };
}
