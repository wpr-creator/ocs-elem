(() => {
  const byId = id => document.getElementById(id);
  const classroomMode = typeof RARE_AIR_CLASSROOM !== 'undefined';
  const classroom = classroomMode ? globalThis.google?.script?.run : null;
  const canvas = byId('flight');
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sprite = [
    '..............W........',
    '.............WWW.......',
    '...........WWWWWS......',
    '.......RRRWWWWWWSSS....',
    '......RRWWBBBBWWWWWS...',
    'OOO..RRWWBHHHBBWWWWWS..',
    'YYOOSRWWBHHDBBBWWWWWS.',
    'YYYYSRWWBHGGGBBWWWWWWWS',
    'YYOOSRWWBBHBBBBWWWWWS.',
    'OOO..RRWWBBBBWWWWWSS...',
    '......RRWWWWWWSSSS.....',
    '.......RRRWWSSSS.......',
    '...........RSS.........'
  ];
  const palette = {W:'#f7f2e7', S:'#a6b4d6', B:'#306687', H:'#c38362',
    D:'#12192e', G:'#ffce64', R:'#f5839d', O:'#ef8557', Y:'#ffda85'};

  const pilots = [
    {name: 'Captain Falcon', trim: '#f5839d', fur: '#c38362', face: '#ffce64',
      pixels: ['..FFF...', '.FFFFF..', '.FFDF...', '.FFFFSS.', '..FFFF..', '...F....']},
    {name: 'Commander Owl', trim: '#b091f4', fur: '#e1a482', face: '#ffe7bc',
      pixels: ['.F...F..', '.FFFFF..', '.SDSDS..', '.SSFSS..', '..FFF...', '...F....']},
    {name: 'Major Frog', trim: '#64b4de', fur: '#88f3a9', face: '#e4f889',
      pixels: ['........', '.FF.FF..', '.FD.FD..', '.FFFFF..', '.SSSSS..', '..FFF...']},
    {name: 'Cadet Raccoon', trim: '#eda270', fur: '#a6afcb', face: '#eee7e2',
      pixels: ['.F...F..', '.SFFFS..', '.FDFDF..', '.SDFDS..', '..SSS...', '...D....']},
    {name: 'Lieutenant Fox', trim: '#f4b26a', fur: '#e88b4a', face: '#fff0d6',
      pixels: ['F.....F.', 'FF...FF.', '.FFFFF..', '.FDSDF..', '..SDS...', '...S....']},
    {name: 'Pilot Penguin', trim: '#8ecbeb', fur: '#26384e', face: '#fff8e8',
      pixels: ['..FFF...', '.FFFFF..', '.SDSDS..', '.SSSSS..', '.FSSSF..', '..SSS...']},
    {name: 'Admiral Cat', trim: '#f1a5d5', fur: '#c9a4e5', face: '#ffe9e5',
      pixels: ['F.....F.', 'FF...FF.', '.FFFFF..', '.FDFDF..', '.SSDSS..', '..SSS...']},
    {name: 'Scout Axolotl', trim: '#81decf', fur: '#ef9fbc', face: '#ffd4df',
      pixels: ['F.F.F.F.', '.FFFFF..', 'FSDSDSF.', '.FFFFF..', 'F.SSS.F.', '..FFF...']}
  ];
  let pilot = pilots[0];

  function drawPilot(context, option, x, y, scale) {
    const colors = {F: option.fur, S: option.face, D: '#12192e'};
    option.pixels.forEach((row, r) => [...row].forEach((pixel, c) => {
      if (pixel === '.') return;
      context.fillStyle = colors[pixel];
      context.fillRect(x + c * scale, y + r * scale, scale, scale);
    }));
  }

  function stars() {
    for (let i = 1; i < 77; i++) {
      const x = (i * 59 + i * i * 17) % 415;
      const y = (i * 37 + i * i * 7) % 91;
      ctx.fillStyle = i % 7 ? '#606d9f' : '#dfd7f5';
      ctx.fillRect(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2);
    }
  }

  function planet(x, y, radius, base, patches, phase) {
    for (let row = -radius; row <= radius; row++) {
      for (let col = -radius; col <= radius; col++) {
        if (row * row + col * col > radius * radius) continue;
        const pattern = Math.sin(col * .23 + phase) + Math.cos(row * .27 + col * .11);
        ctx.fillStyle = row + col > radius ? patches[2] : pattern > .78 ? patches[0] :
          pattern < -.95 ? patches[1] : base;
        ctx.fillRect(x + col, y + row, 1, 1);
      }
    }
  }

  function draw(distance) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars();
    ctx.fillStyle = '#576894';
    for (let x = 52; x < 379; x += 8) ctx.fillRect(x, 57, 3, 1);
    planet(38, 63, 28, '#598bdd', ['#7dd7aa', '#c5eafa', '#3e5bb1'], 2);
    planet(384, 54, 16, '#ca9a9e', ['#f3ceb0', '#976e90', '#a97890'], 4);
    const x = Math.round(32 + Math.min(distance, RARE_AIR_GOAL) / RARE_AIR_GOAL * 296);
    const y = Math.round(36 - Math.sin(Math.min(distance, RARE_AIR_GOAL) / RARE_AIR_GOAL * Math.PI) * 16);
    sprite.forEach((row, r) => [...row].forEach((pixel, c) => {
      if (pixel === '.') return;
      ctx.fillStyle = pixel === 'R' ? pilot.trim : 'HGD'.includes(pixel) ? palette.B : palette[pixel];
      ctx.fillRect(x + c * 2, y + r * 2, 2, 2);
    }));
    drawPilot(ctx, pilot, x + 20, y + 8, 1);
  }

  let animation = 0;
  function animate(from, to) {
    cancelAnimationFrame(animation);
    if (motion.matches) return draw(to);
    const start = performance.now();
    function frame(time) {
      const fraction = Math.min((time - start) / 540, 1);
      draw(from + (to - from) * (1 - (1 - fraction) ** 3));
      if (fraction < 1) animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }

  const welcome = byId('welcome');
  const play = byId('play');
  const result = byId('result');
  const question = byId('question');
  const form = byId('answer-form');
  const answer = byId('answer');
  const feedback = byId('feedback');
  const choices = byId('choices');
  const next = byId('next');
  const skip = byId('skip');
  const again = byId('again');
  const retry = byId('retry');
  const start = byId('start');
  const saveStatus = byId('save-status');
  let route, ticket, responses, fuel, tries, waitingForNext;
  let classAccess;

  function showTurn() {
    tries = 0;
    waitingForNext = false;
    form.hidden = skip.hidden = false;
    next.hidden = choices.hidden = true;
    answer.value = feedback.textContent = '';
    choices.replaceChildren();
    byId('turn').textContent = `Question ${responses.length + 1} of ${RARE_AIR_TURNS}`;
    question.textContent = rareAirQuestions[route[responses.length]][0];
    question.focus();
  }

  function launch(round) {
    ticket = round;
    route = rareAirRoute(round.seed);
    responses = [];
    fuel = 0;
    byId('fuel').value = 0;
    byId('fuel-label').textContent = '0 of 18 fuel';
    animate(0, 0);
    welcome.hidden = result.hidden = true;
    play.hidden = false;
    showTurn();
  }

  function requestLaunch(button, error) {
    if (!classroomMode) return launch({seed: Math.floor(Math.random() * 4294967296)});
    if (!classroom) {
      error.textContent = 'Classroom connection unavailable. Reload or ask your teacher.';
      return;
    }
    button.disabled = true;
    classroom.withSuccessHandler(round => {
      button.disabled = false;
      launch(round);
    }).withFailureHandler(() => {
      button.disabled = false;
      error.textContent = 'Could not start a classroom flight. Ask your teacher, or try again.';
    }).beginFlight(classAccess || null);
  }

  function commit(match, message) {
    if (waitingForNext) return;
    waitingForNext = true;
    responses.push(match?.word ?? null);
    const oldFuel = fuel;
    fuel += match?.fuel ?? 0;
    if (fuel !== oldFuel) animate(oldFuel, fuel);
    byId('fuel').value = Math.min(fuel, RARE_AIR_GOAL);
    byId('fuel-label').textContent = `${fuel} of ${RARE_AIR_GOAL} fuel`;
    feedback.textContent = message || `${match.word} works! +${match.fuel} fuel.`;
    form.hidden = skip.hidden = choices.hidden = true;
    next.textContent = responses.length === RARE_AIR_TURNS ? 'See flight results' : 'Next question';
    next.hidden = false;
    next.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (waitingForNext) return;
    choices.replaceChildren();
    choices.hidden = true;
    const id = route[responses.length];
    const checked = rareAirCheck(id, answer.value);
    if (checked.match) return commit(checked.match);
    tries++;
    if (checked.suggestions?.length) {
      feedback.textContent = 'Did you mean one of these? Choose the word you meant.';
      for (const word of checked.suggestions) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = word;
        button.addEventListener('click', () => commit(rareAirCheck(id, word).match));
        choices.append(button);
      }
      choices.hidden = false;
      choices.firstElementChild.focus();
    } else {
      feedback.textContent = tries > 1 ? 'You can try a different word or skip this question.' :
        'Our word list may be missing your idea. Try another answer or ask your teacher.';
    }
  });

  function saveFlight() {
    saveStatus.textContent = 'Saving your flight…';
    retry.hidden = true;
    again.disabled = true;
    classroom.withSuccessHandler(() => {
      saveStatus.textContent = 'Your teacher can see that you finished.';
      again.disabled = false;
    }).withFailureHandler(() => {
      saveStatus.textContent = 'Your flight could not be saved. Try again or ask your teacher.';
      retry.hidden = false;
    }).recordFlight(ticket, responses, classAccess || null);
  }

  function finish() {
    play.hidden = true;
    result.hidden = false;
    byId('finish-title').textContent = fuel >= RARE_AIR_GOAL ? 'You reached Pluto!' : 'Flight complete!';
    byId('finish-text').textContent = fuel >= RARE_AIR_GOAL
      ? `Your astronaut made it with ${fuel} fuel.`
      : `You earned ${fuel} fuel. Try some less common words on your next flight!`;
    byId('finish-title').focus();
    saveStatus.textContent = '';
    if (classroomMode) saveFlight();
  }

  start.addEventListener('click', () => requestLaunch(start, byId('practice-note')));
  again.addEventListener('click', () => {
    byId('fuel').value = 0;
    byId('fuel-label').textContent = '0 of 18 fuel';
    animate(0, 0);
    result.hidden = true;
    welcome.hidden = false;
    start.focus();
  });
  retry.addEventListener('click', saveFlight);
  next.addEventListener('click', () => responses.length === RARE_AIR_TURNS ? finish() : showTurn());
  skip.addEventListener('click', () => commit(null, 'Question skipped. Ready for the next step?'));
  if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
    const listen = byId('listen');
    listen.hidden = false;
    listen.addEventListener('click', () => {
      speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(question.textContent);
      speech.lang = 'en-US';
      speech.rate = .9;
      speechSynthesis.speak(speech);
    });
  }
  if (!classroomMode) {
    const adjectives = ['Wiggly', 'Jazzy', 'Bouncy', 'Zippy', 'Snazzy', 'Silly', 'Dizzy', 'Fuzzy'];
    const nouns = ['Noodle', 'Pickle', 'Waffle', 'Muffin', 'Penguin', 'Marshmallow', 'Pancake', 'Pretzel'];
    let index = -1;
    function newName() {
      const count = adjectives.length * nouns.length;
      const first = index === -1;
      index = (index + 1 + Math.floor(Math.random() * (first ? count : count - 1))) % count;
      const callSign = `${adjectives[Math.floor(index / nouns.length)]} ${nouns[index % nouns.length]}`;
      byId('call-sign').textContent = callSign;
      byId('mode').textContent = callSign;
    }
    byId('shuffle').addEventListener('click', newName);
    newName();
  } else {
    byId('call-sign-controls').hidden = true;
    byId('mode').hidden = true;
    byId('home').closest('header').hidden = true;
    byId('home').hidden = true;
    byId('practice-note').textContent = 'Your teacher can see your completed flights.';
    if (typeof RARE_AIR_CODE_ACCESS !== 'undefined') {
      start.disabled = true;
      const setup = document.createElement('form');
      const codeLabel = document.createElement('label');
      codeLabel.textContent = 'Class code';
      const code = document.createElement('input');
      code.type = 'password'; code.autocomplete = 'off'; code.required = true;
      codeLabel.append(code);
      const join = document.createElement('button');
      join.type = 'submit'; join.textContent = 'Join class';
      const pilotLabel = document.createElement('label');
      pilotLabel.textContent = 'Your name';
      const select = document.createElement('select');
      select.required = true; pilotLabel.append(select); pilotLabel.hidden = true;
      setup.append(codeLabel, join, pilotLabel);
      welcome.insertBefore(setup, start);
      code.addEventListener('input', () => { start.disabled = true; classAccess = undefined; pilotLabel.hidden = true; });
      select.addEventListener('change', () => {
        classAccess = {classCode: code.value.trim(), studentId: select.value};
        start.disabled = !select.value;
      });
      function joinClass() {
        join.disabled = true; start.disabled = true;
        classroom.withSuccessHandler(students => {
          join.disabled = false;
          select.replaceChildren(new Option('Choose your name', ''));
          students.forEach(student => select.add(new Option(student.name, student.id)));
          pilotLabel.hidden = false;
          byId('practice-note').textContent = students.length ? 'Choose your own name. Your teacher can see completed flights.' : 'Your teacher needs to add the class roster.';
          select.focus();
        }).withFailureHandler(() => {
          join.disabled = false; codeLabel.hidden = join.hidden = false;
          byId('practice-note').textContent = 'Could not join. Check the class code with your teacher.';
        }).getClassPilots(code.value.trim());
      }
      setup.addEventListener('submit', event => { event.preventDefault(); joinClass(); });
      globalThis.google?.script?.url?.getLocation(location => {
        const linkedCode = new URLSearchParams(location.hash).get('class');
        if (!linkedCode) return;
        code.value = linkedCode;
        codeLabel.hidden = join.hidden = true;
        byId('practice-note').textContent = 'Joining your class…';
        joinClass();
      });
    }

  }
  const buttons = pilots.map(option => {
    const button = document.createElement('button');
    const icon = document.createElement('canvas');
    icon.className = 'pilot-icon';
    icon.width = icon.height = 32;
    icon.setAttribute('aria-hidden', 'true');
    const iconContext = icon.getContext('2d');
    iconContext.fillStyle = '#356084';
    iconContext.fillRect(4, 3, 24, 25);
    drawPilot(iconContext, option, 5, 5, 3);
    iconContext.strokeStyle = '#e8f4ff';
    iconContext.lineWidth = 3;
    iconContext.strokeRect(4, 3, 24, 25);
    button.type = 'button';
    button.className = 'pilot quiet-button';
    button.append(icon, option.name);
    button.setAttribute('aria-pressed', String(option === pilot));
    button.addEventListener('click', () => {
      pilot = option;
      buttons.forEach((choice, index) => choice.setAttribute('aria-pressed', String(pilots[index] === pilot)));
      draw(0);
    });
    byId('pilots').append(button);
    return button;
  });
  draw(0);
})();
