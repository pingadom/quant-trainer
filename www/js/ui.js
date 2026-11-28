// Shared UI building blocks used by the views in js/views/: progress helpers, cards, and the
// question card that every practice mode (topics, coach, mistakes, cases, interviews) runs on.
(function () {
  const store = QT.store, f = QT.fmtNum;
  const esc = QT.escapeHtml;

  const TRACKS = { interview: 'Interview track', foundations: 'Foundations track' };
  const pctStr = (x) => (x === null ? '–' : `${Math.round(x * 100)}%`);

  // ---- progress ----
  const answered = (r) => r.filter((x) => x !== undefined && x !== null).length;
  const caseProgress = (c) => {
    const r = store.get().cases[c.id]?.results || [];
    return { answered: answered(r), right: r.filter(Boolean).length, total: c.questions.length };
  };
  const casesDone = () => QT.cases.filter((c) => caseProgress(c).answered === c.questions.length).length;
  const bankProgress = (b) => {
    const r = store.get().bank[b.id]?.results || [];
    return { answered: answered(r), right: r.filter(Boolean).length, total: b.parts ? b.parts.length : 1 };
  };
  // Status of an interview question: what you set, or else from your answers. Answering every
  // part right ticks it off; getting a part wrong flags it unsure, so it comes back.
  const bankStatus = (b) => {
    const rec = store.get().bank[b.id];
    if (rec?.mark) return rec.mark;
    const p = bankProgress(b);
    if (p.answered < p.total) return 'todo';
    // Right with hints isn't done yet: it stays unsure until you can do it unaided.
    return p.right === p.total && !(rec?.hinted || []).some(Boolean) ? 'done' : 'unsure';
  };
  const setBankMark = (id, mark) => {
    const rec = (store.get().bank[id] ||= { results: [] });
    rec.mark = mark;
    store.touchDay();
    store.save();
    updateBadges();
  };
  const bankCounts = (list = QT.bank) => {
    const c = { done: 0, unsure: 0, todo: 0 };
    for (const b of list) c[bankStatus(b)]++;
    return c;
  };
  const bankDone = () => bankCounts().done;
  const recordBank = (id, i, ok, hints = 0) => {
    const rec = (store.get().bank[id] ||= { results: [] });
    rec.results[i] = ok;
    if (hints || rec.hinted) (rec.hinted ||= [])[i] = hints;
    store.touchDay();
    store.save();
  };

  // Hints revealed one at a time. `list` is [html, …] or [[label, html], …]; onUse(n) runs after
  // each reveal with the number shown so far.
  const hintBox = (list) => (list && list.length ? `
    <div class="hints">
      <ol class="hint-list" hidden></ol>
      <button type="button" class="link hint-btn">Hint (1 of ${list.length})</button>
    </div>` : '');
  function wireHints(root, list, onUse = () => {}) {
    const btn = root.querySelector('.hint-btn'), ol = root.querySelector('.hint-list');
    if (!btn) return () => 0;
    let shown = 0;
    btn.addEventListener('click', () => {
      const h = list[shown++];
      ol.hidden = false;
      ol.insertAdjacentHTML('beforeend', Array.isArray(h) ? `<li><b>${h[0]}</b> ${h[1]}</li>` : `<li>${h}</li>`);
      if (shown >= list.length) {
        btn.hidden = true;
        ol.insertAdjacentHTML('afterend', '<p class="small hint-end">That was the last hint. The next step is the answer.</p>');
      } else btn.textContent = `Hint (${shown + 1} of ${list.length})`;
      onUse(shown);
    });
    return () => shown;
  }

  function updateBadges() {
    if (typeof document === 'undefined') return;
    const counts = { mistakes: QT.mistakes.due().length, unsure: bankCounts().unsure };
    for (const [key, n] of Object.entries(counts)) {
      document.querySelectorAll(`[data-badge="${key}"]`).forEach((b) => {
        b.textContent = n;
        b.hidden = !n;
      });
    }
  }

  // ---- target firm ----
  // The firm you're preparing for: your interview plan's firm, otherwise the last firm you chose
  // in the question bank. Screens that can be about one firm start there.
  const FIRM_KEY = 'qt-target-firm';
  const hasQs = (k) => !!k && k !== 'common' && Object.prototype.hasOwnProperty.call(QT.firms, k) && QT.bank.some((b) => b.firm === k);
  function targetFirm() {
    const p = QT.store.get().plan;
    if (p && hasQs(p.firm)) return p.firm;
    try { const k = localStorage.getItem(FIRM_KEY); return hasQs(k) ? k : null; } catch { return null; }
  }
  const setTargetFirm = (k) => { try { if (hasQs(k)) localStorage.setItem(FIRM_KEY, k); else localStorage.removeItem(FIRM_KEY); } catch { /* storage blocked */ } };

  // ---- cards ----
  // Skill status uses the reserved status colours, always paired with an icon and a label.
  const STATUS = {
    strong: { icon: '✓', label: 'Strong' },
    shaky: { icon: '~', label: 'Shaky' },
    weak: { icon: '✗', label: 'Weak' },
    learning: { icon: '…', label: 'Learning' },
    unseen: { icon: '○', label: 'Not started' },
  };

  // Secondary styling: on any screen only the single most important action is a filled button.
  const recCard = (r) => `
    <div class="card rec">
      <div class="rec-body"><b>${r.title}</b><p class="small">${r.why}</p></div>
      <a class="btn ghost" href="${r.href}">${r.label}</a>
    </div>`;

  function skillChip(t, gi) {
    const s = QT.coach.stat(QT.coach.idOf(t.id, gi)), S = STATUS[s.status], name = t.skills[gi];
    const detail = s.n ? `${s.recentC}/${s.recentN} recently correct, model estimate ${Math.round(s.p * 100)}%${s.time ? `, median ${f(s.time)}s (target ${t.target}s)` : ''}` : 'not started';
    return `<a class="sk st-${s.status}" href="#/drill/${t.id}/${gi}" title="${name}: ${S.label}, ${detail}. Tap to drill." aria-label="${name}: ${S.label}, ${detail}. Drill this skill."><i aria-hidden="true">${S.icon}</i>${name}</a>`;
  }

  const topicCard = (t, m) => `
    <a class="card topic-card" href="#/topic/${t.id}">
      <h3>${t.name}</h3>
      <div class="small">${t.blurb}</div>
      <div class="bar"><i style="width:${Math.round(m.score * 100)}%"></i></div>
      <div class="meta"><span>${m.attempts ? `recent ${pctStr(m.recentAcc)}` : 'not started'}</span><span>${m.attempts} done</span></div>
    </a>`;

  function caseCard(c) {
    const p = caseProgress(c);
    return `
      <a class="card topic-card" href="#/case/${c.id}">
        <div class="small mono">${c.year}</div>
        <h3>${c.title}</h3>
        <div class="chips">${c.tags.map((t) => `<span class="chip">${t}</span>`).join('')}</div>
        <div class="meta" style="margin-top:10px"><span>${p.answered ? `${p.right}/${p.total} correct` : `${p.total} question${p.total > 1 ? 's' : ''}`}</span><span>${p.answered === p.total ? '✓ done' : ''}</span></div>
      </a>`;
  }

  // ---- the question card ----
  // Driven by `source()`, which returns { tag, p, record(ok), skill?, isReview? } or null when done.
  // Answer flow: verdict → "Next question" → coach diagnosis → worked solution, in that order,
  // so the way forward is never below a long explanation. On phones the keypad hides after
  // answering and the page scrolls to keep the result in view.
  // Socratic by default (socratic.js): a first wrong answer gets a question back and a second
  // try, "Show answer" first asks for a guess, and a miss ends with a note to your future self.
  // Only a right first attempt counts as right. `opts.plain` keeps timed and scored modes plain.
  function questionCard(box, source, onDone, opts = {}) {
    let solved = 0, right = 0, item, done = false, simToken = 0, shownAt = 0, run = 0;
    let probed = 0, firstSlip = null, askedGuess = false;
    const socratic = () => !opts.plain && !item.practiceOnly && QT.socratic && QT.socratic.enabled();
    const HINT = 'Decimal, fraction (5/36) or percent (13.9%)';

    box.innerHTML = `
      <div class="card qcard" id="qcard">
        <div class="q-top"><span class="tag" id="p-tag"></span><span class="q-score" id="s-count"></span></div>
        <div class="question" id="p-q"></div>
        <div id="p-hints"></div>
        <div id="p-socr" aria-live="polite"></div>
        <form class="answer-row" id="p-form">
          <input type="text" id="p-in" inputmode="decimal" autocomplete="off" placeholder="Your answer" aria-label="Your answer" aria-describedby="p-hint">
          <button id="p-btn">Check</button>
        </form>
        <div class="q-actions" id="p-actions">
          <span class="small" id="p-hint">${HINT}</span>
          <button type="button" class="link" id="p-skip">Show answer</button>
        </div>
        <div id="p-fb" aria-live="polite"></div>
      </div>`;

    const $ = (s) => box.querySelector(s);
    const $in = $('#p-in'), $fb = $('#p-fb'), $hint = $('#p-hint'), form = $('#p-form'), $actions = $('#p-actions'), card = $('#qcard'), $skip = $('#p-skip');
    // On touch screens the on-screen pad replaces the Check button (its ↵ key checks).
    const kp = QT.keypad.attach($actions, [$in], () => form.requestSubmit());
    if (kp) card.classList.add('has-keypad');

    // Scroll a node into view only if it's off-screen (the phone keypad pushes things down).
    const keepInView = (node) => {
      const r = node.getBoundingClientRect(), bottomBar = window.innerWidth <= 760 ? 80 : 0;
      if (r.top < 0 || r.top > window.innerHeight - bottomBar - 120) node.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    const hint = (msg, nudge) => {
      $hint.textContent = msg;
      $hint.classList.toggle('nudge', nudge);
    };

    let hintsUsed = () => 0;
    function next() {
      item = source();
      if (!item) return onDone && onDone(box, { solved, right });
      done = false;
      simToken++;
      $('#p-tag').textContent = item.tag;
      $('#p-q').innerHTML = item.p.q;
      $('#p-hints').innerHTML = hintBox(item.p.hints);
      probed = 0;
      firstSlip = null;
      askedGuess = false;
      $skip.textContent = 'Show answer';
      // A mistake coming back for review shows the note you left yourself last time.
      $('#p-socr').innerHTML = item.note ? `<div class="socratic"><b>Your note from last time:</b> ${esc(item.note)}</div>` : '';
      hintsUsed = wireHints($('#p-hints'), item.p.hints || []);
      $fb.innerHTML = '';
      $in.value = '';
      $in.disabled = false;
      $actions.hidden = false;
      hint(HINT, false);
      if (kp) kp.pad.hidden = false;
      $('#s-count').textContent = solved ? `${right}/${solved} correct` : '';
      shownAt = Date.now();
      if (solved) keepInView(card);
      if (!kp) $in.focus({ preventScroll: true });
    }

    // A first wrong answer: ask one question that points at the likely slip, and let them try again.
    function askBack(v) {
      const p = item.p;
      probed = 1;
      firstSlip = QT.coach.classify(v, p.a);
      if (!item.practiceOnly) QT.coach.logError(firstSlip, item.skill, item.tag);
      const topic = item.skill ? String(item.skill).split('.')[0] : null;
      $('#p-socr').innerHTML = `<div class="socratic"><b>Not yet. A question first:</b> ${esc(QT.socratic.probe(v, p, { topic, slip: firstSlip }))}<span class="small">Try again with that in mind, or show the answer.</span></div>`;
      $skip.textContent = 'Show answer';
      hint('Your second answer', false);
      $in.select();
      keepInView($('#p-socr'));
    }

    function reveal(ok, userVal) {
      const p = item.p, second = probed > 0;
      // Only a right first attempt counts as right; a second-try answer is recorded as a miss.
      const firstOk = ok && !second;
      done = true;
      solved++;
      if (firstOk) right++;
      run = firstOk ? run + 1 : 0;
      const nHints = hintsUsed() + probed;
      $('#p-hints').querySelector('.hint-btn')?.setAttribute('hidden', '');
      const fate = item.record(firstOk, nHints);
      if (item.skill) QT.coach.observe(item.skill, firstOk, Date.now() - shownAt);
      // practiceOnly items (arithmetic drills) don't feed the mistakes deck or the coach's habits,
      // which are about probability and statistics; they still get the diagnosis tip below.
      if (!firstOk && !item.isReview && !item.practiceOnly) QT.mistakes.add(item.tag, p); // comes back for spaced review
      // Diagnose what kind of mistake this was, so the advice is about the actual slip. A
      // second-try answer was diagnosed (and logged) at the first attempt.
      const errType = second ? (ok ? firstSlip : QT.coach.classify(userVal, p.a)) : ok ? null : QT.coach.classify(userVal, p.a);
      if (errType && !second && !item.practiceOnly) QT.coach.logError(errType, item.skill, item.tag);
      updateBadges();
      $in.disabled = true;
      $actions.hidden = true;
      if (kp) kp.pad.hidden = true; // nothing to type now; keeps the result on screen
      $('#s-count').textContent = `${right}/${solved} correct`;
      const nh = nHints - probed, hintNote = nh ? ` · with ${nh} hint${nh > 1 ? 's' : ''}` : '';
      const note = hintNote + (item.isReview ? (fate === 'mastered' ? ' · mastered, removed from your deck' : firstOk ? ` · ${fate}` : ' · back to tomorrow') : !firstOk && !item.practiceOnly ? ' · saved to review later' : '');
      // Ink stamps for milestones: a run of correct answers, or a mistake card mastered.
      const mark = fate === 'mastered' ? QT.flair.milestone('Mastered') : ok && (run === 3 || (run >= 5 && run % 5 === 0)) ? QT.flair.stamp(`${run} in a row`) : '';
      const head = ok && second
        ? `<div class="fb second">✓ Right on the second try: ${f(p.a)}<span class="fb-note">${note}</span></div>`
        : ok
        ? `<div class="fb ok">✓ Correct: ${f(p.a)}<span class="fb-note">${note}</span>${mark}</div>`
        : `<div class="fb bad">✗ ${userVal === undefined ? 'Answer' : `You said ${f(userVal)}. Answer`}: ${f(p.a)}<span class="fb-note">${note}</span></div>`;
      // A right second try fixed the slip already, so the coach's diagnosis is only for a miss.
      const E = errType && !ok && QT.coach.ERRORS[errType], sk = item.skill && QT.coach.parse(item.skill);
      const tip = E ? `<div class="coach-tip"><b>Coach · ${E.label}.</b> ${E.advice}${sk ? ` <a href="#/drill/${sk.topic.id}/${sk.gi}">Drill “${sk.name}” →</a>` : ''}</div>` : '';
      // After a miss, put the lesson in your own words; it's shown when the question comes back.
      const reflect = !firstOk && socratic() && (item.isReview || QT.mistakes.find(p))
        ? `<div class="reflect"><label for="p-note">${ok ? 'In a line: what tripped you up the first time?' : 'In a line: what will you do differently next time?'}</label><div class="row"><input type="text" id="p-note" maxlength="200" autocomplete="off" value="${esc(item.note || '')}"><span class="small" id="p-note-ok" aria-live="polite"></span></div></div>` : '';
      $('#p-socr').innerHTML = '';
      $fb.innerHTML = `${head}<button type="button" class="next-btn" id="p-next">Next question →</button>${tip}${reflect}
        <details class="solution-box" open><summary>Worked solution</summary><div class="solution">${p.sol}</div>
        ${p.sim ? `<div class="row" style="margin-top:10px"><button type="button" class="ghost" id="p-sim">Check by simulation</button></div><div class="sim-out" id="p-simout"></div>` : ''}</details>`;
      if (p.sim) $('#p-sim').addEventListener('click', runSim);
      $('#p-note')?.addEventListener('change', (e) => {
        QT.mistakes.note(p, e.target.value);
        $('#p-note-ok').textContent = e.target.value.trim() ? 'Saved to the card' : '';
      });
      const $next = $('#p-next');
      $next.addEventListener('click', next);
      $next.focus({ preventScroll: true }); // Enter goes to the next question
      keepInView($fb.firstElementChild);
    }

    function runSim() {
      const p = item.p, token = simToken, trials = p.trials || 100000, out = $('#p-simout');
      out.textContent = `Running ${trials.toLocaleString()} trials…`;
      setTimeout(() => {
        let sum = 0, used = 0;
        for (let i = 0; i < trials; i++) {
          const v = p.sim();
          if (v === null) continue;
          sum += v;
          used++;
        }
        if (token !== simToken) return;
        out.innerHTML = `Monte Carlo estimate: <b>${f(sum / used)}</b> from ${used.toLocaleString()} ${used < trials ? 'accepted ' : ''}trials (exact: ${f(p.a)})`;
      }, 20);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (done) return next();
      if (!$in.value.trim()) return hint('Type an answer first, or tap "Show answer".', true);
      const v = QT.parseAnswer($in.value);
      if (Number.isNaN(v)) return hint("Couldn't read that. Try 0.25, 1/4 or 25%.", true);
      const ok = item.p.ok ? item.p.ok(v) : QT.isCorrectFor(v, item.p); // `ok`: a custom check (e.g. 8.3 or 8.3%)
      if (!ok && !probed && socratic()) return askBack(v);
      reveal(ok, v);
    });
    // Ask for a guess before showing the answer: committing to an estimate is the habit to build.
    $skip.addEventListener('click', () => {
      if (!probed && !askedGuess && socratic()) {
        askedGuess = true;
        $('#p-socr').innerHTML = '<div class="socratic"><b>Before you look: what\'s your best guess?</b> A rough estimate counts. Committing to one is what interviewers look for, and checking it against the answer is how it sticks.</div>';
        $skip.textContent = 'Show answer anyway';
        if (!kp) $in.focus({ preventScroll: true });
        return;
      }
      reveal(false);
    });
    next();
  }

  QT.ui = { targetFirm, setTargetFirm, TRACKS, pctStr, esc, caseProgress, casesDone, bankProgress, bankDone, bankStatus, setBankMark, bankCounts, recordBank, hintBox, wireHints, updateBadges, STATUS, recCard, skillChip, topicCard, caseCard, questionCard };
})();
