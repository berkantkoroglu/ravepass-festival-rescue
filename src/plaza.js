// World positions use the native festival map coordinates.
const fx = $('#dancers').getContext('2d'),
  sparkle = $('#sparks').getContext('2d'),
  held = new Set();
let hero = { x: 675, y: 590 },
  walking = false,
  route = [],
  arrive = null,
  lastFrame = 0,
  frame = 0,
  near = null;
const palette = [
    '#64ffe2',
    '#fe649c',
    '#66b7ff',
    '#c898ff',
    '#fff392',
    '#ff7044',
    '#c6f851',
    '#ecedff',
  ],
  skin = ['#e89660', '#ffcd95', '#97523d', '#bd714d', '#ffb98a'],
  hair = ['#191434', '#5d244e', '#361733', '#ffd265', '#fa3183', '#18dbc9', '#863de3'];
function person(x, y, id, t, kind = 'fan', size = 2.7, djColor = '#45fff1') {
  const dj = kind === 'dj',
    me = kind === 'player',
    walk = kind === 'walk' || (me && walking),
    dance = !(walk || me);
  let phase = ((t * bpm) / 60) * Math.PI * 2 + id * 1.73;
  let bounce = s.still ? 0 : Math.sin(phase),
    up = Math.round(Math.max(0, bounce) * (dance ? 1.6 : walk ? 1 : 0)),
    step = walk && !s.still ? Math.sign(Math.sin(12 * t)) : 0;
  const color = me ? '#f7ff66' : dj ? djColor : palette[id % 8],
    face = skin[id % 5],
    h = dj ? '#ee3aba' : me ? '#f2e997' : hair[id % 7],
    edge = '#100b25';
  let b = (a, b, w, h, col) => {
    fx.fillStyle = col;
    fx.fillRect(a, b, w, h);
  };
  fx.save();
  fx.translate(Math.round(x), Math.round(y));
  fx.scale(size, size);
  if (!dj) {
    b(-6, -1, 12, 2, '#10042898');
    b(-4, 0, 8, 2, '#10042885');
    b(-3, -6, 6, 4, edge);
    for (let sign of [-1, 1]) {
      let l = sign < 0 ? -3 : 1,
        a = step * sign;
      b(l, -4, 2, 4 + a, '#272446');
      b(l, -1 + a, 2, 1, me ? '#71fbfe' : '#c5c7f1');
      b(l, -2 + a, 1, 1, '#665887');
    }
  }
  fx.translate(0, -up);
  b(-4, -11, 8, 7, edge);
  b(-3, -10, 6, 5, color);
  b(-3, -7, 6, 2, '#13072750');
  b(-2, -10, 1, 4, '#ffffff66');
  if (me || dj) {
    b(-1, -10, 2, 5, '#33314f');
    b(0, -8, 1, 1, '#fff');
  }
  for (let k of [-1, 1]) {
    let raised = (dance && (id % 3 === 0 || k > 0) && bounce > -0.4) || (dj && k < 0);
    let dx = k === 1 ? 3 : -5;
    let dy = walk ? step * k : 0;
    b(dx, -10 + dy, 2, 3, color);
    b(dx, -8 + dy, 2, 2, face);
    if (raised) {
      b(dx + k, -11, 2, 4, face);
      b(dx + 2 * k, -14, 2, 4, face);
      b(dx + 2 * k, -13, 2, 1, color);
    } else if (dj) b(dx + k, -7, 2, 2, face);
  }
  b(-5, -18, 10, 6, edge);
  b(-4, -19, 8, 8, edge);
  b(-3, -12, 6, 2, edge);
  b(-4, -17, 8, 5, face);
  b(-3, -12, 6, 1, face);
  b(-4, -18, 8, 3, h);
  b(-3, -19, 6, 2, h);
  b(-4, -17, 1, 4, h);
  b(3, -17, 1, 4, h);
  b(-3, -18, 4, 1, '#ffffff52');
  if (id % 3 === 0 || dj) {
    b(-2, -20, 4, 2, h);
    b(-3, -17, 5, 2, h);
    b(2, -19, 2, 3, h);
  }
  if (y > 480 && y < 600 && !me && !dj && kind === 'fan') {
    b(-4, -16, 8, 4, h);
    b(-3, -13, 6, 2, h);
    if (id % 2) b(-2, -13, 4, 4, h);
  } else if (id % 4 === 0 || dj) {
    b(-4, -15, 8, 2, edge);
    b(-3, -15, 2, 1, '#50fffc');
    b(1, -15, 2, 1, '#50fffc');
  } else {
    b(-2, -14, 1, 1, edge);
    b(1, -14, 1, 1, edge);
    b(-1, -12, 2, 1, '#bc6160');
  }
  if (me || dj || id % 5 === 1) {
    b(-4, -20, 8, 1, edge);
    b(-5, -19, 1, 5, edge);
    b(4, -19, 1, 5, edge);
    for (let k of [-6, 4]) {
      b(k, -16, 2, 4, edge);
      b(k, -15, 2, 2, color);
    }
  }
  if (me) {
    b(-4, -25, 8, 2, '#13102d');
    b(-3, -25, 6, 1, color);
    b(-2, -24, 4, 1, color);
    b(-1, -23, 2, 1, color);
  }
  fx.restore();
}
const fans = [
  [737, 475],
  [934, 473],
  [709, 491],
  [960, 492],
  [749, 515],
  [911, 518],
  [774, 531],
  [875, 530],
  [819, 532],
  [694, 529],
  [979, 537],
  [728, 555],
  [761, 570],
  [806, 568],
  [847, 570],
  [893, 565],
  [941, 563],
  [986, 577],
  [1042, 509],
  [640, 476],
  [1000, 447],
  [665, 422],
  [206, 320],
  [498, 300],
  [686, 304],
  [997, 316],
  [1177, 297],
  [1478, 307],
  [174, 580],
  [464, 585],
  [1210, 582],
  [1496, 581],
  [192, 870],
  [465, 872],
  [645, 869],
  [1028, 869],
  [1230, 871],
  [1485, 870],
];
function resetWalk() {
  held.clear();
  route = [];
  arrive = null;
  walking = false;
}
function travel(i) {
  resetWalk();
  let target = i ? stages[i] : { x: 835, y: 535 };
  let x = target.x,
    y = target.y,
    channel = hero.x < 836 ? 596 : 1075;
  if (s.still || mode !== 'map') {
    hero = { x, y };
    visit(i);
    return;
  }
  if (Math.abs(hero.y - y) > 90) route.push([channel, hero.y], [channel, y]);
  route.push([x, y]);
  arrive = i;
}
function move(dt) {
  let dx = +(held.has('d') || held.has('arrowright')) - +(held.has('a') || held.has('arrowleft')),
    dy = +(held.has('s') || held.has('arrowdown')) - +(held.has('w') || held.has('arrowup'));
  walking = !!(dx || dy || route.length);
  if (dx || dy) {
    let v = (dt * (held.has('shift') ? 570 : 360)) / Math.hypot(dx, dy);
    let nx = Math.max(60, Math.min(1612, hero.x + dx * v)),
      ny = Math.max(80, Math.min(880, hero.y + dy * v));
    const wall = (x, y) =>
      stages.slice(1).some((b) => Math.abs(b.x - x) < 187 && y > b.y - 239 && y < b.y - 34) ||
      (Math.abs(x - 838) < 87 && y > 392 && y < 475);
    if (!wall(nx, hero.y)) hero.x = nx;
    if (!wall(hero.x, ny)) hero.y = ny;
  } else if (route.length) {
    let [x, y] = route[0],
      d = Math.hypot(x - hero.x, y - hero.y),
      v = dt * 2370;
    if (d <= v) {
      hero.x = x;
      hero.y = y;
      route.shift();
      if (!route.length && arrive !== null) {
        let i = arrive;
        resetWalk();
        visit(i);
        return;
      }
    } else {
      hero.x += ((x - hero.x) * v) / d;
      hero.y += ((y - hero.y) * v) / d;
    }
  }
  updatePrompt();
}
function glow(x, y, r, color, alpha) {
  fx.save();
  fx.globalAlpha = alpha;
  let g = fx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  fx.fillStyle = g;
  fx.fillRect(x - r, y - r, 2 * r, 2 * r);
  fx.restore();
}
function plaza(t) {
  fx.clearRect(0, 0, 1672, 941);
  let beat = Math.sin((t * 2 * Math.PI * bpm) / 60);
  fx.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 8; i++) {
    let { x, y, c } = stages[i],
      sy = y - 68;
    let a = isDone(i) ? 0.32 : i === current() ? 0.45 : 0.1;
    glow(x, sy, 138, c, a * (0.78 + beat * 0.2));
    for (let dir of [-1, 1]) {
      let d = dir * (80 + Math.sin(t * 1.3 + i) * 65);
      fx.fillStyle = c;
      fx.globalAlpha = a * 0.5;
      fx.beginPath();
      fx.moveTo(x + dir * 92, sy);
      fx.lineTo(x + d - 26, sy - 176);
      fx.lineTo(x + d + 24, sy - 176);
      fx.fill();
      fx.globalAlpha = 1;
    }
  }
  glow(838, 437, 120, '#46facf', 0.17 + 0.04 * beat);
  fx.globalCompositeOperation = 'source-over';
  person(838, 437, 9, t, 'dj', 4.25);
  fx.fillStyle = '#14102f';
  fx.fillRect(794, 421, 87, 20);
  for (let i = 0; i < 17; i++) {
    let h = 4 + Math.floor(12 * Math.abs(Math.sin(t * 4 + i * 0.8)));
    fx.fillStyle = i % 3 === 0 ? '#fb70ce' : '#43ffdb';
    fx.fillRect(798 + 4.7 * i, 438 - h, 3, h);
  }
  for (let i = 0; i < fans.length; i++) {
    let [x, y] = fans[i];
    person(x, y, i + 1, t, 'fan', i <= 21 ? 2.56 : 2.15);
  }
  for (let j = 0; j < 10; j++) {
    let off = (t * (32 + (j % 3) * 17) + j * 174) % 890,
      x = j % 2 ? 600 : 1074;
    person(x + Math.sin(j * 3.7) * 22, 60 + (j % 3 ? off : 890 - off), j + 45, t, 'walk', 2.2);
  }
  for (let k = 0; k < 4; k++)
    person(90 + ((t * (32 + k * 8) + k * 350) % 1460), k % 2 ? 322 : 596, k + 20, t, 'walk', 2.2);
  for (let j = 0; j < 42; j++) {
    let a = t * 1.75 + j * 61.3;
    fx.globalAlpha = 0.36 + 0.33 * Math.sin(a);
    fx.fillStyle = palette[j % 8];
    fx.fillRect(
      500 + ((j * 117) % 688) + Math.sin(a) * 4,
      354 + ((((j * 229 + 880 - t * 21) % 200) + 200) % 200),
      4,
      4,
    );
  }
  fx.globalAlpha = 1;
  person(hero.x, hero.y, 11, t, 'player', 3.18);
  if (hero.y > 100 && near === null) {
    fx.fillStyle = '#16102a';
    fx.fillRect(hero.x - 26, hero.y - 105, 52, 23);
    fx.fillStyle = '#fffb77';
    fx.font = 'bold 18px Pixel, monospace';
    fx.textAlign = 'center';
    fx.fillText('YOU', hero.x, hero.y - 87);
  }
  if (s.done.post) {
    for (let j = 0; j < 96; j++) {
      fx.fillStyle = palette[j % 8];
      fx.fillRect(
        (j * 193 + Math.sin(t * 3 + j) * 20) % 1672,
        (j * 181 + t * (76 + (j % 33))) % 941,
        5,
        9,
      );
    }
  }
}
function gateFX(t) {
  let p = sparkle;
  p.clearRect(0, 0, 1672, 941);
  p.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 108; j++) {
    let x = ((j * 277) % 1672) + Math.sin(t + j) * 12,
      y = 941 - ((j * 311 + t * (9 + (j % 22))) % 941);
    p.globalAlpha = 0.32 + 0.26 * Math.sin(t * 1.9 + j);
    p.fillStyle = palette[j % 8];
    p.fillRect(x, y, 2 + (j % 4), 3);
  }
  for (let j = 0; j < 3; j++) {
    let x = 662 + j * 176,
      y = 436,
      r = 65,
      g = p.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, '#ff183a');
    g.addColorStop(1, 'transparent');
    p.globalAlpha = 0.28 + Math.sin(t * 4) * 0.18;
    p.fillStyle = g;
    p.fillRect(x - r, y - r, r * 2, r * 2);
  }
  p.globalAlpha = 1;
}
function animate(ms) {
  requestAnimationFrame(animate);
  let dt = Math.min(0.07, (ms - lastFrame) / 1000);
  if (dt < 0.03 || document.hidden) return;
  lastFrame = ms;
  if (mode === 'task' || modal.open) return;
  let t = s.still ? 1 : ms / 1000;
  if (mode === 'gate') gateFX(t);
  else if (mode === 'room') {
    moveInside(dt);
    if (mode === 'room') drawInside(t);
  } else {
    move(dt);
    if (mode === 'map') plaza(t);
  }
}
addEventListener('blur', () => held.clear());
addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()));
addEventListener('keydown', (e) => {
  if (modal.open || /textarea|input|select/i.test(e.target.tagName)) return;
  let k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === 'escape' && !e.repeat) {
    if (mode === 'task' && s.at < 9) enterRoom(s.at, true);
    else if (mode === 'room' || mode === 'task') square();
    return;
  }
  if (mode === 'room' || mode === 'map') {
    if (k === 'e' && !e.repeat) {
      e.preventDefault();
      interact();
      return;
    }
    if (['a', 'w', 's', 'd', 'arrowup', 'arrowleft', 'arrowright', 'arrowdown', 'shift'].includes(k)) {
      e.preventDefault();
      route = [];
      arrive = null;
      held.add(k);
      return;
    }
  }
  if (mode !== 'map') return;
  if (!e.repeat && k === '?') travel(0);
  else if (!e.repeat && /^[1-8]$/.test(k)) travel(+k);
});
