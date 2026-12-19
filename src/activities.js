function records() {
  return (
    heading(
      'Lotus / ' + s.read.length + ' of ' + recordIds.length + ' opened',
      'The evidence room',
      'Open every record. Compare what people say with what the records show.',
    ) +
    meter(s.read.length, recordIds.length) +
    '<div class="grid">' +
    recordIds
      .map((i) =>
        button(
          `<span class="tag">E${i + 1} · ${ev[i][0]}</span>${ev[i][1]}<small>${s.read.includes(i + 1) ? '✓ Opened' : 'Open record ↗'}</small>`,
          `showDoc(${i + 1})`,
          'doc ' + (s.read.includes(i + 1) ? 'read' : ''),
        ),
      )
      .join('') +
    '</div><div class="actions">' +
    advance('Map', s.read.length !== recordIds.length) +
    button('Review briefing', 's.briefed=false;render()', '') +
    '</div>'
  );
}
function showDoc(n) {
  let [kind, t, who, a, z] = ev[n - 1];
  pop(
    'E' + n + ' · ' + t,
    `<span class="tag">${kind}</span><small>${who}</small><p class="paper">${a}</p><p class="note">${z}</p>${button('Close record', 'modal.close()')}`,
  );
  if (!s.read.includes(n)) s.read.push(n);
  if (s.read.length === recordIds.length && !s.done.evidence) {
    s.done.evidence = true;
    celebrate(true);
  }
  save();
  render(false);
}
function position(k, i) {
  s.pos[k] = i;
  render();
}
function choice(k, i, j) {
  if (s.marked[k + i] || s.done[k]) return;
  s[k][i] = j;
  save();
  app.querySelectorAll('[data-opt]').forEach((b) => {
    let a = b.dataset.opt == j;
    b.classList.toggle('picked', a);
    b.setAttribute('aria-pressed', a);
  });
  $('.submit').disabled = false;
}
function opt(k, i, j, t, selected, blocked, letter) {
  return `<button class="opt ${selected ? 'picked' : ''}" data-opt="${j}" aria-pressed="${selected}" onclick="choice('${k}',${i},${j})" ${blocked ? 'disabled' : ''}><b>${letter}</b><span>${t}</span></button>`;
}
function answer(k, i, bank) {
  if (s[k][i] == null || s.marked[k + i]) return;
  s.marked[k + i] = true;
  let last = i === bank.length - 1;
  if (last) {
    s.done[k] = true;
    if (k === 'post') s.end = Date.now();
  }
  if (k === 'pre' && !last) {
    position(k, i + 1);
    return;
  }
  if (k === 'pre' || s[k][i] === bank[i][2]) chime();
  else chime(false);
  render(false);
  $('.result')?.scrollIntoView({ block: 'nearest' });
}
function quiz(k, bank) {
  let i = s.pos[k] || 0,
    [text, options, a, l, why, src] = bank[i],
    marked = !!s.marked[k + i],
    pre = k === 'pre',
    last = i === bank.length - 1,
    chosen = s[k][i],
    done = s.done[k];
  let head = {
    pre: 'First impressions',
    post: 'What changed?',
    claim: 'Can the interview settle it?',
    roll: 'From goals to a level',
  }[k];
  let hint = {
    pre: 'Choose from what you know. You’ll get explanations during the post-test.',
    post: 'Decide again and compare with the expert.',
    claim: 'Check both sources before you decide.',
    roll: 'Use the lowest rating only when the relevant set is complete.',
  }[k];
  let source = k === 'claim' ? `<div class="grid">${details(8, true)}${details(3, true)}</div>` : '';
  let label = pre ? 'pre' : k;
  return (
    heading(
      (k === 'claim' ? 'LO2' : k === 'roll' ? 'LO3' : k === 'post' ? 'Final check' : 'Baseline') +
        ' / ' +
        (i + 1) +
        ' of ' +
        bank.length,
      head,
      hint,
    ) +
    meter(i + (marked ? 1 : 0), bank.length) +
    source +
    `<article class="card"><h2 class="question">${text}</h2>${options.map((o, j) => opt(k, i, j, o, chosen === j, marked, 'ABCD'[j])).join('')}
 ${marked && !pre ? '<div class="result">' + notice(chosen === a, 'Answer ' + 'ABCD'[a] + '. ' + why, src) + '</div>' : ''}</article>
 ${last && done ? `<div class="result note"><b>${correct(k, bank)} / ${bank.length}</b> &nbsp; ${pre ? 'Baseline saved. The next stage introduces the model.' : k === 'post' ? 'Review the explanations or open your report.' : 'Decision recorded. Your festival pass has a new stamp.'}</div>` : ''}
 <div class="actions">${!marked ? button(pre ? (last ? 'Finish pre-test' : 'Lock in & continue →') : 'Check decision', `answer('${k}',${i},${k === 'roll' ? 'roll' : k === 'claim' ? '[claim]' : 'q'})`, 'primary submit', chosen == null) : last ? advance('Map') : button('Next question →', `position('${k}',${i + 1})`, 'primary forward')}
 ${marked && i ? button('← Review previous', `position('${k}',${i - 1})`, '') : ''}</div>`
  );
}
const reasons = [
  'Policy principles belong to TPS G1. Look for expectations and distribution.',
  'Who can authorize and resource improvement? That is governance.',
  'The register ranks product risks. The missing risk is peak load.',
  'The question is about the response. The team left the warning without action or closure.',
  'Minutes show which review activities actually happened.',
  'A missing performance approach points to NFT G2.',
  'The report tracks progress and is discussed with management.',
  'The interview concerns participation in product risk assessment.',
];
const order = classroom ? [] : [1, 0, 2, 3, 7, 4, 6, 5, 8, 11, 12, 9, 10, 13];
const routeCount = recordIds.length + order.length;
function routing() {
  let n = s.pos.route || 0,
    m = n >= recordIds.length,
    i = m ? order[n - recordIds.length] : recordIds[n],
    k = m ? 'micro' : 'sort',
    marked = !!s.marked[k + i],
    target = m ? quick[i] : g[maps[i]],
    id = target[0],
    abbr = id.split(' ')[0],
    ar = areas.find((a) => a[2] === abbr),
    ans = m ? +id.slice(-1) : maps[i],
    chosen = s[k][i],
    opts = m
      ? scope(abbr).map((x) => [+x[0].slice(-1), x[0], x[1]])
      : g.map((x, j) => [j, x[0], x[1]]).filter(([j]) => !classroom || [3, 4, 6].includes(j));
  let explain = m ? target[5] : reasons[i],
    src = m ? target[2] + ' · p. ' + target[3] : 'pp. ' + target[3];
  return (
    heading(
      'LO1 + LO2 / ' + (n + 1) + ' of ' + routeCount,
      m ? 'Route the crew' : 'Connect the evidence',
      m
        ? 'Match each action to a goal in its process area. These 14 decisions are unscored.'
        : 'Choose the strongest match. Each correct record earns 10 points.',
    ) +
    meter(n + (marked ? 1 : 0), routeCount) +
    `<div class="grid routing"><div><article class="card">${m ? `<span class="tag">${ar[0]} / PA ${ar[1]} / ${ar[3]}</span><h2>${target[4]}</h2><small>${ar[4]}</small>` : paper(i + 1)}</article>
 ${!m && i === 3 ? '<p class="note">Focus on how the team responded to the warning.</p>' : !m && i === 7 ? '<p class="note">Which process does Kerem describe?</p>' : ''}</div>
 <div class="choices">${opts.map(([j, id, t]) => opt(k, i, j, t, chosen === j, marked, id)).join('')}</div></div>
 ${marked ? '<div class="result">' + notice(chosen === ans, id + ' · ' + explain, 'TMMi v2.0 · ' + src) + '</div>' : ''}
 <div class="actions">${!marked ? button('Check match', `matchRoute('${k}',${i},${ans},${n})`, 'primary submit', chosen == null) : n === routeCount - 1 ? advance('Map') : button(n === recordIds.length - 1 ? 'Route the crew →' : 'Next match →', `position('route',${n + 1})`, 'primary forward')}
 ${n && marked ? button('← Previous match', `position('route',${n - 1})`, '') : ''}</div>`
  );
}
function matchRoute(k, i, a, n) {
  if (s[k][i] == null || s.marked[k + i]) return;
  s.marked[k + i] = true;
  if (n === routeCount - 1) s.done.sort = true;
  chime(s[k][i] === a);
  render(false);
  $('.result').scrollIntoView({ block: 'nearest' });
}
function commit(k) {
  if (k === 'acts' && s.acts.length === 2) {
    s.done.acts = true;
    celebrate(true);
    render(false);
    $('#sim').scrollIntoView({ block: 'center' });
  }
}
function simulation() {
  return `<section class="card" id="sim"><span class="tag">Next season / gate rehearsal</span><h2>Run a crowd surge</h2><p>Change either safeguard to compare outcomes. This rehearsal leaves your submitted answers intact.</p>
 <div class="simctrl"><button class="${s.acts.includes(0) ? 'picked' : ''}" aria-pressed="${s.acts.includes(0)}" onclick="sw(this)">Assign & verify</button>
 <button class="${s.acts.includes(3) ? 'picked' : ''}" aria-pressed="${s.acts.includes(3)}" onclick="sw(this)">Load test & exit criteria</button>
 ${button('Run rehearsal ▸', 'rehearse()')}</div><div id="run" role="status"><small>Compare a response plan, a performance test or both.</small></div></section>`;
}
function sw(b) {
  b.setAttribute('aria-pressed', b.classList.toggle('picked'));
  $('#run').innerHTML = '<p>Ready to run a new rehearsal.</p>';
}
function rehearse() {
  let [owner, load] = [...app.querySelectorAll('.simctrl button')].map((x) =>
    x.classList.contains('picked'),
  );
  let msg =
    owner && load
      ? 'The rehearsal catches the slowdown. An owner fixes it and reruns the test against the exit threshold. The simulated queue clears.'
      : owner
        ? 'Someone owns the warning, but the team has no peak-load check. A surge can still overwhelm the scanners.'
        : load
          ? 'The test exposes the slowdown. Without an owner, the finding stays open.'
          : 'No stress rehearsal and no owner. The next surge repeats the original failure.';
  $('#run').innerHTML =
    `<div class="queue ${owner && load ? 'cleared' : ''}"><div>${'<i></i>'.repeat(11)}</div><b>${owner && load ? '✓' : '×'}</b></div><p>${msg}</p><small>Illustrative scenario · TMC G3 + NFT G2. No real throughput is inferred.</small>`;
}
