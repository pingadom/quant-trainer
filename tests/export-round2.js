// Prints the interview 2 study guide's numeric self-checks for research/verify_round2.py:
//   node tests/export-round2.js > r2.json && python research/verify_round2.py r2.json
const { loadQT } = require('./load-qt');

const { QT } = loadQT();
const checks = QT.round2Guide.MODULES.flatMap((m) => m.checks.filter((c) => !c.opts).map(({ id, a, tol }) => ({ id, a, tol })));
// Worked code in a module (<pre class="sc-code">) runs against that module's `code` tests.
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const code = QT.round2Guide.MODULES.filter((m) => m.code).map((m) => ({
  id: m.id,
  blocks: m.sections.flatMap(([, html]) => [...html.matchAll(/<pre class="sc-code"><code>([\s\S]*?)<\/code><\/pre>/g)].map((x) => unescape(x[1]))),
  tests: m.code,
}));
process.stdout.write(JSON.stringify({ checks, code }));
