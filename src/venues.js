// All interaction distances use the same coordinates as the 1672 × 941 canvas.
// Crew and dancers swap sides. The DJ stays on the entrance axis.
const venues = [
  null,
  [
    'Mika',
    'Use your own judgment for the eight opening questions. Your starting score is separate from festival points.',
    335,
    1315,
    0,
  ],
  [
    'Hana',
    'Check who created each record and when. Keep promises about future work separate from records of completed work.',
    1280,
    316,
    36,
  ],
  [
    'Rael',
    'Ask what question a record actually answers. Two records can point to the same goal, even when they come from different sources.',
    290,
    1230,
    8,
  ],
  [
    'Skye',
    'Compare each claim with what you can confirm independently. What information would you still need from another person?',
    1370,
    410,
    62,
  ],
  [
    'Ash',
    'For each practice, look for implementation and gaps. In your note, connect a record to a practice and explain why a gap matters.',
    397,
    1370,
    24,
  ],
  [
    'Ivy',
    'Before combining ratings, make an inventory. Which goals were assessed? Which ones are missing?',
    1242,
    295,
    48,
  ],
  [
    'Vega',
    'After choosing two improvements, change one safeguard at a time in the rehearsal. Watch what happens to the queue.',
    320,
    1260,
    58,
  ],
  [
    'Rin',
    'Finish the eight questions, compare your scores by outcome and export your anonymous report before starting over.',
    1336,
    340,
    14,
  ],
];
let roomId = 0,
  stations = {},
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
    else toast('Move closer to the DJ, crew member or exit.');
  }
}
function enterRoom(i, returning = false) {
  const b = stages[i],
    [name, , crewX, , offset] = venues[i];
  roomId = i;
  s.hero = { x: b.x, y: b.y + 22 };
  setMode('room');
  const task = isDone(i)
    ? 'Review '
    : s.pos[b.key] || (i === 2 && s.briefed) || (i === 5 && s.ri)
      ? 'Resume '
      : 'Start ';
  stations = {
    dj: {
      x: 836,
      y: 628,
      range: 168,
      depth: 74,
      label: 'DJ ' + b.name,
      action: task + b.title.toLowerCase(),
    },
    crew: {
      x: crewX,
      y: 661 + offset,
      range: 110,
      depth: 92,
      label: name + ' · Tip',
      action: 'Talk to ' + name,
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
        `<button type="button" id="spot-${id}" class="spot" onclick="approach('${id}')" style="left:${p.x / 16.72}%;top:${(p.y - (id === 'exit' ? 0 : id === 'dj' ? 193 : 132)) / 9.41}%" aria-label="${p.label}"><span>${p.label}</span></button>`,
    )
    .join('');
  $('#mission').innerHTML =
    `<div class="hint"><span class="tiny">STAGE 0${i} / ${b.title}</span><strong>${b.name}</strong></div><div class="how">Walk up to DJ ${b.name} and press E, or tap the DJ.<small>${b.task}</small></div>${button('DJ ' + b.name, "approach('dj')", 'primary direct')}`;
  $('#compact').innerHTML = ['crew', 'exit']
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
  const [name, tip] = venues[roomId];
  if (id === 'dj') openStage(roomId);
  if (id === 'exit') square();
  if (id === 'crew')
    pop(
      name + ' · ' + stages[roomId].name,
      `<p>${tip}</p>${button('Back to the floor', 'modal.close()')}`,
    );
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
    Math.abs(x - 836) < 202 ? 614 : Math.abs(x - stations.crew.x) < 50 ? stations.crew.y - 15 : 554;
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
    { crew } = stations;
  const rect = (x, y, w, h, color) => {
    fx.fillStyle = color;
    fx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const beat = Math.sin(((t * bpm) / 60) * 2 * Math.PI);
  glow(836, 450, 320, c, 0.12 + 0.05 * beat);
  // Every room opens with its own lighting. Reduced motion freezes the beam positions.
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
  for (let j = 0; j < 162; j++) {
    const rise = [1, 5, 6, 7].includes(i),
      a = t * (i === 6 ? 0.63 : 1.2) + j * 78.1;
    let x = 132 + ((j * 213) % 1400) + Math.sin(a) * 40,
      y = (j * 379 + t * (60 + (j % 52))) % 920;
    if (rise) y = 920 - y;
    fx.globalAlpha = 0.6 + 0.3 * Math.sin(a);
    rect(x, y, 7, i === 8 ? 15 : 5, i === 8 ? palette[j % 8] : j % 3 ? c : '#ffffff');
    if (i === 7) rect(x + 2, y - 5, 3, 16, c);
  }
  fx.globalAlpha = 1;
  // Guests dance in clusters off the main route.
  for (let side of [-1, 1])
    for (let j = 0; j < 4 + (i % 3); j++) {
      let x = 836 + side * (255 + j * 55 + (i % 3) * 32),
        y = 481 + ((j * 31 + i * 15) % 67);
      person(x, y, i * 7 + j + (side + 1) * 3, t, 'fan', 3.7);
    }
  const crowdX = venues[i][3];
  for (let j = 0; j < 3; j++) {
    person(crowdX + (j - 1) * 59, 580 + (j % 2) * 27, i * 10 + j, t, 'fan', 3.9);
  }

  // Two spinning platters, a central mixer and a beat-synced LED facade.
  person(836, 507, i + 45, t, 'dj', 6.4, c);
  rect(657, 548, 358, 39, '#0c062aaa');
  rect(670, 477, 332, 92, '#100b24');
  rect(678, 491, 316, 69, '#332554');
  rect(685, 500, 302, 53, '#100d2b');
  rect(652, 443, 368, 55, '#0c0926');
  rect(659, 449, 354, 39, '#463967');
  rect(656, 487, 360, 6, c);
  for (const side of [-1, 1]) {
    const x = 836 + 111 * side;
    fx.save();
    fx.translate(x, 467);
    fx.scale(1, 0.46);
    for (const [r, color] of [
      [46, c],
      [41, '#0e0927'],
      [31, '#473a64'],
      [28, '#100e28'],
      [13, c],
      [5, '#fff'],
    ]) {
      fx.fillStyle = color;
      fx.beginPath();
      fx.arc(0, 0, r, 0, Math.PI * 2);
      fx.fill();
    }
    fx.rotate(t * 3.5 + side);
    rect(19, -3, 19, 6, '#ffffff');
    fx.restore();
    for (let j = 0; j < 3; j++) rect(831 + side * 50, 452 + j * 12, 10, 7, j === 1 ? '#ff67b3' : c);
  }
  rect(798, 448, 76, 38, '#15102d');
  for (let j = 0; j < 6; j++) {
    const x = 805 + j * 11;
    rect(x, 453, 6, 4, j % 2 ? c : '#ff69af');
    rect(x + 2, 460, 2, 20, '#73679b');
    rect(x - 1, 466 + 5 * Math.sin(t * 2 + j), 8, 5, '#ffffff');
  }
  for (let j = 0; j < 29; j++) {
    let h = 7 + Math.round(27 * Math.abs(Math.sin(j * 0.68 + t * 4)));
    rect(695 + 10 * j, 544 - h, 6, h, j % 5 ? c : '#fff');
  }
  glow(836, 540, 145, c, 0.15);
  person(crew.x, crew.y - 83, i + 20, t, 'guide', 5);
  if (near === null && hero.y > 742)
    for (let j = 0; j < 2; j++) {
      fx.globalAlpha = 0.75 + 0.23 * beat;
      for (let k = -3; k <= 3; k++) rect(832 + k * 6, 617 + j * 23 + Math.abs(k) * 4, 7, 7, c);
    }
  fx.globalAlpha = 1;
  person(hero.x, hero.y, 11, t, 'player', 4.5);
}
