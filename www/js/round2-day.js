// "On the day" modules for the Optiver interview 2 study guide: what to expect, how to run each
// hour, manner on Zoom, and tricky moments with model answers. Appended to QT.round2Guide.MODULES
// with part: 'day'. Facts about the format come from Optiver's invitation and its tips page; the
// rest is our advice and is labelled as such. The worked coding answer is run in CI
// (research/verify_round2.py, via tests/export-round2.js).
(function () {
  const G = QT.round2Guide;
  const DAY = [
    {
      id: 'expect', part: 'day', title: 'What to expect',
      why: 'Knowing the shape of each hour removes surprises, so your attention goes on the problem rather than on working out what is happening.',
      sections: [
        ['The format, from the invitation', `<ul>
          <li><b>Two interviews</b>, each about an hour, over Zoom.</li>
          <li><b>System design: a role-play.</b> You are the CTO of a startup trading company. The interviewer holds the requirements and gives them at the start or when you ask. It is up to you to ask the questions that lead to a working solution. No trading knowledge is required.</li>
          <li><b>Live coding: a practical trading problem</b>, in Python, C++ or Java, on the Optiver Assessment Platform. They are interested in how you approach it and how clearly you explain your thinking.</li></ul>
          <p class="small">Source: Optiver's invitation to this round. Optiver's tips page for software engineers adds: ask clarifying questions, explain your design choices, know the costs of your data structures, and know your fundamentals.</p>`],
        ['The system design hour, roughly', `<table class="hb-table">
          <tr><td>0–5 min</td><td>Introductions. The interviewer sets the scene: you are the CTO, here is the business and roughly what it wants.</td></tr>
          <tr><td>5–15 min</td><td>You ask questions; the interviewer answers from their sheet. Some answers only come if you ask.</td></tr>
          <tr><td>15–40 min</td><td>You propose a design, drawing or describing it as you go, and the interviewer probes choices: why this, what does it cost, how fast.</td></tr>
          <tr><td>40–55 min</td><td>Curveballs: something fails, the load grows, the budget shrinks, a new market is added.</td></tr>
          <tr><td>55–60 min</td><td>Your questions for them.</td></tr></table>
          <p class="small">The timings are our estimate for a one-hour role-play, not Optiver's. Candidate reports describe prompts like an Amsterdam firm that needs to trade on the Frankfurt exchange, prices from several exchanges, or a trading app across two offices, with follow-ups on hardware, latency, bandwidth, cost, failures and concurrency.</p>`],
        ['The live coding hour, roughly', `<table class="hb-table">
          <tr><td>0–5 min</td><td>Introductions and the problem statement: typically a class that handles a stream of trading events (orders, fills, prices).</td></tr>
          <tr><td>5–10 min</td><td>You clarify inputs, outputs and edge cases, and agree an approach before typing.</td></tr>
          <tr><td>10–50 min</td><td>You build it in parts. Each time one works, the interviewer adds a requirement.</td></tr>
          <tr><td>50–60 min</td><td>Testing, complexity, "what would you change for production?", your questions.</td></tr></table>
          <p class="small">Again our estimate. Reports and prep sites point to problems such as an order book with limit, market and cancel orders, positions and P&amp;L from fills, or risk checks. The parts build on each other, so clean code in part 1 pays off in part 3.</p>`],
        ['What they are judging', `<p>Putting the invitation and the tips page together, expect them to notice:</p>
          <ul><li><b>Questions before answers</b>: in the role-play, asking is literally the task.</li>
          <li><b>Reasoning out loud</b>: why this structure, this protocol, this trade-off.</li>
          <li><b>Numbers</b>: rates, sizes, latencies and costs used to make decisions.</li>
          <li><b>Working code that stays clean</b> as requirements change, with sensible tests.</li>
          <li><b>How you take input</b>: hints, pushback and new requirements.</li></ul>`],
        ['Before the day', `<ul><li>Test Zoom with your camera, microphone and screen share. Use a headset if your room echoes.</li>
          <li>If the invitation includes a link or practice environment for the assessment platform, try it. If not, ask the recruiter what the editor supports (running code, tests, autocomplete), so nothing surprises you.</li>
          <li>Have water, paper and a pen ready. For the role-play, decide how you'll draw: a shared whiteboard if they offer one, otherwise describe boxes and arrows clearly, or sketch on paper and hold it up.</li>
          <li>Pick your language now (Python is fine) and warm up with one of the live coding mocks on the morning of the interview, not a new topic.</li></ul>`],
        ['After each interview', `<p>Write down within the hour what you were asked and how you answered: it helps if there's another round, and the <a href="#/stories">Stories</a> page is a good place for it. Don't judge an interview by how it felt. Interviewers push on good answers too, because that's how they find your limits.</p>`],
      ],
      say: ['"Before I start designing, can I ask a few questions about what the business needs?"', '"Let me check I\'ve understood the problem: ... Is that right?"'],
      checks: [
        { id: 'ex-1', q: 'The role-play starts: "You\'re the CTO of a new trading firm. Design our trading system." What should your first move be?', opts: [['Restate the goal and start asking about the business: what we trade, where, how fast, how much'], ['Draw the standard trading architecture straight away, then adjust it as they react', 'Without requirements you might design the wrong system; asking is the task.'], ['Ask the interviewer what kind of diagram they would like you to draw first', 'You\'re the CTO: lead, by asking about the business, not about the interview.'], ['Explain the low-latency techniques you know, to show you understand trading systems', 'Knowledge without requirements doesn\'t show judgement.']], sol: 'The interviewer holds the requirements and many only come out if you ask. Restating and asking first is what the role-play is testing.' },
        { id: 'ex-2', q: 'In the live coding, part 1 works and the interviewer adds a requirement. What does that usually mean?', opts: [['Normal progress: the problem is built in parts, so extend your code to handle it'], ['Part 1 was wrong in some way, and the new requirement is a hint about it', 'New requirements are how these problems are structured.'], ['You should rewrite from scratch, since the original design clearly didn\'t foresee it', 'Extending clean code is what they want to see.'], ['You are running out of time, so they are moving you on to the last part', 'It says nothing about time.']], sol: 'These problems grow requirement by requirement. Code that is easy to extend makes later parts quick.' },
        { id: 'ex-3', q: 'Which of these does the invitation say is needed for the system design interview?', opts: [['No trading knowledge: the interviewer has the requirements'], ['Working knowledge of exchange protocols such as FIX and ITCH', 'Helpful context, but the invitation says no trading knowledge is required.'], ['Experience building a trading system', 'Not required.'], ['A prepared architecture diagram', 'You design it live, from the requirements you uncover.']], sol: 'It is a reasoning and questioning exercise. Knowing how trading systems look helps you ask good questions, but it is not required.' },
      ],
      leetcode: [],
      links: [['Interview 2 overview', '#/code/round2'], ['Stories', '#/stories']],
      devbook: [],
    },
    {
      id: 'design-hour', part: 'day', title: 'The system design hour: a model run',
      why: 'One complete, good role-play, with what was said at each stage and why it works, is the clearest picture of what to aim for.',
      sections: [
        ['The prompt', `<p><i>"You're the CTO of a small trading firm in Amsterdam. We want to start trading equity futures on Eurex, in Frankfurt. Design the system."</i></p>
          <p class="small">This is close to the most-reported prompt. Try the full role-play yourself first (<a href="#/code/design/sd-frankfurt">Trading BMW in Frankfurt</a>), then read this.</p>`],
        ['1. Restate and set up (1 minute)', `<p><b>You:</b> "So we're a small Amsterdam firm, and we want to trade futures on Eurex in Frankfurt, which means market data in, decisions, orders out, and everything around that: risk, monitoring, records. Before I design anything, I'd like to understand the business. Is it OK if I ask a few questions first?"</p>
          <p class="small"><b>Why it works:</b> it shows you understand the scope in one sentence and you take control of the hour.</p>`],
        ['2. Ask, in groups (about 10 minutes)', `<p>Ask a few at a time, grouped, and write the answers down. Sample exchange (the interviewer's answers are invented for this example):</p>
          <ul><li><b>Strategy and speed.</b> "Is the trading automated or manual? Do we compete on speed?" <i>Automated market making; yes, speed matters but we're not the fastest in the world.</i></li>
          <li><b>Scale.</b> "How many instruments, and roughly how many market data updates and orders a second, normally and at peak?" <i>About 200 futures; 20,000 updates a second at peak; a few hundred orders a second.</i></li>
          <li><b>Money and safety.</b> "What happens if something goes wrong: are there limits we must enforce, or rules like a kill switch?" <i>The exchange requires risk controls; we want position limits and a kill switch.</i></li>
          <li><b>Constraints.</b> "Budget and team size? Timeline?" <i>Five engineers, a modest budget, live in six months.</i></li>
          <li><b>Future.</b> "Will we add more exchanges later?" <i>Probably.</i></li></ul>
          <p><b>Then play it back:</b> "So: automated market making on about 200 futures, speed matters but isn't everything, 20,000 updates a second at peak, a few hundred orders a second, strict risk limits and a kill switch, small team, six months, more exchanges later. Is that right?"</p>
          <p class="small"><b>Why it works:</b> each question changes the design. Playing it back catches misunderstandings early and shows you were listening.</p>`],
        ['3. Do the numbers (2 minutes)', `<ul><li><b>Bandwidth:</b> 20,000 updates/s × about 100 bytes ≈ 2 MB/s ≈ 16 Mb/s. Small: any link handles it, so bandwidth doesn't drive the design.</li>
          <li><b>Latency:</b> Amsterdam to Frankfurt is about 360 km in a straight line, so roughly 2 ms one way by fibre at 5 µs/km, more by the real route. A colocated server sees the exchange in tens of microseconds.</li>
          <li><b>Conclusion, out loud:</b> "If we compete on speed at all, 2 ms each way from Amsterdam loses to anyone colocated, so the trading servers go in Frankfurt, near Eurex. Amsterdam keeps the people, monitoring and research."</li></ul>
          <p class="small"><b>Why it works:</b> the numbers turn an opinion ("colocate") into a decision you can defend.</p>`],
        ['4. Propose a simple design (15 minutes)', `<p>Describe the flow left to right, naming each box's job:</p>
          <ol><li><b>Feed handler</b> (Frankfurt): receives Eurex market data (multicast), checks sequence numbers, builds the order books in memory.</li>
          <li><b>Strategy</b>: reads the books, decides quotes.</li>
          <li><b>Risk gate</b>: checks every order against position, size and rate limits before it leaves; holds the kill switch.</li>
          <li><b>Order gateway</b>: one session to the exchange, tracks every order by our own id through its states.</li>
          <li><b>Execution reports</b> flow back to positions and P&amp;L, and into the risk gate.</li>
          <li><b>Off the fast path</b>: an asynchronous recorder (every message, for replay and the regulator), monitoring and alerts, and a trader screen in Amsterdam fed with conflated updates a few times a second.</li></ol>
          <p>"For six months and five engineers I'd keep the fast path as one process per strategy on a colocated server, with in-memory state and a single writer, and put everything else on separate machines, so a slow screen can never slow trading."</p>
          <p class="small"><b>Why it works:</b> a simple version first, built from the requirements, with the fast and slow paths kept apart. Mentioning the team and timeline shows the design fits the business.</p>`],
        ['5. Go deep where it matters (10 minutes)', `<p>Pick the parts that carry risk, and explain them before you are asked:</p>
          <ul><li><b>Gaps in market data:</b> "If a sequence number is skipped, the book may be wrong. Stop quoting that instrument, recover the missing messages or a snapshot, then resume."</li>
          <li><b>Order state:</b> "Messages cross: a cancel can arrive after a fill. So an order isn't cancelled until the exchange confirms it, and the risk gate counts what could still fill."</li>
          <li><b>Kill switch:</b> "A manual button and automatic triggers (loss, rate, a stale feed), and cancel-on-disconnect at the exchange as the last line."</li></ul>`],
        ['6. Handle the curveballs (15 minutes)', `<ul><li><i>"The Frankfurt server dies."</i> "Cancel-on-disconnect pulls our quotes. A standby takes over from the recorded state and reconciles positions with the exchange's records before trading again. Nothing restarts trading automatically without a check."</li>
          <li><i>"Volume triples at the open."</i> "60,000 updates a second is still small for one feed handler. I'd measure where time goes, and only then split instruments across cores."</li>
          <li><i>"We need to halve the cost."</i> "Keep the colocated trading servers, because that's what earns money; cut the standby to cold, and put monitoring and research in the cloud."</li></ul>
          <p class="small"><b>Why it works:</b> for every failure, say what detects it, what happens automatically, and what a person decides.</p>`],
        ['7. Close (2 minutes)', `<p>"To sum up: colocated trading in Frankfurt with a single-writer fast path and a risk gate, everything slow in Amsterdam, recovery built around sequence numbers and order state. With more time I'd add a second exchange behind the same gateway interface and look at kernel-bypass networking once we've measured. Does that cover what you were looking for?"</p>`],
      ],
      say: ['"Each of these questions changes the design, so I\'d like to ask them before drawing anything."', '"The numbers say bandwidth is small and distance is what matters, so let\'s colocate."', '"For each failure: what detects it, what happens automatically, what a person decides."'],
      checks: [
        { id: 'dh-1', q: 'You\'ve asked six questions. What should you do before you start designing?', opts: [['Play the requirements back in one or two sentences and check them'], ['Keep asking questions until nothing about the system is left unclear', 'You\'ll never have everything; enough to start is enough. More can come later.'], ['Start drawing straight away, since you have enough to begin', 'A quick playback catches misunderstandings cheaply.'], ['Ask the interviewer which design they have in mind', 'You\'re leading the design.']], sol: 'A playback confirms you heard right, shows you were listening, and gives you a checklist for the design.' },
        { id: 'dh-2', q: 'The interviewer asks why the trading servers are in Frankfurt. Which answer is strongest?', opts: [['"About 2 ms each way from Amsterdam versus microseconds colocated; if speed matters, that gap decides it"'], ['"Because that\'s where serious trading firms put their servers, so it\'s the standard choice"', 'Convention isn\'t a reason; numbers are.'], ['"To be close to the exchange, which is always better for a trading system"', 'True, but say why it matters with numbers.'], ['"Bandwidth is cheaper and more plentiful in Frankfurt than over a link from Amsterdam"', 'Bandwidth is tiny here; latency is the reason.']], sol: 'Tie each decision to a number from the requirements.' },
        { id: 'dh-3', q: '"Our exchange connection drops." Which answer covers what interviewers look for?', opts: [['Cancel-on-disconnect pulls our orders; we stop, reconnect, reconcile with the exchange, and a person approves restarting'], ['"We reconnect automatically and carry on trading as before, since the exchange will have kept our orders safe"', 'Carrying on without reconciling risks trading on wrong positions.'], ['"That shouldn\'t happen: we\'d pay for redundant lines so the connection never drops"', 'Everything fails eventually; the question is what you do when it does.'], ['"We\'d page the on-call engineer, who logs in, checks what happened and restarts it"', 'A person is part of it, but what happens automatically first?']], sol: 'Detect, act automatically to limit risk, recover state, and let a person decide to resume.' },
      ],
      leetcode: [],
      links: [['Role-play: Trading BMW in Frankfurt', '#/code/design/sd-frankfurt'], ['All role-plays', '#/code/round2']],
      devbook: [],
    },
    {
      id: 'coding-hour', part: 'day', title: 'The live coding hour: a model run',
      why: 'Seeing a whole part done well, from questions to tested code to the next requirement, shows what "clear and concise" looks like in practice.',
      sections: [
        ['The problem', `<p><i>"Write a class that receives trades: <code>on_trade(t, symbol, qty, price)</code>. Part 1: <code>vwap(symbol)</code>, the volume-weighted average price of all trades so far. Part 2: <code>recent_vwap(t, symbol)</code>, the same over the last 60 seconds."</i></p>
          <p class="small">Our own example, in the style of the reported problems. It is not one of the mocks, so you can still do those cold.</p>`],
        ['1. Clarify (3 minutes)', `<ul><li>"Are prices integers, say in cents or ticks? I'd like to keep sums exact." <i>Yes, integer ticks.</i></li>
          <li>"Can quantity be zero or negative?" <i>No: positive. Reject bad input.</i></li>
          <li>"What should vwap return for a symbol with no trades?" <i>None.</i></li>
          <li>"Do calls come in time order?" <i>Yes, t never decreases.</i></li>
          <li>"For 'the last 60 seconds' at time t, is a trade at exactly t − 60 in or out?" <i>Out.</i></li></ul>
          <p class="small"><b>Why it works:</b> each question fixes a real ambiguity, and the time-order answer is what makes part 2 efficient.</p>`],
        ['2. Say the approach, then code (part 1)', `<p><b>You:</b> "VWAP is total notional over total quantity, so per symbol I'll keep a running quantity and notional. That's O(1) per trade and per query. For part 2 I'll need the trades themselves, so I'll keep them in a deque per symbol from the start."</p>`],
        ['3. Part 2: a sliding window', `<p><b>You:</b> "Trades arrive in time order, so the oldest are at the front of the deque. On a query I pop the ones that have left the window and subtract them from running sums. Each trade is pushed once and popped once, so it's O(1) amortised."</p>
          <pre class="sc-code"><code>from collections import deque


class TradeStats:
    """VWAP per symbol, overall and over the last window seconds."""

    def __init__(self, window=60):
        self.window = window
        self.total = {}   # symbol -> [qty, notional], all trades
        self.recent = {}  # symbol -> deque of (t, qty, price)
        self.sums = {}    # symbol -> [qty, notional] over the deque

    def on_trade(self, t, symbol, qty, price):
        if qty &lt;= 0 or price &lt;= 0:
            raise ValueError("qty and price must be positive")
        for book in (self.total, self.sums):
            s = book.setdefault(symbol, [0, 0])
            s[0] += qty
            s[1] += qty * price
        self.recent.setdefault(symbol, deque()).append((t, qty, price))

    def vwap(self, symbol):
        qty, notional = self.total.get(symbol, (0, 0))
        return notional / qty if qty else None

    def recent_vwap(self, t, symbol):
        q = self.recent.get(symbol)
        if not q:
            return None
        s = self.sums[symbol]
        while q and q[0][0] &lt;= t - self.window:
            _, qty, price = q.popleft()
            s[0] -= qty
            s[1] -= qty * price
        return s[1] / s[0] if s[0] else None</code></pre>`],
        ['4. Test out loud', `<p><b>You:</b> "Let me check it by hand. Trades at t = 0 (100 at 600) and t = 30 (300 at 604)."</p>
          <ul><li>vwap = (60,000 + 181,200)/400 = <b>603</b>.</li>
          <li>recent_vwap at t = 59: both trades are in, so 603.</li>
          <li>recent_vwap at t = 60: the trade at 0 leaves (the boundary we agreed), so 604.</li>
          <li>recent_vwap at t = 95: both have left, so None.</li>
          <li>An unknown symbol gives None; a zero quantity raises.</li></ul>
          <p class="small"><b>Why it works:</b> small numbers you can do in your head, plus the boundary and the empty cases, which are where bugs live.</p>`],
        ['5. The next requirement', `<p><i>"Now we also need the symbol with the highest volume in the last 60 seconds."</i></p>
          <p><b>You:</b> "The simplest correct version scans the symbols' windowed quantities: O(number of symbols) per query, fine for a few hundred symbols. If it needs to be faster, a heap of (−volume, symbol) with lazy updates, or a sorted structure, makes it O(log n). Which matters more here, simplicity or query speed?"</p>
          <p class="small"><b>Why it works:</b> a correct simple answer first, the cost stated, the faster option named, and a question that lets the interviewer steer.</p>`],
        ['6. Production questions to expect', `<ul><li><b>Memory:</b> "Each symbol's deque holds at most a minute of trades; quiet symbols keep their last minute until queried. A periodic sweep would trim them."</li>
          <li><b>Precision:</b> "Integer ticks keep the running sums exact. With floats, repeated add and subtract would drift."</li>
          <li><b>Concurrency:</b> "As written, one thread. If several threads called it, I'd shard by symbol so each symbol has one writer, rather than locking everything."</li></ul>`],
      ],
      say: ['"Let me confirm the inputs and edge cases before I write anything."', '"Each trade is pushed once and popped once, so this is O(1) amortised."', '"Here is the simple version; if it needs to be faster, I\'d use a heap. Which matters more here?"'],
      checks: [
        { id: 'ch-1', q: 'Why did the clarifying question "do calls come in time order?" matter?', opts: [['It means the oldest trades are always at the front, so a deque gives O(1) amortised expiry'], ['It doesn\'t matter for correctness or speed; it only affects how tests are written', 'Without time order a deque doesn\'t work; you\'d need a heap or a sorted structure.'], ['It decides whether prices can be stored as floats or need integer ticks', 'That was the integer-ticks question.'], ['It only affects the output format, since results are reported in time order', 'It decides the data structure.']], sol: 'Time order is what makes the sliding-window deque correct and fast.' },
        { id: 'ch-2', q: 'A test fails and you can\'t see why. What do you do?', opts: [['Say what you expected and what you got, then trace the smallest failing case by hand, out loud'], ['Try small changes to the condition until the test passes, then tidy the code up once it\'s working', 'Random edits waste time and look bad.'], ['Go quiet and reread the code carefully, so you don\'t distract the interviewer', 'Keep narrating: the interviewer may help, and they want to see how you debug.'], ['Ask the interviewer to point to the bug, so you don\'t waste the remaining time', 'Ask a focused question if needed, but show your own method first.']], sol: 'Debugging out loud on the smallest case shows method, and often the interviewer will nudge you.' },
        { id: 'ch-3', q: 'Ten minutes left, part 3 half done. Best move?', opts: [['Say where you are, get the simplest version working, and describe what you would do with more time'], ['Keep coding silently to the end, so as much of part 3 as possible is written', 'They need to hear your plan and see something working.'], ['Go back and tidy part 1, so at least the finished code looks professional', 'Finish the asked-for part first.'], ['Stop and apologise for not finishing, then ask how you could have been faster', 'Working code plus a clear plan is much better.']], sol: 'Something working plus a clear description of the rest beats an unfinished perfect version.' },
      ],
      leetcode: [[1146, 'Snapshot Array', 'snapshot-array', 'Medium', 'State that changes over time, queried at points'], [2034, 'Stock Price Fluctuation', 'stock-price-fluctuation', 'Medium', 'Prices that get corrected, with max and min']],
      links: [['Live coding mock: positions', '#/code/round2/live/positions'], ['Live coding mock: risk gate', '#/code/round2/live/risk'], ['LeetCode: build a system', '#/code/round2/leetcode']],
      devbook: ['dsa-window'],
      code: [`s = TradeStats(60)
s.on_trade(0, "ASML", 100, 600)
s.on_trade(30, "ASML", 300, 604)
assert s.vwap("ASML") == 603
assert s.recent_vwap(59, "ASML") == 603
assert s.recent_vwap(60, "ASML") == 604
assert s.recent_vwap(95, "ASML") is None
assert s.vwap("ASML") == 603
assert s.vwap("NONE") is None and s.recent_vwap(0, "NONE") is None
try:
    s.on_trade(96, "ASML", 0, 600)
    raise AssertionError("zero quantity should raise")
except ValueError:
    pass
s.on_trade(100, "SHEL", 10, 2000)
s.on_trade(130, "SHEL", 30, 2004)
assert s.recent_vwap(130, "SHEL") == (10 * 2000 + 30 * 2004) / 40
assert s.recent_vwap(170, "SHEL") == 2004`],
    },
    {
      id: 'manner', part: 'day', title: 'Manner on Zoom: how to come across',
      why: 'Two candidates with the same ideas can leave very different impressions. Most of the difference is how clearly and calmly the ideas come across.',
      sections: [
        ['Set-up and presence', `<ul><li>Camera at eye level, face lit from the front, plain background. Look at the camera when you make an important point, not at your own video.</li>
          <li>A headset or earphones with a microphone avoid echo and the "sorry, you cut out" loop.</li>
          <li>Close notifications. Keep paper and a pen for numbers and requirements.</li>
          <li>Sit up, smile at the start, and use the interviewer's name once or twice.</li></ul>`],
        ['Voice and pace', `<ul><li>Slow down: nerves speed you up, and Zoom adds lag. Pause after each point.</li>
          <li><b>Signpost</b>: "Three things matter here: latency, failures and cost. Starting with latency…" It makes you easy to follow.</li>
          <li>Short sentences. Say the conclusion first, then the reason.</li></ul>`],
        ['Thinking aloud without rambling', `<ul><li>Narrate decisions, not keystrokes: "I'll use a dict keyed by order id because cancels look up by id", not "now I'm typing a for loop".</li>
          <li>It is fine to ask for time: "Give me thirty seconds to think about the failure cases." Then actually think, and come back with a structure.</li>
          <li>After a long explanation, check in: "Does that make sense, or shall I go deeper anywhere?"</li></ul>`],
        ['When you\'re stuck or wrong', `<ul><li><b>Stuck:</b> say what you've tried and what's blocking you, then try a smaller case or a brute-force version. "The slow way is to scan everything each time; let me get that working and then speed it up."</li>
          <li><b>Don't know something:</b> say so, then reason. "I haven't used kernel bypass myself, but I understand it skips the operating system's network stack, which saves microseconds per message, so I'd consider it once we've measured."</li>
          <li><b>Made a mistake:</b> name it and fix it calmly. "Ah, that double-counts the cancel. Let me fix it." Owning mistakes reads as maturity.</li></ul>`],
        ['Taking hints and pushback', `<ul><li>A hint is information, not a judgement: take it, say thank you, and say how it changes your approach.</li>
          <li>Pushback is often a probe. If your choice was reasoned, defend it briefly with the reason, and show you've heard theirs: "That's fair if latency is critical. Here it's a few hundred orders a second, so I chose simplicity, but I'd switch if that changes."</li>
          <li>Never argue to win. Agree on the trade-off and move on.</li></ul>`],
        ['Things to avoid', `<ul><li>Going silent for more than about 20 seconds without saying why.</li>
          <li>Coding before agreeing the approach.</li>
          <li>Buzzwords without reasons ("microservices", "Kafka") or claiming experience you don't have.</li>
          <li>Over-engineering the first version.</li>
          <li>Talking over the interviewer: Zoom lag makes this easy. Pause before answering.</li></ul>`],
        ['Ending well', `<p>Have two questions ready for each interviewer, for example:</p>
          <ul><li>"How do you test a change to the trading path before it goes live?"</li>
          <li>"What did last year's interns build, and how did it get used?"</li>
          <li>"What's the hardest reliability problem your team has dealt with recently?"</li></ul>
          <p>Then thank them by name. Ask something you're genuinely curious about: a real follow-up from the conversation beats any prepared line.</p>`],
      ],
      say: ['"Give me thirty seconds to think about the failure cases."', '"I haven\'t used that myself, but here\'s how I\'d reason about it…"', '"That\'s a good point; it changes my choice here because…"'],
      checks: [
        { id: 'mn-1', q: 'The interviewer suggests a different data structure from the one you picked. Best response?', opts: [['Consider it out loud: say what it would gain and cost against your choice, then decide'], ['Switch to their suggestion immediately, since they clearly know what they\'re looking for in this answer', 'It may be a probe; show your reasoning.'], ['Defend your choice firmly, since changing your mind could look indecisive', 'Listen first; they may know something you don\'t.'], ['Ask them which one they would like you to use, and implement that', 'Show judgement before deferring.']], sol: 'Weigh the suggestion with reasons. Whatever you decide, the reasoning is what they\'re judging.' },
        { id: 'mn-2', q: 'You\'re asked about a technology you\'ve never used. What do you say?', opts: [['Say you haven\'t used it, then reason about what it does and when you\'d use it'], ['Say you have used it a little, then describe it as well as you can', 'Follow-up questions expose it quickly; honesty plus reasoning is stronger.'], ['Say "I don\'t know that one" and wait for the next question', 'Show how you reason about it.'], ['Move the conversation on to a similar technology you know well', 'Avoiding the question looks worse than not knowing.']], sol: 'Honesty plus reasoning is exactly what a good engineer does with unfamiliar tools.' },
        { id: 'mn-3', q: 'You need a moment to think during the role-play. What should you do?', opts: [['Ask for it: "Give me thirty seconds to think through the failure cases"'], ['Keep talking through whatever comes to mind, so that there\'s never any silence', 'Unstructured talk is harder to follow than a short pause.'], ['Go quiet and think, then answer when you\'re ready', 'On Zoom, silence can look like the connection dropped.'], ['Move on to another part of the design and come back to it later', 'Come back with a structured answer instead.']], sol: 'Asking for a short pause is normal and comes across as calm and organised.' },
      ],
      leetcode: [],
      links: [['Think aloud practice', '#/talk'], ['Stories', '#/stories']],
      devbook: [],
    },
    {
      id: 'moments', part: 'day', title: 'Tricky moments: model answers',
      why: 'The same few awkward moments come up again and again. Having a good answer ready for each turns a wobble into a strong moment.',
      sections: [
        ['"Just design it however you think best."', `<p><b>Weak:</b> starting to draw boxes. <b>Strong:</b> "Happy to. To make good choices I need to know a few things: what we trade, how fast we need to be, how much volume, and what the budget is. If you'd rather I assume, I'll say my assumptions out loud and we can adjust."</p>`],
        ['A number that breaks your design', `<p><i>"Actually, it's a million updates a second."</i> <b>Strong:</b> "That changes things. A million 100-byte messages is about 800 Mb/s, so the network card and the feed handler become the bottleneck. I'd split instruments across several feed handlers on separate cores and make sure the strategy only subscribes to what it needs."</p>`],
        ['"Why not just use a database here?"', `<p><b>Strong:</b> "On the trading path every update would wait for a write, which costs milliseconds and varies a lot. State lives in memory with one writer; a database is right for the slow side, such as end-of-day positions and reporting, fed from the recorder."</p>`],
        ['"Why not use Kafka (or another message broker)?"', `<p><b>Strong:</b> "Each hop through a broker adds latency and a component that can fail. For the fast path I'd connect components directly, or use shared memory on one machine. For monitoring, the recorder and the screens, a broker is a good fit."</p>`],
        ['"What if your process crashes in the middle of the day?"', `<p><b>Strong:</b> "Cancel-on-disconnect removes our orders at the exchange. On restart we rebuild state from the recorded messages, then reconcile orders and positions with the exchange's own records before quoting again, and a person approves the restart."</p>`],
        ['"The budget is halved."', `<p><b>Strong:</b> "I'd protect what earns money, the colocated trading servers, and cut elsewhere: a cold standby instead of a hot one, monitoring and research in the cloud, and fewer environments. Here's the risk each cut adds…"</p>`],
        ['Live coding: a new requirement doesn\'t fit your structure', `<p><b>Strong:</b> "My dict keyed by symbol doesn't support 'top 3 by volume' directly. Two options: scan on each query, O(n), simple; or keep a heap, O(log n) per update. For a few hundred symbols I'd scan. Shall I?" Then refactor in small steps, re-running your earlier tests.</p>`],
        ['Live coding: "What\'s the complexity?" and it\'s worse than you thought', `<p><b>Strong:</b> "Looking again, the filter inside the loop makes it O(n²), not O(n). Keeping a running total instead makes it O(n); let me change that." Spotting it yourself counts for a lot.</p>`],
        ['The interviewer gives you nothing', `<p>If answers are short and neutral, that is usually just their style. Keep leading: state assumptions, check in ("I'll assume a few hundred orders a second unless you'd like otherwise") and keep the structure.</p>`],
        ['"Do you have any questions for us?"', `<p><b>Weak:</b> "No, I think you covered everything." <b>Strong:</b> one question from the conversation ("You mentioned recovery from gaps: how do you test that?") and one about the role ("What would an intern on this team work on?").</p>`],
      ],
      say: ['"That changes things. Here\'s how I\'d adapt…"', '"I\'d protect what earns money and cut elsewhere."', '"Looking again, that\'s O(n²); here\'s the fix."'],
      checks: [
        { id: 'tm-1', q: '"Why not just use a database for positions?" Strongest reply?', opts: [['Database writes on the trading path add milliseconds and jitter, so positions live in memory; reports use a database'], ['"Databases are too slow for trading, so a trading firm should avoid them entirely in its systems"', 'Too vague: say why and what you\'d do instead.'], ['"Good idea: a database gives us durable positions and queries, so let\'s put positions there"', 'It may be a probe; give your reasoning.'], ['"We could use an in-memory database instead, which gives us both the speed of memory and the convenience of SQL"', 'Possible, but explain the trade-off rather than swapping one box for another.']], sol: 'Name the cost, say where state lives instead, and where a database does fit.' },
        { id: 'tm-2', q: 'Halfway through the role-play the interviewer says the volume is ten times higher. What do you do?', opts: [['Redo the numbers out loud and say which parts of the design change'], ['Say your design already handles it, since it was built from the start to scale', 'Show it with numbers rather than asserting it.'], ['Restart the whole design from the beginning with the new volume', 'Usually only some parts change; say which.'], ['Ask why they didn\'t mention the real volume earlier on', 'New information is part of the exercise.']], sol: 'New constraints are expected: recompute and adapt the parts that are affected.' },
      ],
      leetcode: [],
      links: [['Role-plays', '#/code/round2'], ['Design discussions', '#/code/design']],
      devbook: [],
    },
  ];
  G.MODULES.push(...DAY);
  for (const m of DAY) G.byId[m.id] = m;
})();
