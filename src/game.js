let mode = 'gate',
  toastTimer;
const stages = [
  { x: 836, y: 492, title: 'DJ Nova', c: '#69ffd3' },
  {
    x: 360,
    y: 293,
    c: '#53ffcf',
    name: 'Pulse',
    title: 'Pre-test',
    task: classroom
      ? 'Answer three opening questions.'
      : 'Take eight short scenarios to record your starting point.',
    key: 'pre',
  },
  {
    x: 836,
    y: 293,
    c: '#ff92e3',
    name: 'Lotus',
    title: 'Evidence',
    task: classroom
      ? 'Open the warning, test approach and daily report.'
      : 'Meet the team. Open all eight records from the night of the outage.',
    key: 'evidence',
  },
  {
    x: 1305,
    y: 293,
    c: '#ffce70',
    name: 'Solar',
    title: 'Sort',
    task: classroom
      ? 'Match three records to their testing goals.'
      : 'Match the records to goals, then route 14 short assignments.',
    key: 'sort',
  },
  {
    x: 349,
    y: 570,
    c: '#8ceaff',
    name: 'Glacier',
    title: 'Interview',
    task: 'Compare the CTO’s interview with the signed risk register.',
    key: 'claim',
  },
  {
    x: 1322,
    y: 570,
    c: '#ff9665',
    name: 'Ember',
    title: 'Rate goals',
    task: classroom
      ? 'Rate progress monitoring and corrective action.'
      : 'Inspect the practices and rate seven goals.',
    key: 'rate',
  },
  {
    x: 327,
    y: 865,
    c: '#72ffa8',
    name: 'Canopy',
    title: 'Roll up',
    task: classroom
      ? 'Combine one complete set of goal ratings.'
      : 'Combine ratings and check for missing evidence.',
    key: 'roll',
  },
  {
    x: 837,
    y: 865,
    c: '#cd9bff',
    name: 'Orbit',
    title: 'Fix the gate',
    task: 'Choose two fixes. Rehearse a crowd surge and compare consequences.',
    key: 'acts',
  },
  {
    x: 1348,
    y: 865,
    c: '#ff97bc',
    name: 'Encore',
    title: 'Post-test',
    task: classroom
      ? 'Answer the three questions again and see your results.'
      : 'Retry the eight scenarios. See your badge and the next festival.',
    key: 'post',
  },
];
const icon = (path, size = 20) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" width="${size}" height="${size}" aria-hidden="true"><path d="${path}"/></svg>`;
const lock = icon('M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 15V17', 15);
const isDone = (i) => !!s.done[stages[i].key],
  countDone = () => stages.slice(1).filter((b) => s.done[b.key]).length;
const current = () =>
  stages.findIndex((b, i) => i > 0 && !isDone(i)) === -1
    ? 9
    : stages.findIndex((b, i) => i > 0 && !isDone(i));
const allowed = (i) =>
  i === 1 ||
  i === 0 ||
  (i === 2 && s.done.pre) ||
  (i >= 3 && i < 8 && s.done.evidence) ||
  (i === 8 && current() >= 8);
function syncSound() {
  $('#sound').innerHTML = icon(
    'M3 9H7L12 5V19L7 15H3Z ' +
      (s.mute ? 'M16 9L22 15M22 9L16 15' : 'M16 8Q20 12 16 16M19 5Q26 12 19 19'),
  );
  $('#sound').title = s.mute ? 'Turn music on' : 'Mute music';
  $('#sound').setAttribute('aria-pressed', !s.mute);
}
function settings() {
  pop(
    'Festival settings',
    `<div class="line row"><b>Original soundtrack</b>${button(s.mute ? 'Turn on' : 'Mute', 'soundToggle();settings()', '')}</div><label class="line row">Volume <input style="width:55%" type="range" min="0" max="0.8" step=".05" value="${s.volume ?? 0.32}" oninput="s.volume=+this.value;save();mix()"></label>
 <div class="line row">Reduce motion ${button(s.still ? 'On' : 'Off', "s.still=!s.still;document.body.classList.toggle('still',s.still);save();settings()", '')}</div>
 <div class="actions">${button('How to play', 'tutorial(0)', '')}${button('Stage list', 'stageList()', '')}${button('Full screen', 'full()', '')}${button('Start over', 'reset()', '')}</div>
 <p class="note">${saved ? 'Your progress stays in this browser.' : 'Local saves are unavailable. Keep this tab open.'} Start over erases this run.</p><small>CO6 / G12 • Festival edition 3.3 • K1, K2, K5</small>`,
  );
}
async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    modal.close();
  } catch {
    toast('Full screen is unavailable in this browser.');
  }
}
function toast(t) {
  let el = $('#toast');
  el.textContent = t;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 3400);
}
function status() {
  $('#score').textContent = points() + ' / ' + maxPoints + ' pts';
  $('#stamps').textContent = countDone() + ' / 8 stages';
  $('#back').hidden = !['task', 'room'].includes(mode);
  syncSound();
  tick();
}
function tick() {
  let left = minutes * 60 - elapsed();
  $('#timer').textContent = (left < 0 ? '+' : '') + clock(left);
  $('#timer').title = minutes + '-minute guide from the case brief. Overtime is allowed.';
}
setInterval(tick, 1000);
function boot() {
  const switcher = $('#modeSwitch');
  switcher.href = classroom ? '?mode=full' : '?mode=classroom';
  switcher.textContent = classroom ? 'Full case · 30–45 min' : 'Classroom · 5 min';
  $('#runLabel').textContent =
    runName + ' · ' + (classroom ? '5 MIN' : '30–45 MIN') + ' · TMMi + TAMAR';
  $('#entry').setAttribute('aria-label', 'Enter festival · ' + runName);

  $('#menu').innerHTML = icon('M3 6H21 M3 12H21 M3 18H21');
  Object.assign(s, { pos: s.pos || {}, marked: s.marked || {}, at: s.at || 1 });
  $('#sparks').width = 1672;
  $('#sparks').height = 941;
  document.body.classList.toggle('still', !!s.still);
  document.body.dataset.mode = 'gate';
  if (s.entered) {
    $('.play').textContent = 'RESUME FESTIVAL   ▸';
    $('.tagline').textContent = countDone() + ' of 8 stages complete. Your saved run is ready.';
  }
  status();
  requestAnimationFrame(animate);
  modal.addEventListener('close', () => {
    mix();
    held.clear();
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      let r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modal.close();
    }
  });
  $('#doors').addEventListener('click', (e) => {
    if (e.target !== $('#doors')) return;
    if (mode === 'room') {
      floorClick(e);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    let x = (1672 * (e.clientX - r.left)) / r.width,
      y = (941 * (e.clientY - r.top)) / r.height;
    let lane = x < 838 ? 594 : 1075;
    let destY = [300, 568, 865].reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
    if (Math.abs(x - lane) < 46) {
      x = lane;
      y = Math.max(75, Math.min(870, y));
    } else y = destY;
    resetWalk();
    if (s.still) {
      hero = { x, y };
      return;
    }
    if (Math.abs(hero.y - y) > 64) route.push([lane, hero.y], [lane, y]);
    route.push([x, y]);
  });
}
function enter() {
  s.entered = true;
  audioStart();
  square();
  chime();
}
function setMode(m) {
  resetWalk();
  if (modal.open) modal.close();
  $('#toast').classList.remove('visible');
  mode = m;
  clearPrompt();
  document.body.dataset.mode = m;
  $('#gate').hidden = m !== 'gate';
  $('#world').hidden = !['map', 'room'].includes(m);
  app.hidden = m !== 'task';
  status();
  mix();
}
function flag(i) {
  return isDone(i) ? '✓' : !allowed(i) ? String(i).padStart(2, '0') + lock : String(i).padStart(2, '0');
}
function square() {
  setMode('map');
  $('#world').setAttribute('aria-label', 'Festival plaza');
  save();
  let n = current(),
    b = stages[n];
  $('#doors').innerHTML =
    stages
      .slice(1)
      .map(({ x, y, c, name, title, task }, j) => {
        let i = j + 1;
        return `<button id="stage${i}" class="door ${n === i ? 'now' : isDone(i) ? 'played' : allowed(i) ? 'ready' : 'later'}" style="--c:${c};left:${x / 16.72}%;top:${(y - 105) / 9.41}%" aria-label="${i} ${name} · ${title} ${isDone(i) ? 'completed' : !allowed(i) ? 'locked' : ''}" title="${name} · ${task}" onclick="travel(${i})"><span class="label"><em>${flag(i)}</em>${title}</span></button>`;
      })
      .join('') +
    `<button class="door nova" style="--c:#75ffe3;left:50%;top:44%" aria-label="DJ Nova tutorial" onclick="travel(0)"><span class="label">DJ NOVA <em>?</em></span></button>`;
  $('#mission').innerHTML =
    `<div class="hint"><span class="tiny">${n === 9 ? 'SET COMPLETE' : n === 1 ? 'FIRST STOP' : 'UP NEXT'}</span><strong>${n === 9 ? 'Your festival report' : b.name + ' · ' + b.title}</strong></div>
 <div class="how">${n === 1 ? 'Enter Pulse and meet DJ Pulse. DJ Nova is your plaza guide.' : n === 9 ? 'Review your decisions and save your result.' : b.task}<small id="walkTip">WASD / arrows to walk &nbsp; • &nbsp; E to interact</small></div>
 ${button(n === 9 ? 'Results →' : n === 1 ? 'Start →' : 'Continue →', n === 9 ? 'openStage(9)' : 'travel(' + n + ')', 'primary direct')}`;
  $('#compact').innerHTML =
    button('DJ Nova · Tutorial', 'visit(0)', '') +
    button('All stages', 'stageList()', '') +
    stages
      .slice(1)
      .map((b, j) =>
        button(
          `<span style="color:${b.c}">${isDone(j + 1) ? '✓' : j + 1} · ${b.name}</span>${b.title} ${allowed(j + 1) ? '' : lock}`,
          `visit(${j + 1})`,
          'mini',
        ),
      )
      .join('');
  $('#world').setAttribute('tabindex', '-1');
  $('#world').focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (s.hero) hero = { ...s.hero };
  else hero = { x: 625, y: 572 };
  plaza(0);
  updatePrompt();
}
function stageList() {
  pop(
    'Stage directory',
    `<p>Follow the numbers for the recommended route. You can visit stages 3–7 in any order after Lotus.</p>` +
      stages
        .slice(1)
        .map(
          (b, j) =>
            `<button class="directory" style="--c:${b.c}" onclick="visit(${j + 1})"><b>${j + 1}. ${b.name} · ${b.title}</b><small>${isDone(j + 1) ? '✓ Completed' : allowed(j + 1) ? 'Play ↗' : 'Locked'}</small></button>`,
        )
        .join('') +
      (s.done.post ? button('View results', 'openStage(9)') : ''),
  );
}
function visit(i) {
  if (!i) {
    tutorial(0);
    return;
  }
  if (i === 9) {
    openStage(9);
    return;
  }
  if (!allowed(i)) {
    let k = current(),
      b = stages[i];
    pop(
      b.name + ' · ' + b.title,
      `<p>${b.task}</p><div class="note">${!s.done.pre ? 'Complete the pre-test first so we can measure your starting point.' : !s.done.evidence ? 'Read the opening-night records at Lotus to unlock the five investigation stages.' : 'Finish the remaining investigation stages before the post-test.'}</div><div class="actions">${button('Go to ' + stages[k].name + ' →', 'visit(' + k + ')')}${button('All stages', 'stageList()', '')}</div>`,
    );
    return;
  }
  enterRoom(i);
}
function openStage(i) {
  if ((i === 9 && !s.done.post) || (i !== 9 && !allowed(i))) return;

  if (i < 9 && (mode !== 'room' || roomId !== i || roomTarget() !== 'dj')) return;
  if (i === 2 && !s.start) s.start = Date.now();
  s.at = i;
  setMode('task');
  render();
}
function pop(t, body) {
  resetWalk();
  modal.onclose = null;
  modal.innerHTML = `<div class="row"><span class="tag">RAVEPASS &nbsp; / &nbsp; FESTIVAL RADIO</span><button class="cross" aria-label="Close" onclick="modal.close()">×</button></div><h2 id="dialogTitle">${t}</h2>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  mix();
}
const guide = [
  [
    'I’m Nova. Welcome to the plaza!',
    `The scanners failed, wristbands charged twice and 8,000 fans waited 75 minutes. You’re our test assessor. Find out what the team missed before the next festival.`,
  ],
  [
    'Follow the glowing sign',
    `Start with <b>01 Pulse</b> for ${q.length} baseline questions. <b>02 Lotus</b> gives you a short briefing and ${recordIds.length} records. Then the five investigation stages open. Walk up to a door and press E to enter. Inside, approach the stage DJ and press E again to start the activity. You can also click or tap the building and DJ. Esc takes you back one step. Map returns to the plaza.`,
  ],
  [
    'Build a case with TMMi',
    `TMMi describes what a mature test process should achieve. A <b>process area</b> groups related work. A <b>goal</b> describes a result. A <b>practice</b> is an expected way to get there. Sort records at <b>03 Solar</b> and check an interview at <b>04 Glacier</b>.`,
  ],
  [
    'Make the judgment with TAMAR',
    `At <b>05 Ember</b>, use N, P, L or F to judge the evidence. Ask for more if it’s insufficient. At <b>06 Canopy</b>, combine complete sets using the weakest rating. Never average the letters. At <b>07 Orbit</b>, choose two fixes and watch a gate rehearsal.`,
  ],
  [
    'Finish your set',
    `<b>08 Encore</b> repeats the ${q.length} scenarios, then shows your results and the next season. The five investigation stages are worth ${maxPoints} points. The timer starts at Lotus and never locks you out. Return to me anytime.`,
  ],
];
function tutorial(i = 0) {
  let [title, words] = guide[i];
  pop(
    'DJ Nova',
    `<div class="djTalk"><canvas id="portrait" width="114" height="104"></canvas><div><span class="tiny">TUTORIAL &nbsp; ${i + 1} / 5</span><h2>${title}</h2></div></div><p>${words}</p>
 <div class="actions">${i ? button('Back', 'tutorial(' + (i - 1) + ')', '') : ''}${i < 4 ? button('Next →', 'tutorial(' + (i + 1) + ')') : button('Go to ' + (stages[current()]?.name || 'results'), 'visit(' + current() + ')')}${button('Stage list', 'stageList()', '')}</div>
 <div class="actions">${button('Quick demo · 60 sec', 'soundcheck()', 'link')}${button('Field guide', 'rules()', 'link')}${button('Close guide', 'modal.close()', 'link')}</div>`,
  );
  let p = $('#portrait').getContext('2d');
  p.imageSmoothingEnabled = false;
  person(838, 437, 9, 1, 'dj', 4.25);
  p.drawImage($('#dancers'), 785, 338, 106, 99, 0, 0, 114, 104);
}
function rules() {
  pop(
    'TMMi & TAMAR field guide',
    `<p><b>TMMi</b> is a model for improving testing. Each process area groups goals. A goal names the required result. Practices describe expected ways to achieve it.</p><p><b>TAMAR</b> guides how assessors evaluate evidence. Check whether sources agree and how gaps affect the goal.</p>
 <div class="grid">${['Little or no implementation', 'Significant gaps remain', 'Only minor weaknesses', 'No material gaps'].map((v, i) => `<div class="card"><b>${ranks[i]} · ${words[i]}${i ? ' achieved' : ''}</b><br>${v}</div>`).join('')}</div>
 <p class="note">Insufficient data? Request evidence or use NR (Not Rated). In this exercise a supporting N blocks L and F. A supporting P blocks F. Explain any rating above the weakest practice.</p>
 <p>For a complete set, take the lowest goal for the area and the lowest area for the level. An unrated component makes its parent NR. Never average ratings.</p><small>TMMi v2.0 pp. 21–22 · TAMAR R1.3 pp. 13–16, 28–29</small>
 <div class="actions">${button('Back to game', 'modal.close()')}${button('DJ tutorial', 'tutorial(0)', '')}</div>`,
  );
}
function soundcheck(r = '') {
  pop(
    'DJ Nova · Soundcheck',
    `<span class="tag">Practice only / no points or pilot data</span><h3>Did the team manage the problem to closure?</h3>
 <p>Elif reports a slowdown two weeks before opening. No one investigates, takes ownership or checks that the issue is resolved.</p>
 <p><b>TMC G3</b> requires analyzing the issue, taking corrective action and managing it to closure. Choose a rating.</p>
 <div class="rating">${words.map((w, j) => `<button class="${r === ranks[j] ? 'picked' : ''}" onclick="soundcheck('${ranks[j]}')">${ranks[j]}<small>${w}</small></button>`).join('')}</div>
 ${r ? notice(r === 'N', 'The expert chose N. An alert tells you a problem exists. It does not show that anyone acted. Look for an owner, a completed action and a closure check.', 'TMC G3 · P3.1–P3.3 · pp. 50–51') + `<div class="actions">${button('Return to game', 'modal.close()')}${button('How ratings work', 'rules()', '')}</div>` : '<small>Try a decision here before a classroom demonstration. For a measured pilot, take the pre-test first.</small>'}`,
  );
}
function celebrate(final) {
  chime();
  if (final) toast('Stage complete  ✓');
}
function advanceBtn(t, dis = false) {
  if (s.at === 2 && !s.briefed)
    return button('Open the records →', 's.briefed=true;render()', 'primary next');
  if (s.at === 8) return button('See my debrief →', 'openStage(9)', 'primary next');
  return button('Back to plaza →', 'square()', 'primary next', dis);
}
function render(top = true) {
  save();
  status();
  const b = stages[s.at] || stages[8];
  document.documentElement.style.setProperty('--tint', b.c);
  app.innerHTML =
    `<div class="stagehead"><div><span class="tiny">STAGE 0${Math.min(8, s.at)} &nbsp; / &nbsp; ${b.name.toUpperCase()}</span><b>${s.at === 9 ? 'Festival report' : b.title}</b></div><button class="link" onclick="rules()">TMMi + TAMAR guide</button></div>` +
    [
      null,
      () => quiz('pre', q),
      () => (s.briefed ? records() : brief()),
      routing,
      () => quiz('claim', [claim]),
      rate,
      () => quiz('roll', roll),
      action,
      () => quiz('post', q),
      finish,
    ][s.at]() +
    `<footer>${saved ? 'Saved on this device' : 'Keep this tab open to preserve progress'} &nbsp; / &nbsp; TMMi v2.0 · TAMAR R1.3 &nbsp; ${button('Festival map', 'square()', 'link')}</footer>`;
  if (top) {
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }
}
