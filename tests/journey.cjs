// Full user journey, including locked venues, a reload and an anonymous export.
const { chromium } = require('playwright'),
  fs = require('node:fs'),
  assert = require('node:assert/strict'),
  { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
const mobile = process.argv.includes('--mobile'),
  best = process.argv.includes('--perfect');
async function run() {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
  const p = await b.newPage({
    viewport: mobile ? { width: 375, height: 812 } : { width: 1360, height: 840 },
  });
  try {
    const errs = [];
    p.on('pageerror', (err) => errs.push(err.message));
    p.setDefaultTimeout(7000);
    await p.goto(process.env.GAME_URL || pathToFileURL(resolve(__dirname, '../index.html')).href);
    const data = await p.evaluate(() => DATA);
    const click = (t) => p.locator(t).first().click(),
      bt = (t) => p.getByRole('button', { name: t, exact: true }).click();
    async function layout(label) {
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        label + ' overflow',
      );
    }
    async function hit(i) {
      await click('#stage' + i);
      await p.waitForSelector('#spot-dj');
      assert.equal(await p.evaluate(() => roomId), i);
      assert.equal(await p.getAttribute('body', 'data-mode'), 'room');
      await layout('venue ' + i);
      assert.match(await p.innerText('#spot-dj'), /^DJ /);
      assert.equal(await p.locator('#spot-lights').count(), 0);
      assert.equal(await p.evaluate(() => Object.keys(stations).join(',')), 'dj,crew,exit');
      await click('#spot-dj');
      await p.waitForSelector('main:not([hidden])');
    }
    let submit = () => click('main .submit'),
      forward = () => click('main .forward'),
      next = () => click('main .next'),
      pick = (i) => click('main [data-opt="' + i + '"]'),
      esc = () => p.keyboard.press('Escape');
    let y = async (sel) =>
      p
        .locator(sel)
        .first()
        .evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await p.evaluate(() => document.fonts.ready);
    await layout('entry');
    await click('#entry');
    await p.waitForTimeout(380);
    await p.keyboard.press('e');
    assert.equal(await p.getAttribute('body', 'data-mode'), 'map');
    if (!mobile) {
      const walk = async (k, stop) => {
        await p.keyboard.down(k);
        await p.waitForFunction(stop);
        await p.keyboard.up(k);
      };
      await walk('w', () => hero.y <= 302);
      await walk('a', () => hero.x <= 441);
      assert.match(await p.innerText('#prompt'), /Enter Pulse/);
      await p.keyboard.press('e');
      await p.waitForSelector('#spot-dj');
      await p.keyboard.press('e');
      assert.equal(await p.getAttribute('body', 'data-mode'), 'room');
      await walk('w', () => hero.y < 660);
      assert.match(await p.innerText('#prompt'), /Start pre-test/);
      await p.keyboard.press('e');
      await p.waitForSelector('main .opt');
      await esc();
      await click('#spot-crew');
      await p.waitForSelector('dialog[open]');
      await esc();
      await p.waitForSelector('#spot-dj');
      await click('#spot-exit');
      await p.waitForSelector('#stage1');
    }
    assert.equal(await p.locator('.door').count(), 9);
    await layout('square');
    await click('.nova');
    await p.waitForSelector('dialog[open]');
    await layout('nova');
    {
      await bt('Quick demo · 60 sec');
      await click('dialog .rating button:nth-child(2)');
      assert(await p.locator('dialog .warn').count());
      await layout('demo');
      await esc();
      await click('#stage8');
      await p.waitForSelector('dialog[open]');
      await esc();
      await click('#sound');
      await click('#sound');
      await p.keyboard.down('ArrowRight');
      await p.waitForTimeout(200);
      await p.keyboard.up('ArrowRight');
    }
    await hit(1);
    let a = data.q.map((z) => z[2]),
      choices = best ? a : [0, 1, 0, 1, 0, 3, 0, 2];
    for (let i = 0; i < 8; i++) {
      await pick(choices[i]);
      if (!i) await layout('pre');
      await submit();
    }
    assert((await p.locator('.result').innerText()).includes(best ? '8 / 8' : '5 / 8'));
    await next();
    await hit(2);
    await layout('intro');
    await p.evaluate(() => window.scrollTo(0, 550));
    await layout('scope');
    await y('.next');
    await layout('rules');
    await next();
    await layout('room');
    for (let i = 0; i < 8; i++) {
      await p.locator('.doc').nth(i).click();
      if (i === 3) await layout('mail');
      await esc();
    }
    await next();
    await layout('plaza');
    await hit(3);
    let map = [0, 1, 2, best ? 4 : 3, 5, 6, 3, 2],
      order = [1, 0, 2, 3, 7, 4, 6, 5, 8, 11, 12, 9, 10, 13];
    for (let i = 0; i < 22; i++) {
      let j = i < 8 ? map[i] : data.quick[order[i - 8]][0].slice(-1);
      await pick(j);
      if (i === 3) await layout('sort');
      await submit();
      if (i === 3) {
        await y('.result');
        await layout('sortfb');
      }
      if (i === 17) await layout('micro');
      if (i < 21) await forward();
    }
    await next();
    await hit(4);
    await pick(1);
    await submit();
    await y('.result');
    await layout('claim');
    await next();
    await hit(5);
    let keys = data.g.map((z) => z[5]);
    if (!best) keys[4] = 'P';
    for (let i = 0; i < 7; i++) {
      if (i === 3) {
        await layout('request');
        await bt('Request follow-up');
        await y('main > .note');
        await layout('extra');
      }
      if (i === 4) await layout('r4');
      let j = 'NPLF'.indexOf(keys[i]);
      await click('.rating button:nth-child(' + (j + 1) + ')');
      if ([0, 3, 4].includes(i)) {
        assert(await p.locator('main .submit').isDisabled());
        await p.locator('main textarea').fill(
          {
            0: 'E1 states principles but P1.2 lacks clear quality expectations.',
            3: 'E7 and the follow-up cover five practices. P1.2 reviews are regularly late.',
            4: best
              ? 'E4 shows the warning but no ownership or closure.'
              : 'E4 reports the issue and proposes a load test, so I gave partial credit.',
          }[i],
        );
      }
      if (i === 4) {
        await y('.submit');
        await layout('decision');
      }
      if (i === 3) {
        await p.reload();
        await click('#entry');
        await hit(5);
        assert((await p.locator('main textarea').inputValue()).includes('E7'));
      }
      await submit();
      await y('#comparison');
      if (i === 3) await layout('progress');
      if (i === 4) await layout('feedback');
      if (i !== 6) await bt('Next goal →');
      else await next();
    }
    await hit(6);
    for (let i = 0; i < 3; i++) {
      await pick(data.roll[i][2]);
      await submit();
      if (i < 2) await forward();
    }
    await y('.result');
    await layout('roll');
    await next();
    await hit(7);
    await p.locator('main input').nth(0).check();
    await p.locator('main input').nth(3).check();
    assert(await p.locator('main input').nth(2).isDisabled());
    await y('.submit');
    await layout('act');
    await submit();
    await bt('Assign & verify');
    await bt('Run rehearsal ▸');
    await y('#sim');
    await layout('risk');
    await bt('Assign & verify');
    await bt('Run rehearsal ▸');
    assert(await p.locator('.cleared').count());
    await layout('gate');
    await next();
    await hit(8);
    for (let i = 0; i < 8; i++) {
      await pick(a[i]);
      await submit();
      if (i === 2) await layout('post');
      if (i < 7) await forward();
    }
    await next();
    await layout('end');
    assert.equal(await p.locator('#score').innerText(), (best ? '290' : '270') + ' / 290 pts');
    assert((await p.locator('#results').inputValue()).includes('TMC G1 L / L'));
    await y('#results');
    await layout('out');

    await p.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (v) => (window.copiedText = v) },
        configurable: true,
      }),
    );
    await bt('Copy summary');
    assert.equal(await p.evaluate(() => window.copiedText), await p.locator('#results').inputValue());
    let [dl] = await Promise.all([p.waitForEvent('download'), bt('Save text file')]);
    assert.equal(fs.readFileSync(await dl.path(), 'utf8'), await p.locator('#results').inputValue());
    await click('#back');
    assert.equal(await p.locator('#stamps').innerText(), '8 / 8 stages');
    assert.deepEqual(errs, []);
    console.log('Passed all eight venues', mobile ? 'mobile' : 'desktop', best ? 290 : 270);
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
