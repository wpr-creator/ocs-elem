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
  let championFlight = false;

  function drawPilot(context, option, x, y, scale) {
    const colors = {F: option.fur, S: option.face, D: '#12192e'};
    option.pixels.forEach((row, r) => [...row].forEach((pixel, c) => {
      if (pixel === '.') return;
      context.fillStyle = colors[pixel];
      context.fillRect(x + c * scale, y + r * scale, scale, scale);
    }));
  }

  function stars(ctx) {
    for (let i = 1; i < 77; i++) {
      const x = (i * 59 + i * i * 17) % 1000;
      const y = (i * 37 + i * i * 7) % 180;
      ctx.fillStyle = i % 7 ? '#606d9f' : '#dfd7f5';
      ctx.fillRect(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2);
    }
  }

  function planet(ctx, x, y, radius, base, patches, phase) {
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

  // Paint the fixed pixel art once. Only progress markers and the ship move.
  const sky = document.createElement('canvas');
  sky.width = canvas.width;
  sky.height = canvas.height;
  function drawSky(ctx) {
    const sunlight = ctx.createRadialGradient(-38, 108, 20, -38, 108, 175);
    sunlight.addColorStop(0, '#ffe49d'); sunlight.addColorStop(.35, '#e9a14488'); sunlight.addColorStop(1, '#e9a14400');
    ctx.fillStyle = sunlight; ctx.fillRect(0, 0, 1000, 180);
    stars(ctx);
    planet(ctx, -42, 108, 97, '#f5ae42', ['#ffe897','#ed803d','#be5a36'], 3);
    ctx.strokeStyle = '#58759b'; ctx.setLineDash([3, 8]);
    ctx.beginPath(); ctx.moveTo(76, 108); ctx.lineTo(975, 108); ctx.stroke(); ctx.setLineDash([]);
    rareAirStops.forEach((stop, index) => {
      if (stop.name === 'Saturn') {
        ctx.strokeStyle = '#b3a480'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.ellipse(stop.x, 108, 40, 10, -.35, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1;
      }
      if (stop.name === 'Jupiter') {
        for (let y = -stop.radius; y <= stop.radius; y++) {
          const half = Math.floor(Math.sqrt(stop.radius ** 2 - y ** 2));
          ctx.fillStyle = [stop.base, ...stop.patches][Math.abs(Math.floor(y / 4)) % 4];
          ctx.fillRect(stop.x - half, 108 + y, half * 2, 1);
        }
      } else planet(ctx, stop.x, 108, stop.radius, stop.base, stop.patches, index * 2);
    });
  }
  drawSky(sky.getContext('2d'));
  const stops = rareAirStops.filter(stop => stop.fuel !== null);

  function draw(distance) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(sky, 0, 0);
    stops.forEach(stop => {
      if (distance >= stop.fuel) {
        ctx.strokeStyle = stop.fuel === 27 ? '#ffcf84' : '#a3f5d2';
        ctx.strokeRect(stop.x - stop.radius - 5, 108 - stop.radius - 5, stop.radius * 2 + 10, stop.radius * 2 + 10);
      }
    });
    const capped = Math.min(distance, RARE_AIR_GOAL);
    let x = stops[0].x;
    for (let i = 1; i < stops.length; i++) {
      const previous = stops[i - 1], current = stops[i];
      if (capped >= current.fuel) { x = current.x; continue; }
      x = previous.x + (current.x - previous.x) * (capped - previous.fuel) / (current.fuel - previous.fuel);
      break;
    }
    ctx.fillStyle = '#ffcf84'; ctx.fillRect(954, 101, 12, 12); ctx.fillRect(958, 95, 4, 24); ctx.fillRect(948, 105, 24, 4);
    if (championFlight) x = 960;
    x = Math.round(x - 21);
    const y = 41;
    sprite.forEach((row, r) => [...row].forEach((pixel, c) => {
      if (pixel === '.') return;
      ctx.fillStyle = pixel === 'R' ? pilot.trim : 'HGD'.includes(pixel) ? palette.B : palette[pixel];
      ctx.fillRect(x + c * 2, y + r * 2, 2, 2);
    }));
    drawPilot(ctx, pilot, x + 20, y + 8, 1);
  }

  function updateStops(fuel) {
    const destination = rareAirDestination(fuel);
    const list = byId('planet-stops');
    list.replaceChildren(...[...rareAirStops, {name: 'Beyond the Solar System', fuel: null, base: '#ffcf84', champion: true}].map(stop => {
      const item = document.createElement('li');
      const dot = document.createElement('span'); dot.className = 'planet-dot'; dot.style.backgroundColor = stop.base;
      const label = document.createElement('strong'); label.textContent = stop.name;
      const note = document.createElement('span'); note.className = 'stop-fuel';
      note.textContent = stop.champion ? '' : stop.fuel === null ? '' : stop.fuel === 0 ? 'Launch' : `${stop.fuel} fuel`;
      item.className = stop.fuel === null ? 'inner-planet' : fuel >= stop.fuel ? 'reached-stop' : '';
      if ((stop.champion && championFlight) || (!championFlight && stop.name === destination.name)) { item.classList.add('current-stop'); item.setAttribute('aria-current', 'step'); }
      item.append(dot, label, note);
      return item;
    }));
  }

  let animation = 0;
  function animate(from, to) {
    cancelAnimationFrame(animation);
    if (from === to || motion.matches) return draw(to);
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
  let route, ticket, responses, fuels, fuel, tries, waitingForNext;
  let classAccess, playerSelect;
  let dailyGame;
  function todayGame() {
    const parts = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(new Date());
    const part = type => parts.find(part => part.type === type).value;
    return rareAirDailyGame(`${part('year')}-${part('month')}-${part('day')}`);
  }
  function showDailyGame(game) {
    dailyGame = game;
    byId('daily-game').textContent = `Daily game #${game.number}`;
  }
  showDailyGame(todayGame());


  function clearHints() {
    choices.replaceChildren();
    choices.hidden = true;
    feedback.textContent = '';
  }

  answer.addEventListener('input', clearHints);

  function showTurn() {
    tries = 0;
    waitingForNext = false;
    form.hidden = skip.hidden = false;
    next.hidden = true;
    answer.value = '';
    clearHints();
    byId('turn').textContent = `Question ${responses.length + 1} of ${RARE_AIR_TURNS}`;
    if (responses.length === RARE_AIR_PLUTO_TURNS) {
      byId('turn').textContent = fuel >= RARE_AIR_GOAL ? 'Champion question · 7 of 7' : 'Final question · 7 of 7';
    }
    question.textContent = rareAirQuestions[route[responses.length]][0];
    question.focus();
  }

  function launch(round) {
    ticket = round;
    showDailyGame(round.game);
    route = rareAirRoute(round.seed);
    byId('mission-map').hidden = false;
    responses = [];
    fuels = [];
    fuel = 0;
    championFlight = false;
    updateStops(0);
    byId('fuel').value = 0;
    byId('fuel-label').textContent = '0 fuel';
    animate(0, 0);
    welcome.hidden = result.hidden = true;
    if (!classroomMode) byId('mode').hidden = false;
    play.hidden = false;
    showTurn();
  }

  let gameUrl;
  function offerReload(status, action, unsaved) {
    status.textContent = unsaved
      ? 'The game changed. This flight couldn’t be saved. Show your teacher this report before closing it.'
      : 'The game changed. Reload to start a new flight.';
    action.hidden = true;
    if (!gameUrl) {
      status.textContent += ' Open your class link in a new tab.';
      return;
    }
    // The game runs in an Apps Script frame. Leave the report open in its original tab.
    const link = document.createElement('a');
    if (typeof RARE_AIR_CODE_ACCESS !== 'undefined') {
      status.textContent += ' Use your class code or reopen your class link.';
    }
    link.className = 'reload-game';
    link.href = gameUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Reload game in a new tab';
    link.setAttribute('aria-describedby', status.id);
    action.after(link);
    link.focus();
  }

  function requestLaunch(button, error) {
    if (!classroomMode) { const game = todayGame(); return launch({seed: game.seed, game}); }
    if (!classroom) {
      error.textContent = 'Classroom connection unavailable. Reload or ask your teacher.';
      return;
    }
    button.disabled = true;
    classroom.withSuccessHandler(({gameUrl: url, ...round}) => {
      gameUrl = url;
      button.disabled = false;
      if (round.scoringVersion !== RARE_AIR_SCORING_VERSION) {
        offerReload(error, button, false);
        return;
      }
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
    fuels.push(match?.fuel ?? 0);
    const outcome = rareAirOutcome(fuels);
    fuel = outcome.fuel;
    championFlight = outcome.champion;
    if (fuel !== oldFuel) animate(oldFuel, fuel);
    updateStops(fuel);
    byId('fuel').value = championFlight ? 32 : Math.min(fuel, RARE_AIR_GOAL);
    byId('fuel-label').textContent = `${fuel} fuel`;
    feedback.textContent = message || `${match.word} works! +${match.fuel} fuel.`;
    if (responses.length === RARE_AIR_PLUTO_TURNS && fuel >= RARE_AIR_GOAL) feedback.textContent += ' Pluto reached! One champion question to go.';
    form.hidden = skip.hidden = choices.hidden = true;
    next.textContent = responses.length === RARE_AIR_TURNS ? 'See flight results' : 'Next question';
    next.hidden = false;
    next.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (waitingForNext) return;
    clearHints();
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
    }).withFailureHandler(error => {
      if (error?.message?.includes('game was updated')) {
        again.hidden = true;
        offerReload(saveStatus, retry, true);
        return;
      }
      saveStatus.textContent = 'Your flight could not be saved. Try again or ask your teacher.';
      retry.hidden = false;
    }).recordFlight(ticket, responses, classAccess || null);
  }

  function renderReport() {
    const entries = responses.map((word, index) => ({
      word, question: rareAirQuestions[route[index]][0],
      fuel: fuels[index]
    }));
    byId('report-score').textContent = fuel;
    byId('report-label').textContent = `RARE AIR #${dailyGame.number} / FLIGHT REPORT`;
    const destination = rareAirDestination(fuel);
    result.classList.toggle('is-champion', championFlight);
    byId('report-destination').textContent = championFlight ? 'BEYOND THE SOLAR SYSTEM · CHAMPION' : destination.name === 'Pluto' ? 'PLUTO LANDING · 27+ FUEL' : `FURTHEST MARKER · ${destination.name.toUpperCase()}`;
    byId('report-pilot').textContent = pilot.name;
    byId('report-found').textContent = `${entries.filter(entry => entry.word).length}/${RARE_AIR_TURNS}`;
    byId('report-rare').textContent = entries.filter(entry => entry.fuel >= 4).length;
    byId('report-best').textContent = `+${Math.max(...entries.map(entry => entry.fuel))}`;
    const avatar = byId('report-avatar').getContext('2d');
    avatar.clearRect(0, 0, 32, 32);
    drawPilot(avatar, pilot, 4, 6, 3);

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    // Position data proportionally without scaling the text and markers with the plot.
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Fuel earned on each of your seven answers, from zero to five. Each answer is listed below.');
    function shape(tag, attributes, label) {
      const element = document.createElementNS(ns, tag);
      Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
      if (label !== undefined) element.textContent = label;
      svg.append(element);
      return element;
    }
    const fuelY = value => `${76 - 66 * value / RARE_AIR_MAX_FUEL}%`;
    for (let value = 0; value <= RARE_AIR_MAX_FUEL; value++) {
      const y = fuelY(value);
      shape('line', {x1: '7%', x2: '97%', y1: y, y2: y, class: 'chart-grid'});
      shape('text', {x: '3.5%', y, dy: '.35em', class: 'chart-label'}, value);
    }
    const points = entries.map((entry, index) => ({
      x: `${12 + 82 * index / (RARE_AIR_TURNS - 1)}%`, y: fuelY(entry.fuel)
    }));
    points.forEach(({x, y}, index) => {
      if (!index) return;
      const previous = points[index - 1];
      shape('line', {x1: previous.x, y1: previous.y, x2: x, y2: y, class: 'chart-trail'});
    });
    points.forEach(({x, y}, index) => {
      const entry = entries[index];
      shape('line', {x1: x, x2: x, y1: y, y2: fuelY(0), class: 'chart-stem'});
      shape('rect', {x, y, transform: 'translate(-5 -5)', width: 10, height: 10,
        class: entry.fuel >= 4 ? 'chart-star rare' : entry.fuel ? 'chart-star' : 'chart-star skipped'});
      shape('text', {x, y: '94%', class: 'chart-label'}, `Q${index + 1}`);
    });
    byId('report-chart').replaceChildren(svg);
    byId('report-answers').replaceChildren(...entries.map((entry, index) => {
      const row = document.createElement('li');
      const number = document.createElement('span');
      number.className = 'log-number'; number.textContent = String(index + 1).padStart(2, '0');
      const copy = document.createElement('div');
      const prompt = document.createElement('p');
      prompt.className = 'log-question'; prompt.textContent = entry.question;
      const word = document.createElement('strong');
      word.textContent = entry.word || 'Skipped — another chance next flight';
      const score = document.createElement('span');
      score.className = 'log-fuel';
      score.textContent = `+${entry.fuel}`;
      score.setAttribute('aria-label', `${entry.fuel} fuel`);
      row.className = entry.fuel >= 4 ? 'rare-answer' : '';
      copy.append(prompt, word);
      row.append(number, copy, score);
      return row;
    }));
  }

  function finish() {
    cancelAnimationFrame(animation);
    play.hidden = true;
    result.hidden = false;
    byId('mission-map').hidden = true;
    renderReport();
    byId('finish-title').textContent = championFlight ? 'Solar-system champion!' : fuel >= RARE_AIR_GOAL ? 'Pluto explorer!' : 'Flight complete!';
    byId('finish-text').textContent = championFlight
      ? `Pluto in six, then a 5-fuel final answer. You flew beyond with ${fuel} fuel!`
      : fuel >= RARE_AIR_GOAL
      ? `You reached Pluto with ${fuel} fuel. Keep exploring new words!`
      : `You earned ${fuel} fuel. Pluto takes ${RARE_AIR_GOAL}. Try a less-used word on your next flight!`;
    byId('finish-title').focus();
    saveStatus.textContent = '';
    if (classroomMode) saveFlight();
  }

  start.addEventListener('click', () => requestLaunch(start, byId('practice-note')));
  again.addEventListener('click', () => {
    byId('fuel').value = 0;
    byId('fuel-label').textContent = '0 fuel';
    championFlight = false;
    result.hidden = true;
    byId('mission-map').hidden = false;
    animate(0, 0);
    updateStops(0);
    welcome.hidden = false;
    byId('mode').hidden = true;
    if (playerSelect) {
      // Keep the class joined, but require a fresh choice on a shared device.
      classAccess = undefined;
      playerSelect.value = '';
      start.disabled = true;
      playerSelect.focus();
    } else {
      start.focus();
    }
  });
  retry.addEventListener('click', saveFlight);
  next.addEventListener('click', () => responses.length === RARE_AIR_TURNS ? finish() : showTurn());
  const skipDialog = byId('skip-dialog');
  skip.addEventListener('click', () => skipDialog.showModal());
  byId('keep-trying').addEventListener('click', () => {
    skipDialog.close();
    answer.focus();
  });
  byId('confirm-skip').addEventListener('click', () => {
    skipDialog.close();
    commit(null, 'Question skipped. 0 fuel.');
  });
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
    byId('practice-note').textContent = '';
    if (typeof RARE_AIR_CODE_ACCESS !== 'undefined') {
      start.disabled = true;
      const setup = document.createElement('form');
      setup.className = 'class-join';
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
      playerSelect = select;
      select.required = true;
      select.disabled = true;
      pilotLabel.append(select);
      pilotLabel.hidden = true;
      setup.append(codeLabel, join, pilotLabel);
      welcome.insertBefore(setup, byId('crew'));
      code.addEventListener('input', () => {
        start.disabled = true;
        classAccess = undefined;
        select.disabled = true;
        pilotLabel.hidden = true;
      });
      select.addEventListener('change', () => {
        classAccess = select.value ? {classCode: code.value.trim(), studentId: select.value} : undefined;
        start.disabled = !select.value;
      });
      function joinClass() {
        join.disabled = code.disabled = true;
        start.disabled = true;
        classAccess = undefined;
        select.disabled = true;
        classroom.withSuccessHandler(students => {
          join.disabled = code.disabled = false;
          select.replaceChildren(new Option('Choose your name', ''));
          students.forEach(student => select.add(new Option(student.name, student.id)));
          select.disabled = false;
          pilotLabel.hidden = false;
          byId('practice-note').textContent = students.length ? '' : 'Your teacher needs to add the class roster.';
          select.focus();
        }).withFailureHandler(() => {
          join.disabled = code.disabled = false; codeLabel.hidden = join.hidden = false;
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
    icon.width = icon.height = 64;
    icon.setAttribute('aria-hidden', 'true');
    const iconContext = icon.getContext('2d');
    drawPilot(iconContext, option, 8, 14, 6);
    button.type = 'button';
    button.className = 'pilot';
    button.style.setProperty('--pilot-color', option.trim);
    const species = document.createElement('span');
    species.className = 'pilot-name';
    species.textContent = option.name.split(' ').slice(1).join(' ');
    const rank = document.createElement('span');
    rank.className = 'pilot-rank';
    rank.textContent = option.name.split(' ')[0];
    button.setAttribute('aria-label', option.name);
    button.append(icon, species, rank);
    button.setAttribute('aria-pressed', String(option === pilot));
    button.addEventListener('click', () => {
      pilot = option;
      buttons.forEach((choice, index) => choice.setAttribute('aria-pressed', String(pilots[index] === pilot)));
      draw(0);
    });
    byId('pilots').append(button);
    return button;
  });
  updateStops(0);
  draw(0);
})();
