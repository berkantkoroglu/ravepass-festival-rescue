// The short set keeps original record and goal IDs for references and saved answers.
// Only the paired quizzes use positions within the selected set.
const classroom = new URLSearchParams(location.search).get('mode') !== 'full';
const { lo, ev, areas, g, follow, quick, claim, acts } = DATA;
const q = classroom ? [DATA.q[0], DATA.q[3], DATA.q[2]] : DATA.q;
const roll = classroom ? [DATA.roll[0]] : DATA.roll;
const recordIds = classroom ? [3, 5, 6] : ev.map((_, i) => i);
const ratingIds = classroom ? [3, 4] : g.map((_, i) => i);
const maxPoints = recordIds.length * 10 + 20 + ratingIds.length * 20 + roll.length * 10 + 20;
const minutes = classroom ? 5 : 45;
const runName = classroom ? 'Classroom' : 'Full case';
const $ = (s) => document.querySelector(s),
  app = $('main'),
  modal = $('dialog'),
  steps = [
    'Start',
    'Pre-test',
    'Brief',
    'Evidence',
    'Sort',
    'Claim',
    'Rate',
    'Roll up',
    'Act',
    'Post-test',
    'Debrief',
  ],
  ranks = 'NPLF',
  words = ['Not achieved', 'Partially', 'Largely', 'Fully'],
  key = classroom ? 'ravepass.classroom.1' : 'ravepass.festival.3',
  esc = (t) =>
    String(t ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
let s = {
    at: 0,
    max: 0,
    read: [],
    pre: {},
    post: {},
    sort: {},
    micro: {},
    claim: {},
    roll: {},
    acts: [],
    ratings: {},
    ri: 0,
    done: {},
    seenFollow: false,
  },
  saved = true;
try {
  let t = JSON.parse(localStorage.getItem(key));
  if (t && t.done) s = t;
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    saved = false;
  }
}
const correct = (set, bank) => bank.filter((v, i) => s[set][i] === v[2]).length;
function points() {
  let d = s.done;
  return (
    (s.marked
      ? 10 * recordIds.filter((i) => s.marked['sort' + i] && s.sort[i] === maps[i]).length
      : 0) +
    (d.claim ? 20 * correct('claim', [claim]) : 0) +
    ratingIds.reduce(
      (a, i) =>
        a +
        (d['r' + i]
          ? Math.max(0, 20 - 10 * Math.abs(ranks.indexOf(s.ratings[i]) - ranks.indexOf(g[i][5])))
          : 0),
      0,
    ) +
    10 * roll.filter((v, i) => s.marked['roll' + i] && s.roll[i] === v[2]).length +
    (d.acts ? 10 * s.acts.filter((i) => [0, 3].includes(i)).length : 0)
  );
}
const maps = [0, 1, 2, 4, 5, 6, 3, 2],
  badge = () =>
    points() >= maxPoints * 0.85
      ? 'Lead Assessor'
      : points() >= maxPoints * 0.6
        ? 'Assessor'
        : 'Junior Assessor';
const elapsed = () => (s.start ? Math.max(0, Math.floor(((s.end || Date.now()) - s.start) / 1000)) : 0);
function clock(t) {
  return [Math.floor(Math.abs(t) / 60), Math.abs(t) % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
const button = (t, fn, cls = 'primary', dis = false) =>
    `<button class="${cls}" onclick="${fn}" ${dis ? 'disabled' : ''}>${t}</button>`,
  advance = (t = 'Continue', dis = false) => advanceBtn(t, dis);
function reset() {
  if (confirm('Clear this run and its scores? Save your summary first.')) {
    try {
      localStorage.removeItem(key);
    } catch {}
    location.reload();
  }
}
const heading = (a, b, c = '') => `<span class="tag">${a}</span><h1>${b}</h1><p class="sub">${c}</p>`;
const notice = (yes, t, ref = '') =>
  `<div class="${yes ? 'feedback' : 'warn'}"><b>${yes ? 'Correct.' : 'Review this.'}</b> ${t}<small>${ref}</small></div>`;
const meter = (a, b) => `<div class="meter"><div style="width:${(100 * a) / b}%"></div></div>`;
const scope = (a) =>
  [...g, ...quick].filter((v) => v[0].split(' ')[0] === a).sort((x, y) => x[0].localeCompare(y[0]));
function brief() {
  if (classroom)
    return (
      heading(
        'Lotus / Classroom',
        'The warning before opening night',
        'Elif reported slow QR scans two weeks before the festival. The update shipped. Then 8,000 fans waited 75 minutes.',
      ) +
      `<div class="grid"><article class="card"><h2>TMMi · What should happen?</h2>Match the records to the testing goals. Tracking progress and acting on a warning are two different jobs.</article>
    <article class="card"><h2>TAMAR · What can we prove?</h2>Check the evidence before rating a goal. Ask for missing information. For a complete set of goals, use the lowest rating.</article></div>
    <p class="note">N · Not achieved &nbsp; P · Partially &nbsp; L · Largely &nbsp; F · Fully</p>` +
      advance('Open evidence room')
    );
  return (
    heading(
      'Case brief / 01',
      'Opening night',
      'RavePass is a fictional festival technology company.',
    ) +
    `<div class="grid"><div class="card"><h2>Two weeks earlier</h2>At a small trial, QR validation slowed as crowds grew. Elif, the QA lead, asked for a load test. Selin, the product owner, wanted a shorter test window. Kerem, the CTO, prioritized shipping.</div><div class="card"><h2>At the gates</h2>Mert shipped the update. For 75 minutes, 8,000 guests waited. Some RFID wristbands charged twice. Can, the organizer, may cancel the contract. Find the test process gaps behind the disruption.</div></div>
<div class="card" style="margin-top:16px"><h2>How to read the model</h2><p>TMMi has five maturity levels. From Level 2, process areas describe parts of testing. Goals are required. Practices describe expected ways of meeting them. Alternatives can work if evidence supports them. Examples are informative.</p><small>TMMi v2.0 · pp. 21–22. K1 and K2 cover selected Level 2 areas. K5 covers two Level 3 areas.</small></div>
<h2>Six process areas · 21 goals</h2><div class="grid">${areas
      .map(
        ([u, n, a, t, p, r]) =>
          `<section class="card"><span class="tag">${u} / ${n} / ${a} · pp. ${r}</span><h3>${t}</h3>${p}<ul>${scope(
            a,
          )
            .map((x) => '<li>' + x[0].split(' ')[1] + ' · ' + x[1] + '</li>')
            .join('')}</ul></section>`,
      )
      .join('')}</div>
<div class="card" style="margin-top:16px"><h2>Rating rules</h2><p><b>N</b> Not achieved (0–15%) &nbsp; <b>P</b> Partially achieved (&gt;15–50%) &nbsp; <b>L</b> Largely achieved (&gt;50–85%) &nbsp; <b>F</b> Fully achieved (&gt;85–100%). These percentages apply to practices only.</p><p>Judge a goal by the impact of weaknesses. In this case, N in a practice rules out L and F. A P also rules out F. Explain any goal rating above its weakest practice. Never average letters. If evidence is insufficient, seek more or record NR (Not Rated).</p><p>For complete sets, the lowest goal sets the area and the lowest area sets the level. All applicable areas must reach L or F for achievement. An NR propagates upward. Seven selected goals cannot establish a maturity level.</p><small>TAMAR R1.3 §§3.4.2–3.4.3, pp. 13–16 and Annex 2, pp. 28–29.</small></div>${advance('Open evidence room')}`
  );
}
const paper = (n) =>
  `<span class="tag">E${n} / ${ev[n - 1][0]}</span><h2>${ev[n - 1][1]}</h2><small>${ev[n - 1][2]}</small><p class="paper">${ev[n - 1][3]}</p><p class="note">${ev[n - 1][4]}</p>`;
const details = (n, o = false) =>
  `<details ${o ? 'open' : ''}><summary>E${n} · ${ev[n - 1][1]}</summary><div style="margin-top:15px">${paper(n)}</div></details>`;
function valid() {
  const id = ratingIds[s.ri];
  return !!s.ratings[id] && (id !== 3 || s.seenFollow);
}
function choose(j) {
  let i = ratingIds[s.ri];
  s.ratings[i] = ranks[j];
  save();
  document.querySelectorAll('.rating button').forEach((b, k) => {
    b.classList.toggle('picked', k === j);
    b.setAttribute('aria-pressed', k === j);
  });
  $('.submit').disabled = !valid();
}
function judge() {
  let i = ratingIds[s.ri];
  if (!valid()) return;
  s.done['r' + i] = true;
  if (s.ri === ratingIds.length - 1) {
    s.done.rate = true;
    s.max = Math.max(s.max, 7);
  }
  celebrate(s.ri === ratingIds.length - 1);
  render(false);
  $('#comparison').scrollIntoView({ block: 'center' });
}
function rate() {
  let i = ratingIds[s.ri],
    [id, t, p, pg, docs, a, reason, trap] = g[i],
    done = s.done['r' + i],
    r = s.ratings[i],
    dist = Math.abs(ranks.indexOf(r) - ranks.indexOf(a)),
    area = areas.find((x) => id.startsWith(x[2] + ' '));
  return (
    heading(
      'Ember 05 / ' + area[0] + ' / ' + id + ' / ' + (s.ri + 1) + ' of ' + ratingIds.length,
      t,
      area[1] + ' ' + area[3] + ' · TMMi v2.0 pp. ' + pg,
    ) +
    meter(s.ri + 1, ratingIds.length) +
    `<section class="grid"><div class="card"><span class="tag">Practice checklist</span><ul>${p
      .split(' / ')
      .map((x) => '<li>' + x + '</li>')
      .join(
        '',
      )}</ul><small>Use impact and coverage. Do not average ratings.</small></div><div class="card"><span class="tag">Case evidence</span>${docs.map((n, j) => details(n, j === 0)).join('')}</div></section>
${i === 3 ? `<div class="note"><b>Is E7 enough?</b> It leaves P1.2, P1.3 and P1.5 unresolved. With E7 alone, record NR and request a follow-up. ${s.seenFollow ? '<p><b>Scenario assumption</b> · ' + follow + '</p>' : button('Request follow-up', 's.seenFollow=true;render(false)', 'link')}</div>` : ''}
${
  i === 3 && !s.seenFollow
    ? ''
    : `<div class="card" style="margin-top:16px"><span class="tag">Your rating · ${id}</span><div class="rating">${words.map((w, j) => `<button onclick="choose(${j})" class="${r === ranks[j] ? 'picked' : ''}" aria-pressed="${r === ranks[j]}" ${done ? 'disabled' : ''}>${ranks[j]}<small>${w}</small></button>`).join('')}</div>
${done ? '' : button('Show expert answer', 'judge()', 'primary submit', !valid())}</div>
${
  done
    ? `<div class="grid" id="comparison"><div class="card"><span class="tag">Your decision / +${Math.max(0, 20 - dist * 10)} pts</span><h2>${r} · ${dist === 0 ? 'Exact match' : dist === 1 ? 'One step away' : 'Revisit the evidence'}</h2>${id} · ${words[ranks.indexOf(r)]}</div><div class="card"><span class="tag">Expert / ${id}</span><h2>${a} · ${words[ranks.indexOf(a)]}${a === 'N' ? '' : ' achieved'}</h2>${reason}<br><small>TMMi v2.0 pp. ${pg} · TAMAR pp. 14–15</small></div></div><div class="${dist ? 'warn' : 'note'}"><b>${dist ? 'Misconception check' : 'Keep in mind'}</b> &nbsp; ${trap}</div>
<div class="actions">${s.ri === ratingIds.length - 1 ? advance('Roll up ratings') : button('Next goal →', 's.ri++;render()')}</div>`
    : ''
}`
}
${s.ri ? '<br>' + button('← Previous goal', 's.ri--;render()', 'link') : ''}`
  );
}
function toggle(j, el) {
  if (el.checked) s.acts.push(j);
  else s.acts = s.acts.filter((n) => n !== j);
  save();
  app.querySelectorAll('input').forEach((x) => (x.disabled = !x.checked && s.acts.length === 2));
  $('.submit').disabled = s.acts.length !== 2;
}
function action() {
  let done = s.done.acts;
  return (
    heading(
      'Orbit 07 / LO3',
      'Which two changes come first?',
      'You have two slots before next season. Address both the ignored warning and the missing test approach.',
    ) +
    '<div class="card">' +
    acts
      .map(
        (t, i) =>
          `<label class="choice"><input type="checkbox" onchange="toggle(${i},this)" ${s.acts.includes(i) ? 'checked' : ''} ${done || (s.acts.length === 2 && !s.acts.includes(i)) ? 'disabled' : ''}>${'ABCDE'[i]}. ${t}</label>`,
      )
      .join('') +
    '</div>' +
    (done
      ? notice(
          s.acts.includes(0) && s.acts.includes(3),
          'A + D. Assign and verify the corrective action, then test realistic traffic against a threshold. Cosmetic edits, untested hardware changes and extra single-ticket cases leave at least one gap open.',
          'TMC G3 P3.2–3 · pp. 50–51 / NFT G2 P2.2–3 · pp. 97–98',
        ) +
        '<div class="actions">' +
        simulation() +
        advance('Take the post-test') +
        '</div>'
      : button('Confirm two actions', "commit('acts')", 'primary submit', s.acts.length !== 2))
  );
}
function split(k, l) {
  let items = q.map((v, i) => (v[3] === l ? i : -1)).filter((i) => i >= 0);
  return items.filter((i) => s[k][i] === q[i][2]).length + '/' + items.length;
}
function summary() {
  return [
    'RavePass Gate Check 2.1 | Festival edition 3.3 | ' + runName,
    'Pre ' +
      correct('pre', q) +
      '/' +
      q.length +
      ' | Post ' +
      correct('post', q) +
      '/' +
      q.length +
      ' | Points ' +
      points() +
      '/' +
      maxPoints +
      ' | ' +
      badge(),
    'Brief to post ' + clock(elapsed()),
    ...lo.map((_, i) => 'LO' + (i + 1) + ' ' + split('pre', i + 1) + ' → ' + split('post', i + 1)),
    ...q.map(
      (v, i) =>
        'Q' + (i + 1) + ' ' + 'ABCD'[s.pre[i]] + ' → ' + 'ABCD'[s.post[i]] + ' | Key ' + 'ABCD'[v[2]],
    ),
    ...ratingIds.map((i) => g[i][0] + ' ' + s.ratings[i] + ' / ' + g[i][5]),
    ...(classroom
      ? []
      : ['Quick matches ' + quick.filter((v, i) => +v[0].slice(-1) === s.micro[i]).length + '/14']),
  ].join('\n');
}
async function copyResult() {
  let box = $('#results');
  try {
    await navigator.clipboard.writeText(box.value);
    $('#msg').textContent = 'Copied.';
  } catch {
    box.focus();
    box.select();
    $('#msg').textContent = 'Selected. Press Ctrl+C or use Copy.';
  }
}
function download() {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([summary()], { type: 'text/plain' }));
  a.download = 'RavePass-result.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function finish() {
  let good = s.acts.includes(0) && s.acts.includes(3);
  return (
    heading(
      'Debrief / 8 stages complete',
      badge() + ' · ' + points() + ' / ' + maxPoints,
      'Brief to post-test ' +
        clock(elapsed()) +
        ' · ' +
        runName +
        ' · The badge reflects your decisions.',
    ) +
    `<div class="grid"><div class="card"><span class="tag">Pre-test → post-test</span><h2 class="big">${correct('pre', q)} / ${q.length} → ${correct('post', q)} / ${q.length}</h2>${lo.map((t, i) => `<div class="line"><b>LO${i + 1} &nbsp; ${split('pre', i + 1)} → ${split('post', i + 1)}</b><br>${t}</div>`).join('')}</div>
<div class="card"><span class="tag">Next season / scenario</span><h2>${good ? 'The team rehearses before opening.' : 'The next opening is still at risk.'}</h2><ul>
<li>${s.claim[0] === 1 ? 'Risk meetings now have an attendance record.' : 'Who helped assess the risks remains unclear.'}</li>
<li>${s.ratings[4] === 'N' ? 'The team flags unanswered warnings for review.' : 'Staff still confuse sending a warning with resolving it.'}</li>
${
  classroom
    ? ''
    : `<li>${s.ratings[5] === 'P' ? 'Testers bring gate requirements to the review.' : 'Another review may focus only on formatting.'}</li>
<li>${s.ratings[6] === 'N' ? 'The missing performance approach is visible.' : 'Performance needs may stay out of scope.'}</li>`
}
<li>${s.acts.includes(0) ? 'The warning has an owner.' : 'No one owns the warning.'} ${s.acts.includes(3) ? 'The rehearsal tests peak traffic.' : 'Peak traffic remains untested.'}</li></ul></div></div>
<h2 style="margin-top:24px">Your rating / expert rating</h2>${ratingIds
      .map((i) => g[i])
      .map(
        ([id, t, p, pg, d, r, reason], pos) =>
          `<details><summary>${id} &nbsp; ${s.ratings[ratingIds[pos]]} / ${r} &nbsp; · &nbsp; ${t}</summary><p></p>${reason}<br><small>TMMi v2.0 pp. ${pg}</small></details>`,
      )
      .join('')}
<section class="card"><h2>Anonymous result</h2><p>Only scores and choices are included. ${classroom ? 'Classroom run · Keep this separate from full-case pilot results.' : 'Share with the facilitator if you are taking part in a pilot.'}</p><textarea id="results" aria-label="Results" rows="6" readonly>${esc(summary())}</textarea><div class="actions">${button('Copy summary', 'copyResult()')} ${button('Save text file', 'download()', '')} <span role="status" id="msg"></span></div></section>`
  );
}
