// All interaction distances use the same coordinates as the 1672 × 941 canvas.
// Crew and consoles swap sides. Reception stays on the entrance axis.
const venues = [
  null,
  [
    'Mika',
    'Use your own judgment for the eight opening questions. Your starting score is separate from festival points.',
    'Equalizer',
    335,
    1315,
    0,
  ],
  [
    'Hana',
    'Check who created each record and when. Keep promises about future work separate from records of completed work.',
    'Petal rain',
    1280,
    316,
    36,
  ],
  [
    'Rael',
    'Ask what question a record actually answers. Two records can point to the same goal, even when they come from different sources.',
    'Sun rays',
    290,
    1230,
    8,
  ],
  [
    'Skye',
    'Compare each claim with what you can confirm independently. What information would you still need from another person?',
    'Snowfall',
    1370,
    410,
    62,
  ],
  [
    'Ash',
    'For each practice, look for implementation and gaps. In your note, connect a record to a practice and explain why a gap matters.',
    'Embers',
    397,
    1370,
    24,
  ],
  [
    'Ivy',
    'Before combining ratings, make an inventory. Which goals were assessed? Which ones are missing?',
    'Fireflies',
    1242,
    295,
    48,
  ],
  [
    'Vega',
    'After choosing two improvements, change one safeguard at a time in the rehearsal. Watch what happens to the queue.',
    'Star field',
    320,
    1260,
    58,
  ],
  [
    'Rin',
    'Finish the eight questions, compare your scores by outcome and export your anonymous report before starting over.',
    'Confetti',
    1336,
    340,
    14,
  ],
];
let roomId = 0,
  stations = {},
  lights = new Set(),
  promptKey = '';
function clearPrompt() {
  near = null;
  promptKey = '';
  $('#prompt').hidden = true;
  document.querySelector('.door.inRange')?.classList.remove('inRange');
}
function plazaTarget() {
  const i = stages.findIndex((b, n) =>
    n === 0
      ? Math.hypot(hero.x - 836, hero.y - 510) < 108
      : Math.abs(hero.x - b.x) <= 137 && hero.y >= b.y - 36 && hero.y <= b.y + 90,
  );
  return i < 0 ? null : i;
}
function roomTarget() {
  for (let [id, p] of Object.entries(stations)) {
    if (Math.abs(hero.x - p.x) <= p.range && Math.abs(hero.y - p.y) <= p.depth) return id;
  }
  return null;
}
function updatePrompt() {
  const inside = mode === 'room',
    target = inside ? roomTarget() : plazaTarget();
  if (target === null) {
    if (near !== null) clearPrompt();
    return;
  }
  const key = mode + target;
  if (key === promptKey) return;
  $('#toast').classList.remove('visible');
  clearPrompt();
  near = target;
  promptKey = key;
  let message, accent;
  if (inside) {
    message = stations[target].action;
    accent = stages[roomId].c;
  } else {
    const b = stages[target];
    accent = b.c;
    message =
      target === 0
        ? 'Talk to DJ Nova'
        : allowed(target)
          ? 'Enter ' + b.name
          : b.name + ' · Unlock info';
    if (target) document.getElementById('stage' + target).classList.add('inRange');
  }
  const el = $('#prompt');
  el.style.setProperty('--accent', accent);
  el.innerHTML = '<kbd>E</kbd> ' + message;
  el.hidden = false;
}
function interact() {
  if (modal.open) return;
  if (mode === 'map') {
    const i = plazaTarget();
    if (i !== null) {
      resetWalk();
      visit(i);
    } else toast('Move closer to a stage entrance or DJ Nova.');
  } else if (mode === 'room') {
    const id = roomTarget();
    if (id) useStation(id);
    else toast('Walk up to Reception or select a station.');
  }
}
function enterRoom(i, returning = false) {
  const b = stages[i],
    [name, tip, effect, left, right, offset] = venues[i];
  roomId = i;
  s.hero = { x: b.x, y: b.y + 22 };
  setMode('room');
  const task = isDone(i)
    ? 'Review '
    : s.pos[b.key] || (i === 2 && s.briefed) || (i === 5 && s.ri)
      ? 'Resume '
      : 'Start ';
  stations = {
    desk: {
      x: 836,
      y: 628,
      range: 168,
      depth: 74,
      label: 'Reception',
      action: task + b.title.toLowerCase(),
    },
    crew: {
      x: left,
      y: 661 + offset,
      range: 110,
      depth: 92,
      label: name + ' · Tip',
      action: 'Talk to ' + name,
    },
    lights: {
      x: right,
      y: 706 - offset,
      range: 114,
      depth: 88,
      label: effect,
      action: 'Toggle ' + effect.toLowerCase(),
    },
    exit: { x: 836, y: 895, range: 150, depth: 44, label: 'Exit', action: 'Back to plaza' },
  };
  hero = { x: 836, y: returning ? 646 : 792 };
  const world = $('#world'),
    k = (i - 1) % 4;
  world.setAttribute('aria-label', b.name + ' interior');
  world.style.setProperty('--room', b.c);
  const hall = $('#interior');
  hall.className = i > 4 ? 'second' : 'first';
  hall.style.backgroundPosition = (k % 2 ? '100%' : '0%') + ' ' + (k > 1 ? '100%' : '0%');
  $('#doors').innerHTML = Object.entries(stations)
    .map(
      ([id, p]) =>
        `<button type="button" id="spot-${id}" class="spot" onclick="approach('${id}')" style="left:${p.x / 16.72}%;top:${(p.y - (id === 'exit' ? 0 : id === 'desk' ? 193 : 132)) / 9.41}%" aria-label="${p.label}"><span>${p.label}</span></button>`,
    )
    .join('');
  $('#mission').innerHTML =
    `<div class="hint"><span class="tiny">STAGE 0${i} / ${b.title}</span><strong>${b.name}</strong></div><div class="how">Walk up to Reception and press E, or tap the desk.<small>${b.task}</small></div>${button('Reception', "approach('desk')", 'primary direct')}`;
  $('#compact').innerHTML = ['crew', 'lights', 'exit']
    .map((id) => button(stations[id].label, `approach('${id}')`, ''))
    .join('');
  world.tabIndex = -1;
  world.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  save();
  drawInside(0);
  updatePrompt();
  if (!returning) chime();
}
function useStation(id) {
  if (mode !== 'room' || id !== roomTarget()) return;
  resetWalk();
  const [name, tip, effect] = venues[roomId];
  if (id === 'desk') openStage(roomId);
  if (id === 'exit') square();
  if (id === 'crew')
    pop(
      name + ' · ' + stages[roomId].name,
      `<p>${tip}</p>${button('Back to the floor', 'modal.close()')}`,
    );
  if (id === 'lights') {
    if (lights.has(roomId)) lights.delete(roomId);
    else lights.add(roomId);
    chime();
    toast(effect + (lights.has(roomId) ? ' on' : ' off') + (s.still ? ' · Reduced motion' : ''));
  }
}
function approach(id) {
  if (mode !== 'room') return;
  const p = stations[id];
  if (roomTarget() === id) return useStation(id);
  walkInside(p.x, p.y, id);
}
function floorClick(e) {
  const r = e.currentTarget.getBoundingClientRect();
  walkInside((1672 * (e.clientX - r.left)) / r.width, (941 * (e.clientY - r.top)) / r.height, null);
}
function walkInside(x, y, id) {
  resetWalk();
  const pos = constrain(x, y);
  if (s.still) {
    hero = pos;
    updatePrompt();
    if (id) useStation(id);
    return;
  }
  // Route across the open floor, then walk straight to the selected station.
  if (Math.abs(x - hero.x) > 185) route.push([hero.x, 761], [pos.x, 761]);
  route.push([pos.x, pos.y]);
  arrive = id;
}
function constrain(x, y) {
  const edge =
    Math.abs(x - 836) < 202
      ? 614
      : Math.abs(x - stations.crew.x) < 50
        ? stations.crew.y - 15
        : Math.abs(x - stations.lights.x) < 89
          ? stations.lights.y - 12
          : 554;
  return { x: Math.min(1490, Math.max(182, x)), y: Math.min(913, Math.max(edge, y)) };
}
function moveInside(dt) {
  let dx = +(held.has('d') || held.has('arrowright')) - +(held.has('a') || held.has('arrowleft'));
  let dy = +(held.has('s') || held.has('arrowdown')) - +(held.has('w') || held.has('arrowup'));
  walking = !!(dx || dy || route.length);
  if (dx || dy) {
    let speed = (dt * (held.has('shift') ? 690 : 428)) / Math.hypot(dx, dy);
    hero = constrain(hero.x + speed * dx, hero.y + speed * dy);
  } else if (route.length) {
    let [x, y] = route[0],
      dist = Math.hypot(x - hero.x, y - hero.y),
      step = dt * 1340;
    if (dist <= step) {
      hero = constrain(x, y);
      route.shift();
      if (!route.length && arrive !== null) {
        let id = arrive;
        resetWalk();
        useStation(id);
        if (mode !== 'room') return;
      }
    } else
      hero = constrain(hero.x + ((x - hero.x) * step) / dist, hero.y + ((y - hero.y) * step) / dist);
  }
  updatePrompt();
}
function drawInside(t) {
  fx.clearRect(0, 0, 1672, 941);
  const i = roomId,
    c = stages[i].c,
    { crew, lights: consolePos } = stations,
    boost = lights.has(i);
  const rect = (x, y, w, h, color) => {
    fx.fillStyle = color;
    fx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const beat = Math.sin(((t * bpm) / 60) * 2 * Math.PI);
  glow(836, 450, 320, c, 0.12 + 0.05 * beat);
  if (boost) {
    fx.save();
    fx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 6; j++) {
      let x = 190 + j * 254,
        y = 714,
        left = x + 240 * Math.sin(t * 1.7 + j);
      fx.globalAlpha = 0.12 + 0.045 * beat;
      fx.fillStyle = c;
      fx.beginPath();
      fx.moveTo(x, 18);
      fx.lineTo(left - 90, y);
      fx.lineTo(left + 90, y);
      fx.fill();
    }
    fx.restore();
  }
  for (let j = 0; j < (boost ? 162 : 32); j++) {
    const rise = [1, 5, 6, 7].includes(i),
      a = t * (i === 6 ? 0.63 : 1.2) + j * 78.1;
    let x = 132 + ((j * 213) % 1400) + Math.sin(a) * 40,
      y = (j * 379 + t * (60 + (j % 52))) % 920;
    if (rise) y = 920 - y;
    fx.globalAlpha = 0.6 + 0.3 * Math.sin(a);
    rect(
      x,
      y,
      boost ? 7 : 4,
      boost && i === 8 ? 15 : 5,
      i === 8 ? palette[j % 8] : j % 3 ? c : '#ffffff',
    );
    if (boost && i === 7) rect(x + 2, y - 5, 3, 16, c);
  }
  fx.globalAlpha = 1;
  // Guests dance in clusters off the main route.
  for (let side of [-1, 1])
    for (let j = 0; j < 4 + (i % 3); j++) {
      let x = 836 + side * (255 + j * 55 + (i % 3) * 32),
        y = 481 + ((j * 31 + i * 15) % 67);
      person(x, y, i * 7 + j + (side + 1) * 3, t, 'fan', 3.7);
    }
  // The host, illuminated counter, monitor and pass scanner.
  person(836, 507, i + 45, t, 'dj', 6.4);
  rect(657, 548, 358, 39, '#0c062aaa');
  rect(670, 477, 332, 92, '#100b24');
  rect(678, 491, 316, 69, '#332554');
  rect(685, 500, 302, 53, '#100d2b');
  rect(656, 465, 360, 36, '#0c0926');
  rect(663, 472, 346, 18, '#74659c');
  rect(663, 486, 346, 7, c);
  rect(694, 417, 66, 54, '#120c29');
  rect(700, 424, 54, 36, '#564c86');
  rect(709, 433, 37, 6, c);
  rect(709, 446, 22, 5, c);
  rect(921, 445, 50, 27, '#140e30');
  rect(930, 450, 32, 9, c);
  for (let j = 0; j < 29; j++) {
    let h = 7 + Math.round(27 * Math.abs(Math.sin(j * 0.68 + t * 4)));
    rect(695 + 10 * j, 544 - h, 6, h, j % 5 ? c : '#fff');
  }
  glow(836, 540, 145, c, 0.15);
  person(crew.x, crew.y - 83, i + 20, t, 'guide', 5);
  let x = consolePos.x,
    y = consolePos.y - 80;
  rect(x - 58, y - 97, 116, 100, '#100921');
  rect(x - 49, y - 88, 98, 76, '#302853');
  rect(x - 43, y - 81, 86, 43, '#09071a');
  for (let j = 0; j < 7; j++) {
    let h = 10 + Math.round(24 * Math.abs(Math.cos(j + t * 3)));
    rect(x - 37 + j * 11, y - 41 - h, 8, h, boost ? palette[j] : c);
  }
  for (let j = 0; j < 3; j++) rect(x - 39 + j * 30, y - 30, 20, 11, j === 1 ? '#fff' : c);
  glow(x, y - 48, 102, c, boost ? 0.45 : 0.15);
  if (near === null && hero.y > 742)
    for (let j = 0; j < 2; j++) {
      fx.globalAlpha = 0.75 + 0.23 * beat;
      for (let k = -3; k <= 3; k++) rect(832 + k * 6, 617 + j * 23 + Math.abs(k) * 4, 7, 7, c);
    }
  fx.globalAlpha = 1;
  person(hero.x, hero.y, 11, t, 'player', 4.5);
}
