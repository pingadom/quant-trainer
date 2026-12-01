// End-to-end tests: the real app in a real browser, on desktop and on a touch phone.
// Every test also fails on any console error, uncaught exception or CSP violation.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { layoutAudit } = require('../layout-audit');

const ROUTES = ['', 'coach', 'coach/diagnostic', 'coach/session', 'drill/dice/1', 'practice', 'topic/bayes', 'review', 'mistakes',
  'bank', 'bank/js', 'iq/js-reroll', 'iq/ts-rent', 'mock/sig', 'cases', 'case/ltcm', 'mental', 'tricks', 'tricks/near-100', 'market', 'estimate', 'lab', 'roadmap', 'more',
  'figgie', 'quote', 'kelly', 'daily', 'oa', 'oa/seq', 'oa/seq/practice/all', 'oa/seq/test/seq24', 'oa/game/switch', 'oa/game/target', 'oa/game/pump', 'oa/battery/0', 'progress', 'talk', 'talk/sig-three-dice', 'appearance', 'tour', 'tour/5', 'mental/rep/frac', 'bank/wincent', 'plan', 'topic/markov', 'flashcards', 'mental/challenge/abc12345/30', 'search', 'search/kelly', 'search/wincent%20dice', 'bank/all/unsure', 'bank/js/todo', 'iq/cl-monty-hall', 'handbook', 'handbook/arith', 'handbook/counting', 'handbook/prob-basics', 'handbook/conditional', 'handbook/expectation', 'handbook/variance', 'handbook/distributions', 'handbook/symmetry', 'handbook/recursion', 'handbook/markov', 'handbook/walks', 'handbook/stopping', 'handbook/continuous', 'handbook/toolkit', 'handbook/linalg', 'handbook/brownian', 'handbook/stochastic', 'handbook/exam/stochastic', 'handbook/clt', 'handbook/estimation', 'handbook/testing', 'handbook/regression', 'handbook/matrix', 'handbook/timeseries', 'handbook/betting', 'handbook/market-making', 'handbook/options', 'handbook/fermi', 'handbook/games', 'handbook/factors', 'handbook/backtest', 'handbook/craft', 'handbook/review', 'handbook/sheet', 'handbook/exam/foundations', 'today', 'today/2026-01-05', 'handbook/exam/all', 'devbook', 'devbook/dsa-complexity', 'devbook/dsa-window', 'devbook/dsa-dp', 'devbook/dsa-streaming', 'devbook/dsa-numpy', 'devbook/dsa-pandas', 'devbook/dsa-polars', 'devbook/dsa-marketdata', 'devbook/exam/dsa-data', 'devbook/exam/all', 'devbook/sheet', 'screen', 'screen/citadel', 'screen/part/mm', 'stories', 'stories/why-firm', 'weak', 'weak/session', 'weak/session/mm', 'code', 'code/screening', 'code/screening/order-retry', 'code/screening/mock', 'code/screening/spot', 'code/screening/spot/mix', 'code/screening/spot/time', 'code/screening/spot/trace', 'code/screening/fundamentals', 'code/screening/fundamentals/drill', 'code/screening/sheet', 'swe', 'swe/interviews', 'code/round2', 'code/round2/guide', 'code/round2/guide/markets', 'code/round2/guide/techniques', 'code/round2/live/positions', 'code/design/sd-frankfurt', 'code/design/sd-remote-desk', 'code/lc-pos-2', 'code/screening/fundamentals/sheet', 'code/screening/fundamentals/architecture', 'code/screening/fundamentals/python', 'code/data', 'code/data/np-drawdown', 'code/data/pl-bars', 'code/data/md-clean', 'code/design', 'code/design/d-order-book', 'flashcards/python', 'code/opt-worst-trade', 'code/opt-debug-position', 'code/quiz', 'code/quiz/all', 'mental/flow', 'mental/60in6', 'mental/flow/rhythm', 'mental/flow/method/sub-borrow', 'sse', 'sse/all', 'sse/all/equity-quant', 'sse/all/any/pca', 'sse/drill/statistics-regression', 'sse/q/q-py-001', 'sse/mock', 'sse/sim', 'sse/sim/two-dice/2', 'sse/sim/three-cards/4', 'sse/q/q-py-002'];

let problems;
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`exception: ${e.message}`));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP blocked ${e.blockedURI} (${e.violatedDirective})`)));
});
test.afterEach(() => expect(problems, 'console errors / exceptions / CSP violations').toEqual([]));

// "Show answer" first asks for a guess (Socratic mode); a second press shows it.
const showAnswer = async (page) => {
  await page.getByRole('button', { name: 'Show answer', exact: true }).click();
  // Plain modes (daily challenge, diagnostic, mocks) show it straight away.
  const again = page.getByRole('button', { name: 'Show answer anyway' });
  if (await again.isVisible()) await again.click();
};
const skip = async (page) => {
  await showAnswer(page);
  await page.getByRole('button', { name: 'Next question →' }).click();
};

test('first visit offers a few clear ways to start', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Get ready for quant trading interviews' })).toBeVisible();
  for (const name of [/Try a question/, /Plan for an interview/, /Learn from the beginning/, /Find your gaps/]) await expect(page.getByRole('link', { name })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Explore with sample data' })).toBeVisible();
});

test('every screen renders a heading', async ({ page }) => {
  for (const r of ROUTES) {
    await page.goto(`./#/${r}`);
    await expect(page.locator('main h1').first(), `#/${r}`).toBeVisible();
  }
});

test('the result of an answer is always on screen', async ({ page, isMobile }) => {
  await page.goto('./#/topic/dice');
  if (isMobile) await expect(page.locator('.keypad')).toBeVisible();
  await showAnswer(page);
  await expect(page.locator('.fb')).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Next question →' })).toBeInViewport();
  if (isMobile) await expect(page.locator('.keypad')).toBeHidden(); // nothing to type; keeps the result visible
  await page.getByRole('button', { name: 'Next question →' }).click();
  await expect(page.getByLabel('Your answer')).toBeEmpty();
  await expect(page.getByLabel('Your answer')).toBeEnabled();
});

test('typing an answer on the on-screen keypad', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'keypad appears on touch screens');
  await page.goto('./#/topic/dice');
  for (const k of ['0', 'Decimal point', '5']) await page.locator('.keypad').getByRole('button', { name: k, exact: true }).click();
  await expect(page.getByLabel('Your answer')).toHaveValue('0.5');
  await page.locator('.keypad').getByRole('button', { name: 'Enter' }).click();
  // Right, it's marked; wrong, a question comes back first. Either way it's on screen.
  await expect(page.locator('.fb, #p-socr .socratic').first()).toBeInViewport();
});

test('an empty answer gets a nudge, not an error', async ({ page, isMobile }) => {
  await page.goto('./#/topic/dice');
  if (isMobile) await page.locator('.keypad').getByRole('button', { name: 'Enter' }).click();
  else await page.getByLabel('Your answer').press('Enter');
  await expect(page.locator('#p-hint')).toHaveText(/Type an answer first/);
  await expect(page.locator('.fb')).toHaveCount(0);
});

test('diagnostic builds a coaching plan', async ({ page }) => {
  await page.goto('./#/coach/diagnostic');
  const [topics, skills] = await page.evaluate(() => [QT.topics.length, QT.coach.allIds().length]);
  for (let i = 0; i < topics; i++) await skip(page); // one question per topic
  await expect(page.getByText(/Diagnostic complete/)).toBeVisible();
  await page.getByRole('link', { name: 'See your plan' }).click();
  await expect(page.locator('.recs .rec').first()).toBeVisible();
  await expect(page.locator('.skill-chips .sk')).toHaveCount(skills);
});

test('Socratic: a wrong answer gets a question back and a second try; your note comes back with the review', async ({ page }) => {
  await page.goto('./#/');
  // A saved mistake with a known answer, due now.
  await page.evaluate(() => {
    const q = 'What is the probability that a fair coin shows heads twice in two tosses?';
    QT.store.get().mistakes.push({ key: q, tag: 'Dice', p: { q, a: 0.25, sol: 'One in four.' }, box: 0, due: 0, added: Date.now() });
    QT.store.save();
  });
  const answer = async (v) => {
    await page.evaluate((x) => { const i = document.querySelector('#p-in'); i.readOnly = false; i.value = x; }, v);
    await page.locator('#p-form').evaluate((f) => f.requestSubmit());
  };
  await page.goto('./#/mistakes/due');
  await page.addStyleTag({ content: '.keypad { display: none !important }' }); // type directly, also on the phone project
  // A probability above 1 is asked about, not marked: the answer stays hidden.
  await answer('3');
  await expect(page.locator('#p-socr .socratic')).toContainText('Can a probability be below 0 or above 1?');
  await expect(page.locator('.fb')).toHaveCount(0);
  // Right on the second try: shown as such, but only a right first attempt counts.
  await answer('1/4');
  await expect(page.locator('.fb.second')).toContainText('Right on the second try');
  await expect(page.locator('#s-count')).toHaveText('0/1 correct');
  await expect(page.locator('.coach-tip')).toHaveCount(0);
  // Put the lesson in your own words; it's on the card when the question comes back.
  await page.locator('#p-note').fill('Multiply the chances of independent tosses');
  await page.locator('#p-note').press('Enter');
  await expect(page.locator('#p-note-ok')).toHaveText('Saved to the card');
  await page.evaluate(() => { QT.mistakes.all().forEach((m) => { m.due = 0; }); QT.store.save(); });
  await page.goto('./#/');
  await page.goto('./#/mistakes/due');
  await expect(page.locator('#p-socr')).toContainText('Your note from last time: Multiply the chances of independent tosses');
  // "Show answer" asks for a guess first.
  await page.getByRole('button', { name: 'Show answer', exact: true }).click();
  await expect(page.locator('#p-socr')).toContainText("Before you look: what's your best guess?");
  await page.getByRole('button', { name: 'Show answer anyway' }).click();
  await expect(page.locator('.fb.bad')).toBeVisible();
  // Turned off in Settings, a wrong answer is marked straight away.
  await page.goto('./#/more');
  await page.getByLabel('Answer my mistakes with a question first').uncheck();
  await page.goto('./#/topic/dice');
  await page.addStyleTag({ content: '.keypad { display: none !important }' });
  await answer('123');
  await expect(page.locator('.fb.bad')).toBeVisible();
  await expect(page.locator('#p-socr .socratic')).toHaveCount(0);
});

test('wrong answers come back for review', async ({ page }) => {
  await page.goto('./#/topic/bayes');
  await showAnswer(page);
  await expect(page.getByText('saved to review later')).toBeVisible();
  await page.evaluate(() => { QT.mistakes.all().forEach((m) => { m.due = 0; }); QT.store.save(); });
  await page.goto('./#/mistakes');
  await page.getByRole('link', { name: 'Review 1 due' }).click();
  await expect(page.locator('#p-tag')).toContainText('review');
});

test('an imported progress file cannot run script', async ({ page }) => {
  const evil = { mistakes: [{ key: 'k', tag: '<img src=x onerror="window.__pwned=1">t', p: { q: 'Q<img src=x onerror="window.__pwned=1"><sup>2</sup>', a: 1, sol: 's' }, box: 0, due: 0 }] };
  await page.goto('./#/more');
  await page.locator('#imp').setInputFiles({ name: 'progress.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(evil)) });
  await page.goto('./#/mistakes');
  await page.goto('./#/mistakes/all');
  await expect(page.locator('#p-q')).toContainText('Q');
  await expect(page.locator('#p-q sup')).toHaveText('2'); // harmless markup survives
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
});

test('demo profile is labelled and easy to leave', async ({ page }) => {
  await page.goto('./?demo#/coach');
  await expect(page.locator('.demo-banner')).toContainText('Sample data');
  await page.getByRole('button', { name: 'Start my own →' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Get ready for quant trading interviews' })).toBeVisible();
  await page.reload();
  await expect(page.locator('.demo-banner')).toHaveCount(0);
});

test('works offline after the first visit', async ({ page, context, browserName, isMobile }) => {
  test.skip(isMobile, 'one browser is enough for the service worker');
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('main h1')).toBeVisible();
  await page.goto('./#/topic/dice');
  await expect(page.getByLabel('Your answer')).toBeVisible();
  await context.setOffline(false);
});

test('broken or unknown links never leave a broken screen', async ({ page }) => {
  for (const [hash, heading] of [['#/topic/%E0%A4%A', 'Practice'], ['#/toString', 'Get ready'], ['#/constructor', 'Get ready'], ['#/mock/nope', 'Mock interview'], ['#/bank/nope', 'Interview questions'], ['#/tricks/nope', 'Speed tricks'], ['#/drill/zz/99', 'Coach']]) {
    await page.goto(`./${hash}`);
    await expect(page.locator('main h1').first(), hash).toContainText(heading);
  }
  await page.goto('./#/bank/nope');
  // Unknown firm → every question, not none (the list shows them 60 at a time).
  const n = await page.evaluate(() => QT.bank.length);
  await expect(page.locator('.qitem')).toHaveCount(Math.min(60, n));
  if (n > 60) await expect(page.locator('#bank-more')).toContainText(`of ${n} shown`);
});

test('80-in-8 offers multiple choice or typed answers', async ({ page, isMobile }) => {
  await page.goto('./#/mental');
  await page.getByRole('radio', { name: 'Type answers' }).click();
  await expect(page).toHaveURL(/#\/mental$/); // the toggle must not navigate
  await page.locator('[data-mode="full"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('typed');
  await expect(page.getByRole('button', { name: 'Pass (−1)' })).toBeVisible();
  await page.getByRole('button', { name: 'Pass (−1)' }).click();
  await expect(page.locator('#mm-score')).toContainText('net -1');
  await page.goto('./#/');
  await page.goto('./#/mental');
  await expect(page.getByRole('radio', { name: 'Type answers' })).toHaveAttribute('aria-checked', 'true'); // remembered
  await page.getByRole('radio', { name: 'Multiple choice' }).click();
  await page.locator('[data-mode="full"]').click();
  await expect(page.locator('#mm-mc button')).toHaveCount(4);
  if (!isMobile) {
    await page.keyboard.press('Control+1'); // a browser shortcut must not answer
    await expect(page.locator('#mm-score')).toContainText('Q1/80');
    await page.keyboard.press('1');
    await expect(page.locator('#mm-score')).toContainText('Q2/80');
  }
});

test('slow and missed 80-in-8 questions come back with the fast method', async ({ page }) => {
  await page.clock.install();
  await page.goto('./#/mental');
  await page.getByRole('radio', { name: 'Multiple choice' }).click();
  await page.locator('[data-mode="full"]').click();
  await page.clock.runFor(7_000); // dawdle on the first question: over the 6 s threshold
  await page.locator('#mm-mc button[data-ok="1"]').click();
  await page.evaluate(() => {
    for (let i = 0; i < 79; i++) {
      const b = document.querySelectorAll('#mm-mc button');
      if (!b.length) break;
      (i % 4 ? [...b].find((x) => x.dataset.ok === '1') : [...b].find((x) => x.dataset.ok !== '1')).click();
    }
  });
  await expect(page.getByRole('heading', { level: 2, name: 'Review' })).toBeVisible();
  await expect(page.locator('.review-item .flag.slow')).toHaveCount(1);
  expect(await page.locator('.review-item .flag.bad').count()).toBeGreaterThan(5);
  await expect(page.locator('.review-item').first()).toContainText('Faster:');
  await expect(page.locator('.pace')).toContainText('at most 80 questions');
  expect(await page.locator('.pl-dot').count()).toBeGreaterThan(1);
  await page.getByRole('button', { name: /Practise these types/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Speed drill');
  await page.getByRole('link', { name: '← Mental maths' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Your speed by question type' })).toBeVisible(); // remembered across runs
});

test('60 in 6: one question at a time, unreached questions score nothing', async ({ page, isMobile }) => {
  await page.clock.install();
  await page.goto('./#/mental/60in6');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('#ft-n')).toHaveText('Question 1/60');
  await expect(page.locator('#ft-mc button')).toHaveCount(4);
  await page.locator('#ft-mc button[data-ok="1"]').click();
  await page.locator('#ft-mc button[data-ok="0"]').first().click();
  await expect(page.locator('#ft-n')).toHaveText('Question 3/60');
  await expect(page.locator('#ft-score')).toHaveText('Score 0');
  if (!isMobile) {
    await page.keyboard.press('Control+2'); // a browser shortcut must not answer
    await expect(page.locator('#ft-n')).toHaveText('Question 3/60');
    await page.keyboard.press('2');
    await expect(page.locator('#ft-n')).toHaveText('Question 4/60');
  }
  await page.clock.runFor(361_000);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/60 in 6: done/);
  await expect(page.locator('.tile').nth(1)).toContainText(isMobile ? '1 / 1 / 58' : /1 \/ 2 \/ 57|2 \/ 1 \/ 57/);
  await expect(page.getByText(/Every question \(\d+\)/)).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Pacing' })).toBeVisible();
  await expect(page.locator('.pl-dot')).toHaveCount(isMobile ? 2 : 3); // a point per answer
  await page.goto('./#/mental');
  await expect(page.getByRole('link', { name: 'Open' })).toBeVisible();
});

test('a due speed rep runs, and a failed one comes back tomorrow', async ({ page }) => {
  await page.goto('./#/');
  await page.evaluate(() => { QT.store.get().speedReview = { frac: { box: 1, due: Date.now() - 1 } }; QT.store.save(); });
  await page.goto('./#/mental');
  await expect(page.getByRole('heading', { level: 2, name: 'Speed reps' })).toBeVisible();
  await page.getByRole('link', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Speed rep: Fractions to decimals');
  for (let i = 0; i < 8; i++) await page.getByRole('button', { name: 'Pass', exact: true }).click();
  await expect(page.getByText("It's back tomorrow")).toBeVisible();
  expect(await page.evaluate(() => QT.store.get().speedReview.frac.box)).toBe(0);
});

test('interview plan: pick a firm and date, tick a task, see the countdown', async ({ page }) => {
  await page.goto('./#/plan');
  await page.getByLabel('Firm').selectOption('wincent');
  const inThree = await page.evaluate(() => QT.dayKey(new Date(Date.now() + 3 * 864e5)));
  await page.getByLabel('Interview date').fill(inThree);
  await page.getByRole('button', { name: 'Make my plan' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wincent interview');
  await expect(page.getByText('in 3 days')).toBeVisible();
  const box = page.getByRole('checkbox', { name: /Mark done: Mock interview|Mark done: Light review|Mark done: Practise/ }).first();
  await box.click();
  await expect(page.getByRole('heading', { level: 2, name: /Today/ })).toContainText('1/');
  await page.goto('./#/');
  await expect(page.getByRole('link', { name: /Wincent interview in 3 days/ })).toBeVisible();
});

test('the tour walks through every section', async ({ page }) => {
  await page.goto('./#/');
  await page.getByRole('link', { name: 'Take the 1-minute tour' }).click();
  for (let i = 1; i < 7; i++) {
    await expect(page.locator('.eyebrow')).toContainText(`${i} of 7`);
    await page.getByRole('link', { name: 'Next' }).click();
  }
  await expect(page.getByRole('link', { name: 'Start the diagnostic' })).toBeVisible();
});

test('Zetamac input: typing reaches the box after it loses focus, and a tap between keypad keys counts', async ({ page }) => {
  await page.goto('./#/mental');
  await page.locator('[data-mode="zetamac"]').click();
  // Desktop and phone: blur the box, then type the answer; it still goes through.
  const q = await page.locator('#mm-q').textContent();
  const a = await page.evaluate((text) => { const [x, op, y] = text.split(' '); return { '+': (p, r) => p + r, '−': (p, r) => p - r, '×': (p, r) => p * r, '÷': (p, r) => p / r }[op](+x, +y); }, q);
  await page.evaluate(() => { document.activeElement.blur(); });
  if (await page.locator('.keypad').count()) {
    for (const ch of String(a)) await page.locator(`.keypad [data-k="${ch}"]`).dispatchEvent('pointerdown');
  } else {
    await page.keyboard.type(String(a));
  }
  await expect(page.locator('#mm-score')).toHaveText('Score: 1');
  expect(await page.evaluate(() => window.QT.quiet)).toBe(1); // background saves wait during the game
  // A tap that lands in the gap between two keypad keys goes to the nearer key.
  await page.evaluate(() => { localStorage.setItem('qt-keypad', 'on'); });
  await page.goto('./#/today');
  expect(await page.evaluate(() => window.QT.quiet)).toBe(0);
  await page.goto('./#/mental');
  await page.reload();
  await page.locator('[data-mode="zetamac"]').click();
  const got = await page.evaluate(() => {
    const pad = document.querySelector('.keypad');
    const r4 = pad.querySelector('[data-k="4"]').getBoundingClientRect(), r5 = pad.querySelector('[data-k="5"]').getBoundingClientRect();
    const x = r4.right + 2, y = (r4.top + r4.bottom) / 2; // just inside the gap, nearer 4
    document.elementFromPoint(x, y).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
    return [document.querySelector('#mm-in').value, Math.round(r5.left - r4.right)];
  });
  expect(got[0]).toBe('4');
  expect(got[1]).toBeGreaterThan(0);
});

test('Zetamac: answers go through without Enter; slow and unfinished questions come back for review', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('qt-keypad', 'off')); // type directly, also on the phone project
  await page.clock.install();
  await page.goto('./#/mental');
  await expect(page.getByText('Zetamac default settings')).toBeVisible();
  await page.locator('[data-mode="zetamac"]').click();
  const solve = (q) => { const [a, op, b] = q.split(' '); const x = +a, y = +b; return String(op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y); };
  await page.clock.runFor(8_000); // dawdle on the first question: slower than the 6 s threshold
  for (let i = 0; i < 4; i++) await page.locator('#mm-in').fill(solve(await page.locator('#mm-q').textContent()));
  await expect(page.locator('#mm-score')).toHaveText('Score: 4');
  await page.locator('#mm-in').fill('1'); // a wrong answer just sits there
  await expect(page.locator('#mm-score')).toHaveText('Score: 4');
  await page.clock.runFor(120_000);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zetamac: done');
  await expect(page.locator('.review-item .flag.slow')).toHaveCount(1);
  await expect(page.locator('.review-item .flag.bad')).toHaveText('time ran out');
  await expect(page.locator('.review-item').first()).toContainText('Faster:');
  // Pacing: a point per answer (all four came at about 0:08), then the run stalled.
  await expect(page.locator('.pl-dot')).toHaveCount(4);
  await page.locator('.pl-plot').click({ position: { x: 10, y: 60 } });
  await expect(page.locator('.pace-read')).toContainText(/0:08, answer \d: .* on pace for \d+\./);
  await page.locator('.pl-plot').press('End');
  await expect(page.locator('.pace-read')).toContainText('answer 4:');
  await expect(page.locator('.pace')).toContainText('still on it when time ran out');
});

test('formula cards: flip, grade, and the schedule moves on', async ({ page }) => {
  await page.goto('./#/flashcards');
  await page.getByRole('button', { name: /^Start/ }).click();
  await page.keyboard.press(' ');
  await expect(page.locator('#fc-back')).toBeVisible();
  await page.getByRole('button', { name: 'Got it' }).click();
  await page.getByRole('button', { name: 'Show answer' }).click();
  await page.getByRole('button', { name: 'Not yet' }).click();
  const deck = await page.evaluate(() => Object.values(QT.store.get().flash).map((c) => c.box).sort().join());
  expect(deck).toBe('0,0'); // first-time right goes to box 0 (1 day); a miss also restarts at box 0
});

test('Zetamac challenge link: same questions as the sender, with the score to beat', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('qt-keypad', 'off'));
  await page.goto('./#/mental/challenge/abc12345/30');
  await expect(page.getByText('score to beat')).toBeVisible();
  const expected = await page.evaluate(() => QT.mental.seededList('abc12345', QT.mental.ZM_DEFAULT).slice(0, 3).map((q) => [q.q, q.a]));
  await page.getByRole('button', { name: 'Start the challenge' }).click();
  for (const [q, a] of expected) {
    await expect(page.locator('#mm-q')).toHaveText(q);
    await page.locator('#mm-in').fill(String(a));
  }
  await expect(page.locator('#mm-score')).toHaveText('Score: 3');
});

test('speed-trick lesson and drill', async ({ page }) => {
  await page.goto('./#/tricks');
  await expect(page.locator('.topic-card')).toHaveCount(await page.evaluate(() => QT.tricks.length));
  await page.getByRole('link', { name: /Multiplying numbers near 100/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Multiplying numbers near 100');
  for (let i = 0; i < 10; i++) await skip(page);
  await expect(page.getByText('0/10')).toBeVisible();
  await page.goto('./#/mistakes');
  await expect(page.getByText('Your deck is empty')).toBeVisible(); // drills don't fill the mistakes deck
});

test('two open tabs share progress instead of overwriting it', async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  await a.goto('./#/');
  await b.goto('./#/');
  await a.evaluate(() => QT.store.recordAttempt('dice', true));
  await expect(b.locator('main h1')).not.toHaveText('Get ready for quant trading interviews'); // b refreshed
  await b.evaluate(() => QT.store.recordAttempt('cards', false));
  await expect.poll(() => a.evaluate(() => [QT.store.get().topics.dice?.attempts, QT.store.get().topics.cards?.attempts].join(','))).toBe('1,1');
});

test('Figgie: trade with the bots, then settle when time runs out', async ({ page }) => {
  await page.clock.install();
  await page.goto('./#/figgie');
  await page.getByRole('button', { name: 'Quick game (2 minutes)' }).click();
  await expect(page.locator('.fg-row')).toHaveCount(4);
  // Post a bid, then let the bots act for a while.
  await page.getByRole('textbox', { name: 'Price for spades' }).fill('2');
  await page.locator('[data-post="bid"][data-s="0"]').click();
  await expect(page.locator('[data-sell="0"]')).toContainText(/Your bid|Sell|no bid/);
  await page.clock.runFor(20_000);
  const trades = await page.locator('#fg-tape li:not(.small)').count();
  expect(trades).toBeGreaterThan(0);
  await page.clock.runFor(110_000);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Figgie:');
  await expect(page.locator('.tile').filter({ hasText: 'goal suit' })).toBeVisible();
  const games = await page.evaluate(() => QT.store.get().figgie.games);
  expect(games).toBe(1);
});

test('make me a market: wide quotes are refused, fills move the conversation on', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('qt-keypad', 'off')); // type directly, also on the phone project
  await page.goto('./#/quote');
  await page.getByRole('button', { name: /Start a round/ }).click();
  await page.getByLabel('Bid').fill('10');
  await page.getByLabel('Ask').fill('50');
  await page.getByRole('button', { name: 'Quote' }).click();
  await expect(page.locator('#qerr')).toContainText('Too wide');
  for (let k = 0; k < 3; k++) {
    await page.getByLabel('Bid').fill('100');
    await page.getByLabel('Ask').fill('150');
    await page.getByRole('button', { name: 'Quote' }).click();
  }
  await expect(page.locator('.fb')).toContainText('Answer');
  await expect(page.locator('table tr')).toHaveCount(4); // header + three trades
});

test('bet sizing: staking nothing is explained', async ({ page }) => {
  await page.goto('./#/kelly');
  await page.getByRole('button', { name: /Start 20 bets/ }).click();
  for (let i = 0; i < 20; i++) {
    await page.getByRole('button', { name: 'Place bet' }).click();
    await page.locator('#next').click();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Results');
  await expect(page.getByText('You staked nothing on every bet')).toBeVisible();
  await expect(page.locator('.chart svg')).toBeVisible();
});

test('daily challenge: same questions after a reload, one attempt, shareable', async ({ page }) => {
  await page.goto('./#/daily');
  const topics = await page.locator('main').getByText("Today's topics").textContent();
  await page.reload();
  await expect(page.locator('main').getByText("Today's topics")).toHaveText(topics);
  await page.getByRole('button', { name: 'Start' }).click();
  for (let i = 0; i < 5; i++) await skip(page);
  await expect(page.locator('#dc-text')).toContainText('Theo daily #');
  await expect(page.locator('#dc-text')).toContainText('🟥🟥🟥🟥🟥 0/5');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Share result' })).toBeVisible(); // no second attempt
});

test('online tests: sequences, digit span and running total', async ({ page }) => {
  await page.clock.install();
  await page.goto('./#/oa');
  await page.getByRole('link', { name: /Quick test/ }).click();
  for (let i = 0; i < 15; i++) await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sequences: 15 in 7½ minutes: done');
  await expect(page.locator('.pl-plot')).toBeVisible(); // pacing chart
  await page.getByRole('link', { name: 'Back' }).click();
  await expect(page).toHaveURL(/#\/oa\/seq$/);
  // Practice explains each answer and counts it in the pattern table.
  await page.getByRole('link', { name: 'Level 1', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Next term' })).toBeVisible();
  if (await page.locator('.keypad').count()) { // phones type on the on-screen keypad
    for (const k of '-99999') await page.locator(`.keypad [data-k="${k}"]`).click();
    await page.locator('.keypad [data-k="enter"]').click();
  } else {
    await page.getByRole('textbox', { name: 'Next term' }).fill('-99999');
    await page.getByRole('textbox', { name: 'Next term' }).press('Enter');
  }
  await expect(page.locator('.fb.bad')).toContainText('The next term is');
  await expect(page.getByRole('button', { name: 'Show the answer' })).toBeHidden();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.locator('.fb')).toHaveCount(0);
  await page.goto('./#/oa/span');
  for (let miss = 0; miss < 2; miss++) {
    await page.clock.runFor(15_000); // digits flash, then the answer box appears
    await page.getByRole('textbox', { name: 'The digits in order' }).fill('0');
    await page.getByRole('textbox', { name: 'The digits in order' }).press('Enter');
  }
  await page.clock.runFor(2_000);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Digit span: done');
  // Leaving mid-test must stop its timers drawing over the next screen.
  await page.goto('./#/oa/total');
  await page.goto('./#/progress');
  await page.clock.runFor(20_000);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Progress');
});

// The games run to their results under a fake clock (90 s of animation frames takes a while).
const gameHelpers = (page) => ({
  done: (name) => expect(page.getByRole('heading', { level: 1 })).toHaveText(`${name}: done`),
  start: async (id) => {
    await page.goto(`./#/oa/game/${id}`);
    await page.getByRole('button', { name: 'Start' }).click();
  },
});

test('cognitive games: switch, match, grid and target run to their results', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install();
  const { done, start } = gameHelpers(page);
  await start('switch');
  for (let i = 0; i < 6; i++) { await page.keyboard.press('f'); await page.clock.runFor(600); }
  await page.clock.runFor(91_000);
  await done('Rule switch');
  await expect(page.getByText('switch cost', { exact: false })).toBeVisible();

  await start('match');
  for (let i = 0; i < 6; i++) await page.keyboard.press('j');
  await page.clock.runFor(61_000);
  await done('Match or not');

  await start('grid');
  for (let miss = 0; miss < 2; miss++) {
    await page.clock.runFor(4_000); // the squares light up, then become clickable
    // click a square that isn't first in the sequence: read it from the lit order isn't possible, so
    // click every square until one is marked wrong
    for (let i = 0; i < 16; i++) {
      const cell = page.locator(`.gm-cell[data-i="${i}"]`);
      await cell.click();
      if (await page.locator('.gm-cell.bad').count()) break;
    }
    await page.clock.runFor(2_000);
  }
  await done('Grid memory');

  await start('target');
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByText(/^One way: /)).toBeVisible();
  await page.getByRole('textbox', { name: 'Your expression' }).fill('1+1+1+1+1');
  await page.getByRole('textbox', { name: 'Your expression' }).press('Enter');
  await expect(page.getByText(/Use exactly these numbers/)).toBeVisible();
  await page.clock.runFor(181_000);
  await done('Make the target');
});

test('cognitive games: dial, queue, pump and the full run', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install();
  const { done, start } = gameHelpers(page);
  await start('dial');
  await page.clock.runFor(1_000);
  await page.keyboard.press(' ');
  await expect(page.getByText(/points\.$/)).toBeVisible();
  for (let i = 0; i < 30; i++) await page.clock.runFor(5_000); // the rest time out
  await done('Stop the dial');

  await start('queue');
  await page.clock.runFor(3_000);
  await page.keyboard.press('1');
  await page.clock.runFor(91_000);
  await done('Order queue');

  await start('pump');
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press(' ');
    await page.keyboard.press('b');
    await page.clock.runFor(1_000);
  }
  await done('Pump or bank');
  await expect(page.getByText('k = N/2')).toBeVisible();

  // All seven in a row: skip through to the summary.
  await page.goto('./#/oa/battery/0');
  for (let i = 0; i < 7; i++) await page.getByRole('link', { name: 'Skip this game' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All games: done');
  await page.goto('./#/oa');
  await expect(page.locator('.card', { hasText: 'Pump or bank' }).getByText(/Best: \d+/)).toBeVisible();
});

test('think aloud: talk, review, score yourself', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('qt-talk-prefs', JSON.stringify({ rec: false, live: false })));
  await page.goto('./#/iq/sig-three-dice');
  await page.getByRole('link', { name: 'Practise it out loud' }).first().click();
  await expect(page).toHaveURL(/#\/talk\/sig-three-dice$/);
  await page.getByRole('button', { name: /I'm done/ }).click();
  await expect(page.getByText('Worked answer')).toBeVisible();
  await page.getByLabel('Said a plan out loud before calculating').check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('1/6.')).toBeVisible();
});

test('progress page charts the demo profile', async ({ page }) => {
  await page.goto('./?demo#/progress');
  await expect(page.locator('.heatmap')).toBeVisible();
  expect(await page.locator('.chart svg').count()).toBeGreaterThanOrEqual(8);
});

// Overlapping boxes, sideways scrolling and clipped button text, on every screen, in every theme.
// (A CSS class-name clash once made wrapped filter chips spill over the box below them.)
test('layout: nothing overlaps, overflows or clips on any screen', async ({ page }) => {
  test.setTimeout(240_000); // ~170 screens × 4 themes
  await page.addInitScript(() => localStorage.setItem('qt-talk-prefs', JSON.stringify({ rec: false, live: false })));
  await page.goto('./?demo#/');
  await expect(page.locator('main h1').first()).toBeVisible();
  for (const theme of ['notebook', 'night', 'chalk', 'terminal']) {
    await page.evaluate((t) => QT.theme.set('qt-theme', t), theme);
    const problems = await page.evaluate(layoutAudit, ROUTES);
    expect(problems, theme).toEqual([]);
  }
});

test('themes: pick one, it sticks, and the ticker can be turned off', async ({ page }) => {
  await page.goto('./?demo#/appearance');
  await expect(page.locator('#ticker')).toBeVisible(); // the demo profile has numbers to show
  await page.getByRole('radio', { name: /Terminal/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminal');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminal'); // applied before paint, from storage
  await expect(page.getByRole('radio', { name: /Terminal/ })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('switch', { name: 'Ticker tape' }).click();
  await expect(page.locator('#ticker')).toBeHidden();
  await page.getByRole('radio', { name: /Match system/ }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
});

test('monkey test: random use never errors or shows junk', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./#/');
  await page.evaluate(() => { window.confirm = () => false; }); // never wipe progress mid-run
  const junk = await page.evaluate(async () => {
    let seed = 20261005;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const inputs = ['0.5', '1/4', '25%', '-3', '', 'abc', '0,5', '1 1/2', '−2', '5/0', '½', '1,250', '<b>x</b>'];
    const routes = ['', 'coach', 'coach/diagnostic', 'practice', 'topic/bayes', 'review', 'mistakes/all', 'bank/sig', 'iq/js-reroll', 'mock', 'case/ltcm', 'mental', 'market', 'estimate', 'tricks', 'tricks/near-100', 'lab', 'roadmap', 'more', 'figgie', 'quote', 'kelly', 'daily', 'oa', 'progress', 'talk', 'appearance', 'code/opt-pair-sum', 'code/quiz', 'mental/flow', 'sse', 'sse/all', 'sse/drill', 'sse/mock', 'sse/sim', 'sse/sim/two-dice/2', 'sse/sim/ten-flips/4'];
    const found = [];
    for (let step = 0; step < 600; step++) {
      if (step % 50 === 0) { location.hash = '#/' + routes[Math.floor(rnd() * routes.length)]; await wait(20); }
      const els = [...document.querySelectorAll('main button, main a[href^="#"], main input[type=text], main select, .keypad button')]
        .filter((el) => el.offsetParent !== null && !el.disabled && !['rst', 'imp', 'demo-off'].includes(el.id));
      if (!els.length) { location.hash = '#/'; await wait(10); continue; }
      const el = els[Math.floor(rnd() * els.length)];
      if (el.tagName === 'INPUT') { el.value = inputs[Math.floor(rnd() * inputs.length)]; if (el.form) el.form.requestSubmit(); }
      else if (el.tagName === 'SELECT') { el.selectedIndex = Math.floor(rnd() * el.options.length); el.dispatchEvent(new Event('change')); }
      else if (el.closest('.keypad')) el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      else if (typeof el.click === 'function') el.click();
      else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); // SVG links (the heatmap) have no click()
      await wait(2);
      const text = document.querySelector('main').innerText;
      for (const bad of ['undefined', 'NaN', '[object Object]']) if (text.includes(bad)) found.push(`"${bad}" on ${location.hash}`);
    }
    if (window.QT.cleanup) window.QT.cleanup();
    return [...new Set(found)];
  });
  expect(junk).toEqual([]);
});

// Every theme must meet WCAG AA contrast, not just the default one.
test.describe('accessibility in every theme', () => {
  for (const theme of ['notebook', 'night', 'chalk', 'terminal']) {
    test(`no serious violations in ${theme}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('qt-theme', t), theme);
      for (const r of ['', 'topic/bayes', 'mental', 'figgie', 'progress', 'appearance', 'tour', 'flashcards']) {
        await page.goto(`./?demo#/${r}`);
        await expect(page.locator('main h1').first()).toBeVisible();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
        const serious = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
        expect(serious.map((v) => `#/${r}: ${v.id}: ${v.help} (${v.nodes.length}× e.g. ${v.nodes[0].target})`)).toEqual([]);
      }
    });
  }
});

test.describe('accessibility (axe, WCAG 2 A/AA)', () => {
  for (const r of ['', 'coach', 'topic/bayes', 'bank', 'iq/js-reroll', 'more', 'mistakes', 'estimate', 'mental', 'tricks', 'tricks/near-100', 'figgie', 'quote', 'kelly', 'daily', 'oa', 'progress', 'talk', 'talk/sig-three-dice', 'code', 'code/opt-order-book', 'code/quiz', 'code/data', 'code/data/pd-asof', 'devbook/dsa-pandas', 'code/screening', 'code/screening/fundamentals/networking', 'code/round2', 'code/round2/guide/anatomy', 'swe', 'code/design/sd-order-flow', 'sse', 'sse/all', 'sse/q/q-eq-001']) {
    test(`no serious violations on #/${r}`, async ({ page }) => {
      await page.goto(`./?demo#/${r}`); // demo data so the populated screens are checked too
      await expect(page.locator('main h1').first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const serious = violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length}× e.g. ${v.nodes[0].target})`)).toEqual([]);
    });
  }
});

test('hints come one at a time, and an answer found with hints stays flagged unsure', async ({ page }) => {
  await page.goto('./#/iq/opt-increasing');
  const hint = page.locator('.hint-btn');
  await expect(hint).toHaveText(/Hint \(1 of \d+\)/);
  await hint.click();
  await expect(page.locator('.hint-list li')).toHaveCount(1);
  await hint.click();
  await expect(page.locator('.hint-list li')).toHaveCount(2);
  await page.addStyleTag({ content: '.keypad { display: none !important }' }); // type directly, also on the phone project
  await page.evaluate(() => { const i = document.querySelector('#p-in'); i.readOnly = false; i.value = '5/54'; });
  await page.locator('#p-form').evaluate((f) => f.requestSubmit());
  await expect(page.locator('.fb.ok')).toContainText('with 2 hints');
  await expect(page.locator('#qstatus [data-mark="unsure"]')).toHaveAttribute('aria-pressed', 'true');
});

test('progress saved by a newer version is never overwritten by an older copy', async ({ page }) => {
  const newer = JSON.stringify({ writer: '99.0.0', days: ['2026-01-01'], bank: { 'js-reroll': { results: [true], mark: 'done', futureField: 1 } } });
  await page.addInitScript((v) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('quant-trainer:v1', v); sessionStorage.setItem('seeded', '1'); } }, newer);
  await page.goto('./#/bank');
  await expect(page.locator('#newer-banner')).toContainText('newer version');
  await page.locator('.qmark.done').first().click(); // would normally save
  expect(await page.evaluate(() => localStorage.getItem('quant-trainer:v1'))).toBe(newer);
});

test('reset keeps a backup that can be restored', async ({ page }) => {
  await page.goto('./#/iq/opt-increasing');
  await page.locator('#qstatus [data-mark="done"]').click();
  await page.goto('./#/more');
  page.once('dialog', (d) => d.accept());
  await page.locator('#rst').click();
  await page.goto('./#/more');
  await page.locator('.backups summary').click();
  page.once('dialog', (d) => d.accept());
  await page.locator('#backup-list [data-restore]').first().click();
  await page.goto('./#/bank/all/done');
  await expect(page.locator('.qrow')).toHaveCount(1);
});

test('quant dev handbook: its own course page, code listings, checks and a separate final exam', async ({ page }) => {
  await page.goto('./#/devbook');
  await expect(page.locator('h1')).toHaveText('Quant dev handbook');
  await expect(page.locator('.hb-chapter')).toHaveCount(await page.evaluate(() => window.QT.devbook.PARTS.flatMap((p) => p.chapters).length));
  await page.goto('./#/devbook/dsa-window');
  await expect(page.locator('pre.hb-code').first()).toContainText('def max_window_sum');
  await expect(page.locator('.hb-lc a[href="https://leetcode.com/problems/sliding-window-maximum/"]')).toHaveCount(1);
  const first = page.locator('.hb-check').first();
  await first.locator('input').fill('9');
  await first.getByRole('button', { name: 'Check' }).click();
  await expect(first.locator('.hb-fb')).toContainText('Correct');
  // A quant handbook chapter id under #/devbook goes to the right course, and back again.
  await page.goto('./#/devbook/counting');
  await expect(page).toHaveURL(/#\/handbook\/counting$/);
  await page.goto('./#/handbook/dsa-dp');
  await expect(page).toHaveURL(/#\/devbook\/dsa-dp$/);
  // Search finds chapters in their own course.
  await page.goto('./#/search/sliding%20window');
  await expect(page.locator('a[href="#/devbook/dsa-window"]').first()).toBeVisible();
  // The two final exams keep separate scores.
  await page.evaluate(() => { const s = window.QT.store.get(); s.hbExams.all = { best: 0.9, last: 0.9, n: 1, at: Date.now() }; window.QT.store.save(); });
  await page.goto('./#/handbook');
  await expect(page.locator('a[href="#/handbook/exam/all"]').first()).toContainText('best 90%');
  await page.goto('./#/devbook');
  await expect(page.locator('a[href="#/devbook/exam/all"]').first()).not.toContainText('best');
});

test('spotting: tap the bad line, see the tell and the fix; trace questions accept what Python prints', async ({ page }) => {
  await page.goto('./#/code/screening');
  await page.locator('main a[href="#/code/screening/spot"]').first().click();
  await expect(page.locator('h1')).toHaveText('Learning to spot bugs');
  await expect(page.locator('.sp-fam')).toHaveCount(12);
  await page.goto('./#/code/screening/spot/numbers');
  // Find which snippet is showing, then answer it right.
  const ctx = await page.locator('.card p').first().textContent();
  const item = await page.evaluate((c) => window.QT.spotting.ITEMS.find((x) => x.ctx === c), ctx);
  for (const n of item.bad) await page.locator(`.sp-line[data-ln="${n}"]`).click();
  await page.locator('#sp-check').click();
  await expect(page.locator('.sp-reveal.ok')).toContainText('The tell');
  await expect(page.locator('.sp-line.is-bad')).toHaveCount(item.bad.length);
  // A clean snippet: "looks fine" is the right answer.
  await page.goto('./#/code/screening/spot/logic');
  for (let i = 0; i < 6; i++) {
    const c = await page.locator('.card p').first().textContent();
    const x = await page.evaluate((t) => window.QT.spotting.ITEMS.find((y) => y.ctx === t), c);
    if (!x.bad.length) { await page.locator('#sp-fine').click(); await expect(page.locator('.sp-reveal.ok')).toContainText('nothing to fix'); break; }
    await page.locator('#sp-fine').click();
    await expect(page.locator('.sp-reveal.no')).toBeVisible();
    await page.locator('#sp-next').click();
  }
  // Trace answers are compared loosely: quotes and spacing don't matter.
  const norm = await page.evaluate(() => [window.QT.spottingView.norm('["b10","b100", "b9"]') === window.QT.spottingView.norm("['b10', 'b100', 'b9']"), window.QT.spottingView.norm('true  false') === window.QT.spottingView.norm('True False')]);
  expect(norm).toEqual([true, true]);
  await page.goto('./#/code/screening/spot/trace');
  const code = await page.locator('pre.sc-code').textContent();
  const t = await page.evaluate((c) => window.QT.spotting.TRACES.find((x) => c.replace(/\d+/g, '').includes(x.code.split(String.fromCharCode(10)).pop().replace(/\d+/g, ''))), code);
  await page.locator('#tr-in').fill(t.out);
  await page.locator('#tr-form button').click();
  await expect(page.locator('#tr-result')).toContainText('Right.');
});

test('tech screening guide and fundamentals: jump within the guide, answer a self-check', async ({ page }) => {
  await page.goto('./#/code/screening');
  await expect(page.locator('h1')).toHaveText('Optiver tech screening: prep guide');
  await page.locator('[data-jump="sc-check"]').click();
  await expect(page).toHaveURL(/#\/code\/screening$/);
  await expect(page.locator('#sc-check')).toBeInViewport();
  await page.locator('main a[href="#/code/screening/fundamentals"]').first().click();
  await expect(page.locator('h1')).toHaveText('Fundamentals: how hardware shapes design');
  await page.locator('main a[href="#/code/screening/fundamentals/concurrency"]').click();
  await page.locator('.fd-q summary').first().click();
  await expect(page.locator('.fd-q .solution').first()).toBeVisible();
  const box = page.locator('form.fd-check[data-id="conc-1"]');
  await box.locator('input').fill('4.71');
  await box.locator('button').click();
  await expect(box.locator('.hb-fb')).toContainText('Right');
  const mcq = page.locator('.fd-check[data-id="conc-3"]');
  await mcq.locator('.hb-opt[data-k="0"]').click();
  await expect(mcq.locator('.hb-fb')).toContainText('Right');
  expect(await page.evaluate(() => window.QT.store.get().code.fund)).toEqual({ 'conc-1': 1, 'conc-3': 1 });
  await expect(page.locator('.fd-lc a[href*="leetcode.com/problems/the-dining-philosophers"]')).toBeVisible();
  // Rapid fire: a question marked "again" comes back first next time.
  await page.goto('./#/code/screening/fundamentals/drill');
  const first = await page.locator('.question').textContent();
  await page.locator('#fr-show').click();
  await page.locator('[data-r="0"]').click();
  for (let i = 1; i < 10; i++) { await page.locator('#fr-show').click(); await page.locator('[data-r="1"]').click(); }
  await expect(page.locator('.tile .v')).toContainText('9');
  await page.locator('#fr-again').click();
  await expect(page.locator('.question')).toHaveText(first);
  // The cheat sheet gathers every part on one page.
  await page.goto('./#/code/screening/sheet');
  await expect(page.locator('.sh-grid section')).toHaveCount(8);
  await page.goto('./#/code/screening/fundamentals/sheet');
  await expect(page.locator('.fs-sec')).toHaveCount(7);
});

test('interview 2: role-play reveals requirements after you ask, and a coding part starts from your last part', async ({ page }) => {
  await page.goto('./#/code');
  await page.locator('main a[href="#/code/round2"]').first().click();
  await expect(page.locator('h1')).toHaveText('Optiver interview 2: system design and live coding');
  await page.locator('.menu a[href="#/code/design/sd-frankfurt"]').click();
  await expect(page.locator('#dz-clar')).toBeHidden();
  await page.locator('#dz-q').fill('How fast do we need to be?');
  await page.locator('#dz-clar-go').click();
  await expect(page.locator('#dz-clar')).toContainText('A few milliseconds behind');
  await page.locator('#dz-clock-go').click();
  await expect(page.locator('#dz-big-clock')).toContainText('requirements');
  await page.locator('details.card summary', { hasText: 'Components, numbers and trade-offs' }).click();
  await expect(page.locator('.dz-table').first()).toContainText('Risk layer with kill switch');
  // Live coding: part 2 can start from the code saved for part 1.
  await page.goto('./#/code/round2/live/positions');
  await page.locator('#lm-go').click();
  await expect(page.locator('#lm-clock')).toContainText('left');
  await page.goto('./#/code/lc-pos-1');
  await page.evaluate(() => { const r = window.QT.store.get().code.p; r['lc-pos-1'] = { py: 'class PositionKeeper:\n    pass  # mine\n', js: '', solved: 0, subs: 0, first: false }; window.QT.store.save(); });
  await page.goto('./#/code/lc-pos-2');
  if (await page.locator('.lang-seg [data-lang="py"]').getAttribute('aria-pressed') !== 'true') await page.locator('.lang-seg [data-lang="py"]').click();
  await page.locator('#carry').click();
  await expect(page.locator('#editor')).toHaveValue(/# mine/);
  // The study guide: a module teaches, then checks.
  await page.goto('./#/code/round2/guide');
  await page.locator('main a[href="#/code/round2/guide/markets"]').click();
  const box = page.locator('form.r2-check[data-id="mk-3"]');
  await box.locator('input').fill('350');
  await box.locator('button').click();
  await expect(box.locator('.hb-fb')).toContainText('Right');
  await expect(page.locator('.fd-lc a[href*="number-of-orders-in-the-backlog"]')).toBeVisible();
});

test('interview 2 ladder: stages in order, a wrong pick gets a question back, an exercise asks for your answer first', async ({ page }) => {
  await page.goto('./#/code/round2');
  await page.getByRole('link', { name: /Start here: the ladder/ }).click();
  await expect(page.locator('h1')).toHaveText('The ladder: build it up step by step');
  await expect(page.locator('.ladder li.next')).toHaveCount(2);
  await page.locator('.ladder a[href="#/code/round2/ladder/groups"]').click();
  await expect(page.locator('h1')).toHaveText('Why questions come first, and the five kinds');
  const drill = page.locator('.ld-drill[data-id="qa-1"]');
  await drill.getByRole('button', { name: 'Speed', exact: true }).click();
  await expect(drill.locator('.socratic')).toContainText('?');
  await expect(drill.getByRole('button', { name: 'Speed', exact: true })).toBeDisabled();
  await drill.getByRole('button', { name: 'Scale', exact: true }).click();
  await expect(drill.locator('.fb-inline')).toContainText('Right on a second look');
  expect(await page.evaluate(() => QT.store.get().code.r2g['qa-1'])).toBe(0);
  // Every drill answered right first time: the stage counts as done.
  for (const id of ['qa-2', 'qa-3', 'qa-4', 'qa-5']) {
    const right = await page.evaluate((i) => QT.round2Ladder.byId.groups.drills.find((d) => d.id === i).opts[0][0], id);
    await page.locator(`.ld-drill[data-id="${id}"]`).getByRole('button', { name: right, exact: true }).click();
  }
  await page.locator('#ld-show').click();
  await expect(page.locator('#ld-nudge')).toBeVisible();
  await expect(page.locator('#ld-model')).toBeHidden();
  await page.locator('#ld-ans').fill('Who uses it? How many updates?');
  await page.locator('#ld-show').click();
  await expect(page.locator('#ld-model')).toBeVisible();
  await page.getByRole('link', { name: /Next stage: Listening for triggers/ }).click();
  await expect(page.locator('h1')).toHaveText('Listening for triggers');
  await page.goto('./#/code/round2/ladder');
  await expect(page.locator('.ladder li.done')).toHaveCount(1);
  await expect(page.locator('.ladder li.next a[href="#/code/round2/ladder/triggers"]')).toHaveCount(1);
});

test('interview 2 leetcode list: grouped problems, structures behind a question, ticks persist', async ({ page }) => {
  await page.goto('./#/code/round2');
  await page.getByRole('link', { name: /LeetCode: build a system/ }).first().click();
  await expect(page.locator('h1')).toHaveText('LeetCode: build a system');
  const n = await page.evaluate(() => QT.round2Leet.ALL.length);
  await expect(page.locator('.lc-sys')).toHaveCount(n);
  const first = page.locator('.lc-sys').first();
  await expect(first.locator('a')).toHaveAttribute('href', 'https://leetcode.com/problems/number-of-orders-in-the-backlog/');
  await expect(first.locator('details p')).toBeHidden();
  await first.locator('summary').click();
  await expect(first.locator('details p')).toContainText('Two heaps');
  await first.locator('[data-leet]').check();
  await expect(page.locator('#lc-n')).toHaveText('1');
  await page.reload();
  await expect(page.locator('[data-leet="1801"]')).toBeChecked();
  expect(await page.evaluate(() => QT.store.get().code.r2plan.done['leet-1801'])).toBe(1);
});

test('interview 2 plan: set a date, the steps fit the days left, and home shows the countdown', async ({ page }) => {
  await page.goto('./#/code/round2');
  const day = (n) => page.evaluate((k) => { const d = new Date(); d.setDate(d.getDate() + k); return QT.dayKey(d); }, n);
  await page.locator('#r2-date').fill(await day(4));
  await page.locator('#r2-form button').click();
  await expect(page.locator('#r2-plan h2')).toHaveText('Interview 2 in 4 days');
  // Six steps over the days you have: squeezed into 4 days, stretched over 12, today only on the day.
  const steps = (start, date) => page.evaluate(([s, d]) => { Object.assign(QT.store.get().code.r2plan, { start: s, date: d }); const st = QT.round2.planStatus(); return st.steps || st.tasks.length; }, [start, date]);
  expect(await steps(await day(0), await day(4))).toEqual([1, 1, 6]);
  expect(await steps(await day(-1), await day(3))).toEqual([2, 3, 6]);
  expect(await steps(await day(-3), await day(1))).toEqual([5, 6, 6]);
  expect(await steps(await day(-11), await day(1))).toEqual([6, 6, 6]);
  expect(await steps(await day(-2), await day(10))).toEqual([2, 2, 6]);
  expect(await steps(await day(-4), await day(0))).toBe(3);
  // Earlier steps' unfinished tasks come back to catch up; one ticked by hand stays ticked.
  await page.evaluate(([s, d]) => { Object.assign(QT.store.get().code.r2plan, { start: s, date: d }); QT.store.save(); }, [await day(-2), await day(2)]);
  await page.reload();
  await expect(page.locator('#r2-plan summary')).toContainText('Catch up: 16 from earlier days');
  const box = page.locator('#r2-plan input[data-r2task="leet-1656"]');
  await page.locator('#r2-plan summary').click();
  await box.check();
  await page.reload();
  // Done, so it leaves the catch-up list, and the tick survives a reload.
  await expect(page.locator('#r2-plan summary')).toContainText('Catch up: 15 from earlier days');
  await expect(box).toHaveCount(0);
  expect(await page.evaluate(() => QT.store.get().code.r2plan.done['leet-1656'])).toBe(1);
  await page.goto('./#/');
  await expect(page.locator('main')).toContainText('Optiver interview 2 in 2 days');
});

test('quant SWE track: its own section, a guide, and the most specific link lights up', async ({ page }) => {
  await page.goto('./#/swe');
  await expect(page.locator('h1')).toHaveText('Quant SWE guide');
  await expect(page.locator('.swe-part')).toHaveCount(8);
  // The trading sections no longer hold the software engineering pages.
  await expect(page.locator('details[data-sec="learn"] a[href="#/devbook"]')).toHaveCount(0);
  await expect(page.locator('details[data-sec="practise"] a[href="#/code"]')).toHaveCount(0);
  await expect(page.locator('details[data-sec="swe"] a')).toHaveCount(8);
  const active = async (hash) => {
    await page.goto(`./#/${hash}`);
    return page.evaluate(() => [...document.querySelectorAll('.nav a.active')].map((a) => a.getAttribute('href')));
  };
  expect(await active('code/screening/fundamentals/python')).toEqual(['#/code/screening/fundamentals']);
  expect(await active('code/screening/spot')).toEqual(['#/swe/interviews']);
  expect(await active('swe/interviews')).toEqual(['#/swe/interviews']);
  expect(await active('swe')).toEqual(['#/swe']);
  expect(await active('code/opt-lru')).toEqual(['#/code']);
  expect(await active('code/round2/guide/markets')).toEqual(['#/swe/interviews']);
  // Firm interview prep is one sidebar link, with a page listing each stage.
  await page.goto('./#/swe/interviews');
  await expect(page.locator('h1')).toHaveText('SWE interview prep');
  await expect(page.locator('main a[href="#/code/screening"]').first()).toBeVisible();
  await expect(page.locator('main a[href="#/code/round2"]').first()).toBeVisible();
  expect(await active('flashcards/python')).toEqual(['#/flashcards/python']);
  expect(await active('flashcards')).toEqual(['#/flashcards']);
  expect(await active('devbook/dsa-numpy')).toEqual(['#/devbook']);
});

test('data drills: open a drill, keep your code, run the tests and see it marked passed', async ({ page }) => {
  await page.goto('./#/code');
  await page.locator('main a[href="#/code/data"]').first().click();
  await expect(page.locator('h1')).toHaveText('Data drills: NumPy, pandas and Polars');
  const n = await page.evaluate(() => window.QT.dataDrills.ITEMS.length);
  await expect(page.locator('.menu a.card')).toHaveCount(n);
  await page.locator('main a[href="#/code/data/np-drawdown"]').click();
  const box = page.locator('#dd-code');
  await expect(box).toHaveValue(/def max_drawdown/);
  // Your code is kept on this device.
  await box.fill('import numpy as np\n\ndef max_drawdown(prices):\n    return 0.0\n');
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('#dd-code')).toHaveValue(/return 0.0/);
  // The hint, and the model solution.
  await page.locator('#dd-hint').click();
  await expect(page.locator('#dd-hint-text')).toContainText('maximum.accumulate');
  // Python isn't downloaded in tests: stand in for the runner, failing and then passing.
  await page.evaluate(() => { window.QT.runPyDrill = async () => ({ cases: [['The example', true, 'ok'], ['A million prices, fast', false, 'took 2.00 s']] }); });
  await page.locator('#dd-run').click();
  await expect(page.locator('#dd-tests .code-row.fail')).toContainText('took 2.00 s');
  await expect(page.locator('#dd-done')).toBeEmpty();
  await page.evaluate(() => { window.QT.runPyDrill = async () => ({ cases: [['The example', true, 'ok'], ['A million prices, fast', true, 'ok']] }); });
  await page.locator('#dd-run').click();
  await expect(page.locator('#dd-tests')).toContainText('All tests pass');
  await expect(page.locator('#dd-done')).toContainText('Passed');
  const rec = await page.evaluate(() => window.QT.store.get().code.data['np-drawdown']);
  expect([rec.ok, rec.n]).toEqual([1, 2]);
  await page.locator('#dd-reset').click();
  await expect(page.locator('#dd-code')).toHaveValue(/# The running peak/);
  // The handbook chapter links to its drills.
  await page.goto('./#/devbook/dsa-numpy');
  await expect(page.locator('main a[href="#/code/data/np-drawdown"]').first()).toBeVisible();
});

test('today: practice time is counted by area, against a daily goal', async ({ page }) => {
  await page.goto('./#/topic/dice');
  await page.locator('main').click({ position: { x: 5, y: 5 } }); // a recent click: you're active
  // Four 15-second ticks of the activity clock (the fourth writes them to storage).
  await page.evaluate(() => { for (let i = 0; i < 4; i++) window.QT.activity._tick(); });
  await page.goto('./#/today');
  await expect(page.locator('h1')).toHaveText('Today');
  await expect(page.locator('.act-table')).toContainText('Topic practice');
  await expect(page.locator('.act-table')).toContainText('1 min');
  await page.locator('#act-goal').selectOption('15');
  await expect(page.locator('.act-big')).toContainText('of your 15-minute goal');
  await page.evaluate(() => { window.QT.store.touchDay(); window.QT.store.save(); }); // past the first-visit welcome screen
  await page.goto('./#/');
  await expect(page.locator('.today-card')).toContainText('1 of 15 min today');
  // Survives a reload, and an idle tab adds nothing.
  await page.reload();
  await page.evaluate(() => { const t = Date.now; Date.now = () => t() + 600e3; for (let i = 0; i < 4; i++) window.QT.activity._tick(); Date.now = t; });
  await page.goto('./#/today');
  await expect(page.locator('.act-table')).toContainText('1 min');
});

test('handbook: a check answered right counts towards the chapter', async ({ page }) => {
  await page.goto('./#/handbook/counting');
  await expect(page.locator('#hb-progress')).toContainText('0 of 12');
  const first = page.locator('.hb-check').first();
  await first.locator('input').fill('17576');
  await first.getByRole('button', { name: 'Check' }).click();
  await expect(first.locator('.hb-fb')).toContainText('Correct');
  await expect(page.locator('#hb-progress')).toContainText('1 of 12');
  await page.goto('./#/handbook');
  await expect(page.locator('.hb-chapter.started')).toHaveCount(1);
});

test('handbook: worked steps, predictions, concept checks, homework and your own explanation', async ({ page }) => {
  await page.goto('./#/handbook/conditional');
  const worked = page.locator('.hb-worked').first(), step = worked.locator('[data-step]').first();
  await expect(step).toBeHidden();
  await worked.locator('[data-next]').click();
  await expect(step.locator('.hb-ask')).toBeVisible();
  await expect(step.locator('[data-body]')).toBeHidden();
  await worked.locator('[data-next]').click();
  await expect(step.locator('[data-body]')).toBeVisible();

  const mcq = page.locator('.hb-mcq').first();
  await mcq.getByRole('button', { name: '1/2', exact: true }).click();
  await expect(mcq.locator('.hb-fb')).toContainText('Not that one');
  await mcq.getByRole('button', { name: '1/3', exact: true }).click();
  await expect(mcq.locator('.hb-fb')).toContainText('Correct');

  const hw = page.locator('.hb-hw').first();
  await hw.locator('input').fill('1/2');
  await hw.getByRole('button', { name: 'Check' }).click();
  await expect(hw.locator('.hb-fb')).toContainText('Correct');
  await expect(page.locator('#hb-progress')).toContainText('homework done: 1 of');

  await page.goto('./#/handbook/variance');
  const predict = page.locator('.hb-predict').first(), tool = predict.locator('+ .hb-widget');
  await expect(tool).toBeHidden();
  await predict.getByRole('button').first().click();
  await expect(tool).toBeVisible();

  await page.goto('./#/handbook/craft');
  const written = page.locator('.hb-hw').first();
  await written.getByRole('button', { name: 'Show the model answer' }).click();
  await written.getByRole('button', { name: 'Got it' }).click();
  await expect(written).toHaveClass(/solved/);
  await page.locator('.hb-explain textarea').fill('My own words');
  await page.locator('.hb-explain textarea').blur();
  await page.reload();
  await expect(page.locator('.hb-explain textarea')).toHaveValue('My own words');
});

test('handbook: an exam runs to a report, and a finished chapter comes back for review', async ({ page }) => {
  await page.goto('./#/handbook/exam/equities');
  await page.getByRole('button', { name: 'Begin' }).click();
  for (let i = 0; i < 40; i++) {
    if (await page.locator('.hb-score').isVisible()) break;
    const opt = page.locator('.hb-run .hb-opt').first();
    if (await opt.isVisible()) await opt.click();
    else {
      await page.locator('.hb-run input').fill('1');
      await page.getByRole('button', { name: 'Submit' }).click();
    }
  }
  await expect(page.locator('.hb-score')).toContainText('%');
  await page.goto('./#/handbook');
  await expect(page.getByRole('link', { name: /Exam: Quant equities · best/ })).toBeVisible();

  await page.evaluate(() => {
    const s = QT.store.get();
    s.handbook.counting = { c: {}, h: {}, note: '', done: false, rv: { due: Date.now() - 1000, st: 0 } };
    QT.store.save();
  });
  await page.goto('./#/handbook/sheet');
  await page.goto('./#/handbook');
  await expect(page.locator('.hb-due')).toContainText('1 chapter due');
  await page.locator('.hb-due a').click();
  for (let i = 0; i < 3; i++) {
    const opt = page.locator('.hb-run .hb-opt').first();
    if (await opt.isVisible()) await opt.click();
    else {
      await page.locator('.hb-run input').fill('1');
      await page.getByRole('button', { name: 'Check' }).click();
    }
    await page.locator('.hb-next').click();
  }
  await expect(page.locator('#hb-run')).toContainText('Review done');
  await page.goto('./#/handbook');
  await expect(page.locator('.hb-due')).toHaveCount(0);
});

test('tech screening: review a snippet, compare, plan a deployment, and a full mock', async ({ page }) => {
  await page.goto('./#/code');
  await page.getByRole('link', { name: /Optiver tech screening: prep guide/ }).click();
  await page.getByRole('link', { name: /Pre-trade order check/ }).click();
  await expect(page.locator('.sc-issues')).toBeHidden(); // nothing shown before you review
  await page.getByLabel('Your review').fill('Line 10: float modulo rejects valid prices. Line 8: off by one at the maximum.');
  await page.getByRole('button', { name: 'Compare with a model review' }).click();
  await page.locator('.sc-issue.sev-high input').first().check();
  await page.getByRole('button', { name: 'Compare with a strong plan' }).click();
  await expect(page.locator('#sc-deploy-good')).toBeVisible();
  await page.getByRole('button', { name: 'Save my result' }).click();
  await expect(page.locator('#sc-saved')).toContainText('1 of 5 issues, 1 of 1 serious');
  await page.goto('./#/code/screening/mock');
  for (let i = 0; i < 6; i++) await page.locator('#mk-next').click();
  for (const fs of await page.locator('.dz-score').all()) await fs.getByLabel('Partly').check();
  await page.getByRole('button', { name: 'Save the mock' }).click();
  await expect(page.locator('#mk-saved')).toContainText('2.0 out of 3');
});

test('design discussion: clarify first, hints, pushbacks, diagram and a saved score', async ({ page }) => {
  await page.goto('./#/code/design');
  await page.getByRole('link', { name: /Order book data structures/ }).click();
  await expect(page.getByRole('heading', { name: '2. Design it' })).toBeHidden(); // nothing shown before you ask
  await page.getByLabel('Your clarifying questions').fill('What message rate? Integer price ticks?');
  await page.getByRole('button', { name: 'Show what a strong candidate asks' }).click();
  await page.getByLabel(/Are prices integer ticks/).check();
  await page.getByRole('button', { name: 'Hint (2)' }).first().click();
  await expect(page.locator('.dz-hints li').first()).toBeVisible();
  await page.getByRole('button', { name: /Next pushback \(1 of 6\)/ }).click();
  await expect(page.getByText('Cancelling from the middle of a deque is O(n)', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Start the minute' }).click();
  await page.getByRole('button', { name: 'Show it now' }).click();
  await expect(page.locator('.dz-flow')).toBeVisible();
  for (const fs of await page.locator('.dz-score').all()) await fs.getByLabel('Partly').check();
  await page.getByRole('button', { name: 'Save score' }).click();
  await expect(page.locator('#dz-saved')).toContainText('2.0 out of 3, and 1 of 5 key questions');
  // The countdown checklist on the Coding page picks the run up.
  await page.goto('./#/code');
  const soon = await page.evaluate(() => QT.dayKey(new Date(Date.now() + 5 * 864e5)));
  await page.getByLabel('Interview date').fill(soon);
  await page.getByRole('button', { name: 'Make my checklist' }).click();
  await expect(page.locator('#tech-plan')).toContainText('5 days to go');
  await expect(page.locator('#tech-plan')).toContainText('Order book data structures (done)');
  await page.goto('./#/flashcards/python');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Python internals');
});

test('coding: run JavaScript, see what failed, fix it and submit; then a knowledge quiz', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./#/code/opt-pair-sum');
  await page.getByRole('button', { name: 'JavaScript' }).click();
  const editor = page.getByRole('textbox', { name: 'Your code' });
  await expect(page.locator('#leetcode')).toContainText('unlocks when you solve');
  await editor.fill('function pairSum(nums, target) {\n  return [];\n}\n');
  await page.getByRole('button', { name: 'Run examples' }).click();
  await expect(page.locator('#status')).toContainText('1 of 4 examples pass');
  await expect(page.locator('.code-row.fail').first()).toContainText('expected [[-1, 7], [1, 5]]');
  await editor.fill(await page.evaluate(() => QT.code.byId('opt-pair-sum').ref.js));
  await page.getByRole('button', { name: 'Submit (all tests)' }).click();
  await expect(page.locator('#status')).toContainText(/All \d+ tests pass/, { timeout: 60_000 });
  await expect(page.getByRole('link', { name: '1. Two Sum' })).toHaveAttribute('href', 'https://leetcode.com/problems/two-sum/');
  await page.goto('./#/code');
  await expect(page.locator('.tile').first()).toContainText('1/');
  await page.goto('./#/code/quiz');
  await page.getByRole('button', { name: 'Start the quiz' }).click();
  for (let i = 0; i < 20; i++) {
    await page.locator('.quiz-opt').first().click();
    await page.getByRole('button', { name: i === 19 ? 'Finish' : 'Next', exact: true }).click();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^\d+ of 20$/);
});

test('Citadel SSE prep: a numeric and a conceptual card are logged, and the plan shows them', async ({ page }) => {
  await page.goto('./#/sse/q/q-stat-005');
  await expect(page.locator('#c-time')).toContainText('/ 1:30');
  await page.getByRole('button', { name: 'Hint (1 of 2)' }).click();
  await page.evaluate(() => {
    document.querySelector('#c-in').value = 'alert(1)';
    document.querySelector('#c-form').requestSubmit();
  });
  await expect(page.locator('#c-msg')).toContainText("can't read that");
  await page.evaluate(() => {
    document.querySelector('#c-in').value = 'sqrt(2)/2';
    document.querySelector('#c-form').requestSubmit();
  });
  await expect(page.locator('.fb')).toContainText('Correct');
  await expect(page.locator('.solution')).toContainText('1/√2');
  await page.goto('./#/sse/q/q-eq-006');
  await page.getByRole('button', { name: 'Reveal the solution' }).click();
  await page.getByRole('button', { name: 'Partial' }).click();
  const log = await page.evaluate(() => QT.store.get().sse.attempts);
  expect(log.map((a) => [a.question_id, a.correct, a.hints_used])).toEqual([['q-stat-005', 1, 1], ['q-eq-006', 0.5, 0]]);
  await page.goto('./#/sse');
  await expect(page.locator('.tile').nth(2)).toContainText('2/54');
  await expect(page.locator('.sse-table tr', { hasText: 'Equity quant' })).toContainText('1/7');
  await page.goto('./#/sse/all/any/pca');
  await expect(page.locator('.sse-list a')).toHaveCount(1);
});

test('Citadel SSE prep: a full mock ends in a report, and a rated card comes back on schedule', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('./#/sse/mock');
  await page.getByRole('button', { name: 'Start the mock' }).click();
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let step = 0; step < 30 && document.querySelector('#m-seg'); step++) {
      const box = document.querySelector('#m-box');
      if (box.querySelector('#sim-q')) {
        box.querySelector('#sim-bid').value = '5';
        box.querySelector('#sim-ask').value = '8';
        box.querySelector('#sim-q').requestSubmit();
      } else if (box.querySelector('#sim-next')) box.querySelector('#sim-next').click();
      else {
        const notes = box.querySelector('#c-notes');
        if (notes) notes.value = 'my reasoning';
        if (box.querySelector('#c-form')) {
          box.querySelector('#c-in').value = '1';
          box.querySelector('#c-form').requestSubmit();
        } else {
          box.querySelector('#c-reveal').click();
          box.querySelector('[data-grade="1"]').click();
        }
        box.querySelector('#c-next').click();
      }
      await wait(30);
    }
  });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mock report');
  await expect(page.getByRole('heading', { name: 'Your three weakest tags' })).toBeVisible();
  await expect(page.locator('a[href^="#/sse/drill/any/"]').first()).toBeVisible();
  expect(await page.evaluate(() => QT.store.get().sse.attempts.filter((a) => a.notes === 'my reasoning').length)).toBe(10);
  await page.goto('./#/sse/q/q-ev-001');
  await page.evaluate(() => {
    document.querySelector('#c-in').value = '4.25';
    document.querySelector('#c-form').requestSubmit();
  });
  await page.getByRole('button', { name: /^Good/ }).click();
  expect(await page.evaluate(() => QT.store.get().sse.cards['q-ev-001'].interval)).toBe(2.5);
});

test('flow training: a method drill shows the steps, then times you, and the table fills in', async ({ page }) => {
  await page.goto('./#/mental/flow/method/sub-round');
  await expect(page.locator('main')).toContainText('74 − 39: 74 − 40 = 34, + 1 = 35');
  await page.getByRole('button', { name: 'Start' }).click();
  for (let i = 0; i < 14; i++) {
    await page.evaluate(() => {
      const [x, , y] = document.querySelector('#fl-q').textContent.split(' '), input = document.querySelector('#fl-in');
      input.value = String(+x - +y);
      input.dispatchEvent(new Event('input'));
    });
    if (i < 4) {
      await expect(page.locator('#fl-steps')).toContainText('+');
      await page.getByRole('button', { name: 'Next' }).click();
    }
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Method drill: done');
  await page.goto('./#/mental/flow');
  await expect(page.locator('.flow-table')).toContainText('Subtracting a number ending in 8 or 9');
  await expect(page.locator('.flow-table tr', { hasText: 'ending in 8 or 9' }).nth(1).locator('td').nth(2)).toHaveText('10');
});

test('target firm: the one you pick in Interview questions carries to the bank, mock and plan form', async ({ page }) => {
  await page.goto('./#/bank');
  await page.locator('#firm-sel').selectOption('citadel');
  await expect(page).toHaveURL(/#\/bank\/citadel\/all$/);
  await page.goto('./#/bank');
  await expect(page.locator('#firm-sel')).toHaveValue('citadel');
  await page.locator('#firm-sel').selectOption('all');
  await expect(page.getByRole('link', { name: 'Your firm: Citadel' })).toBeVisible();
  await page.goto('./#/plan');
  await expect(page.getByLabel('Firm')).toHaveValue('citadel');
});

test('coach: the skill map shows one status at a time', async ({ page }) => {
  await page.goto('./?demo#/coach');
  const all = await page.locator('.skill-map .sk').count();
  await page.locator('[data-show="weak"]').click();
  await expect(page.locator('[data-show="weak"]')).toHaveAttribute('aria-pressed', 'true');
  const shown = await page.locator('.skill-map .sk:visible').count();
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThan(all);
  expect(await page.locator('.skill-map .sk:visible:not(.st-weak)').count()).toBe(0);
  await page.locator('[data-show="weak"]').click();
  await expect(page.locator('.skill-map .sk:visible')).toHaveCount(all);
});

test('navigation: sidebar sections start folded, and the open screen gets focus on its heading', async ({ page, isMobile }) => {
  await page.goto('./#/');
  if (!isMobile) {
    await expect(page.locator('.nav-sec[open]')).toHaveCount(0);
    await page.goto('./#/mental');
    await expect(page.locator('.nav-sec[data-sec="practise"]')).toHaveAttribute('open', '');
    await page.locator('.nav a[href="#/figgie"]').evaluate((a) => a.closest('details').querySelector('summary').click());
    await page.locator('.nav a[href="#/figgie"]').click();
    await expect(page.locator('.nav-sec[data-sec="practise"]')).not.toHaveAttribute('open', '');
    await expect(page.locator('main h1')).toBeFocused();
  } else {
    await page.goto('./#/mental');
  }
  await page.goto('./#/more');
  await expect(page.getByRole('heading', { level: 2, name: 'Recent' })).toBeVisible();
  await expect(page.locator('.mlist .mrow').first()).toContainText(isMobile ? 'Mental maths' : 'Figgie');
});
