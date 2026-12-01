// Design discussions for software engineering technical interviews. Optiver's advice for its SWE
// interviews (21 March 2025, linked below) says the interview should feel like solving a problem
// with a colleague: ask about load, latency and edge cases first, choose data structures and say
// what they cost, explain how they work inside, and revise when the interviewer pushes back. These
// problems aren't graded by tests; each walks through that conversation. Our own problems and
// model answers. Python is the language for the sketches.
(function () {
  const GUIDE = ['Optiver: interview tips for software engineers (the firm\'s own advice, March 2025)', 'https://www.optiver.com/join-us/stories/optiver-interview-tips-for-software-engineers/'];

  // Candidate reports of Optiver's software engineering intern system design interviews.
  const REPORTS = ['Candidate reports of Optiver SWE intern system design interviews, 2020–2026 (FastPrep collection)', 'https://www.fastprep.io/experience/2020-2026-optiver-swe-intern-system-design-interviews-15-experiences-e2q46vdzda'];

  // Our own non-trading scenarios: Optiver's invitation says no trading knowledge is required.
  const OURS = ['Our own scenarios, outside trading: Optiver\'s invitation says the role-play needs no trading knowledge', REPORTS[1]];

  // The system design role-play is scored differently: you drive the requirements, as the CTO.
  const SYS_RUBRIC = [
    'Drove the requirements: users, volumes, latency and the cost of failure, before designing',
    'Stated assumptions and did the back-of-envelope numbers',
    'Clear components and data flow, with a diagram',
    'Separated the critical path (what must be fast or exactly right) from everything else',
    'Handled failures: disconnects, lost data, crashes, bugs, and a safe way to stop',
    'Explained trade-offs (cost, complexity, speed) and adapted when pushed',
  ];

  // Rubric: scored 1–3 each after a run, saved locally.
  const RUBRIC = [
    'Clarified load, latency and edge cases before designing',
    'Chose data structures and stated what each operation costs',
    'Explained how the structures work inside when asked',
    'Engaged with the pushbacks and revised the design',
    'Communicated clearly: thought aloud, used a diagram',
    'Tested edge cases, or said how you would',
  ];

  const PROBLEMS = [
    {
      id: 'd-order-book', title: 'Order book data structures', src: GUIDE,
      prompt: 'Design the data structures for a limit order book for one instrument. We need to add orders, cancel them, match incoming orders, and read the best bid and offer.',
      clarify: [
        ['Which order types: limit only, or also cancel, modify and market orders?', 'Limit orders and cancels to start with. We may ask about modify later.', true],
        ['Are prices integer ticks or floating point?', 'Integer ticks. (If they were floats, convert to ticks: never compare floating-point prices for equality.)', true],
        ['What message rate and latency are we designing for?', 'Tens of thousands of messages a second, and each should be handled in microseconds, not milliseconds.', true],
        ['Which queries matter: just the top of the book, or the full depth?', 'Top of book on every update; full depth occasionally.', true],
        ['How many price levels are usually live, and where does activity happen?', 'Hundreds of levels, but most adds and cancels happen within a few ticks of the best price.', true],
        ['One instrument, or many?', 'One for now. Mention how you would scale to many.', false],
        ['What should happen to an order whose id we\'ve seen before?', 'Ids are unique; you may assume it never happens, but say how you\'d check.', false],
      ],
      stages: [
        { ask: 'What does each side of the book need to support, and what structure do you use for one price level?',
          hints: ['Within a price, orders fill oldest first.', 'Which structure gives O(1) at both ends?'],
          good: ['Time priority within a level means a FIFO queue: <code>collections.deque</code> of orders.', 'Each side: <code>dict[price] → deque</code>, so finding a level is O(1).', 'Remember the total quantity per level if depth queries matter.'] },
        { ask: 'How do you find the best price quickly as levels appear and empty?',
          hints: ['You need the max of the bids and the min of the asks, under inserts and deletes.', 'heapq has no delete. What do you do instead?'],
          good: ['A heap of prices per side (negated for bids), with <b>lazy deletion</b>: leave emptied levels in the heap and pop them when they reach the top.', 'Or a sorted list of prices with <code>bisect</code>: inserting a level is O(levels), fine when there are few levels or new levels appear near the top.', 'Python has no TreeMap in the standard library; <code>sortedcontainers</code> is third-party (ask if it\'s allowed).'] },
        { ask: 'How do you cancel an order quickly?',
          hints: ['Cancels arrive by order id.', 'Finding the order in its level\'s deque is a scan.'],
          good: ['<code>dict[order_id] → order</code> for an O(1) lookup.', 'Mark the order cancelled and skip it when matching reaches it (lazy cancel), or keep a doubly linked list per level with node references in the dict so removal is O(1).', 'Keep level quantity in step, and delete the level when it empties.'] },
        { ask: 'Walk me through matching an incoming buy order.',
          hints: ['Compare it against the best ask.', 'Partial fills on both sides.'],
          good: ['While the buy has quantity and the best ask ≤ its price: fill against the oldest order at that level, at the resting order\'s price.', 'Remove fully filled orders, empty levels and stale heap entries as you go.', 'Rest any remainder at its own price on the bid side.'] },
      ],
      pushbacks: [
        { says: 'Cancelling from the middle of a deque is O(n). Fix it.', good: ['Lazy cancel: flag it in the order dict and skip flagged orders when matching; clean up as they reach the front.', 'Or a doubly linked list per level, with the node stored in the order dict: O(1) unlink.', 'Mention the trade-off: lazy cancel keeps dead orders in memory until they reach the front.'] },
        { says: 'Why not just use a TreeMap?', good: ['Python\'s standard library doesn\'t have one.', 'Heap with lazy deletion: O(log L) new levels, O(1) peek. Sorted list with bisect: O(L) inserts, but cache-friendly and simple for few levels. sortedcontainers: O(log L)-ish, third-party.', 'Pick for the actual workload: activity near the top of the book.'] },
        { says: 'Now support modifying an order.', good: ['Reducing the size keeps the order\'s place in the queue: update it in place.', 'Changing the price or increasing the size loses priority: treat it as cancel then add.', 'This is the usual exchange rule, but ask the interviewer.'] },
        { says: 'Make it thread-safe.', good: ['Prefer one thread owning the book, with other threads sending it messages through a queue: no locks on the book, and a clear order of events.', 'A single lock around everything works but serialises everything anyway.', 'For many instruments, shard: one owner per instrument or group of instruments.'] },
        { says: 'We need 100 times the throughput.', good: ['Measure first: find where the time goes.', 'In Python: <code>__slots__</code> on orders, fewer allocations (reuse objects), avoid per-message dict churn.', 'In C++ you would index levels by tick in an array around the best price: contiguous memory, no hashing.'] },
        { says: 'How do you know it\'s correct?', good: ['Unit tests for each rule: price priority, time priority, partial fills, cancels of filled or unknown orders.', 'Property tests: random sequences of operations against a slow brute-force book that re-sorts everything, comparing fills and top of book.', 'Invariants: the book is never crossed after matching; level quantities equal the sum of their orders.'] },
      ],
      diagram: [['Incoming order'], ['Match against the other side', 'best price: heap with lazy deletion'], ['Rest the remainder', 'dict[price] → deque of orders'], ['Order index', 'dict[order_id] → order, for cancels']],
      model: {
        structures: [
          ['dict[price] → deque[Order], per side', 'O(1) to find a level; the deque keeps time priority.'],
          ['heap of prices per side (bids negated)', 'Best price in O(1); new levels in O(log L); emptied levels removed lazily.'],
          ['dict[order_id] → Order', 'O(1) cancel lookup.'],
          ['Order with __slots__ (id, side, price, qty, live)', 'Less memory per order; a live flag allows lazy cancels.'],
        ],
        costs: [['Add at an existing level', 'O(1)'], ['Add at a new level', 'O(log L)'], ['Each fill', 'O(1), plus cleanup of empty levels'], ['Cancel', 'O(1) (lazy)'], ['Best bid and offer', 'O(1) amortised']],
        sketch: `class Order:
    __slots__ = ("oid", "side", "price", "qty", "live")

class Side:
    def __init__(self, is_bid):
        self.sign = -1 if is_bid else 1
        self.levels = {}          # price -> deque[Order]
        self.heap = []            # sign * price, stale entries allowed

    def best(self):
        while self.heap:
            p = self.sign * self.heap[0]
            q = self.levels.get(p)
            while q and not q[0].live:
                q.popleft()       # drop cancelled orders at the front
            if q:
                return p
            self.levels.pop(p, None)
            heapq.heappop(self.heap)  # lazy deletion of an empty level
        return None`,
      },
      codeLink: 'opt-order-book',
    },
    {
      id: 'd-feed-handler', title: 'Market data feed handler', src: GUIDE,
      prompt: 'Exchange market data arrives over UDP multicast. Build the component that turns it into an order book other systems in the firm can use.',
      clarify: [
        ['What message rate, and what latency budget?', 'Bursts of hundreds of thousands of messages a second; the book should be updated within a few microseconds.', true],
        ['Does every message carry a sequence number?', 'Yes, one sequence per channel.', true],
        ['Is it incremental updates, and is there a snapshot or retransmission service?', 'Incremental updates, with a snapshot channel and a retransmission request service.', true],
        ['Are there A and B feeds?', 'Yes, identical data on two separate paths.', true],
        ['Who consumes the book, and how many consumers?', 'Several trading strategies, some slower than others.', true],
        ['Which timestamps do the messages carry?', 'The exchange\'s send time. Record your own receive time too.', false],
      ],
      stages: [
        { ask: 'Sketch the pipeline from packet to consumer.', hints: ['There are four or five steps.', 'Where does sequence checking go?'],
          good: ['Receive packets (A and B) → arbitrate → check the sequence number → apply to the book → publish to consumers.', 'Keep the hot path single-threaded where possible; hand off to consumers through a ring buffer or queue.'] },
        { ask: 'What do you do with each sequence number?', hints: ['Three cases: expected, old, ahead.'],
          good: ['Expected: apply it.', 'Older than expected (a duplicate, or the other feed\'s copy): drop it.', 'Ahead (a gap): buffer it and start recovery.'] },
        { ask: 'How do you recover from a gap?', hints: ['Two services were mentioned.', 'What do consumers see meanwhile?'],
          good: ['Request the missing range from the retransmission service, or rebuild from a snapshot and replay buffered messages after it.', 'Mark the book stale while recovering and tell consumers not to trade on it.', 'Cap the buffer; if recovery takes too long, fall back to a snapshot.'] },
        { ask: 'How do you use the A and B feeds?', hints: ['They carry the same sequence numbers.'],
          good: ['Arbitrate: for each sequence number, take whichever copy arrives first and drop the other.', 'That cuts both loss (a packet lost on one path usually arrives on the other) and latency.'] },
      ],
      pushbacks: [
        { says: 'Recovery is slow. What do your consumers do?', good: ['Correctness over availability: publish a stale flag and let strategies pull their quotes.', 'Never present a book you know is wrong as if it were right.'] },
        { says: 'Packets arrive out of order.', good: ['Buffer briefly by sequence number and apply in order.', 'Only start recovery if the gap isn\'t filled within a short window (often the B feed fills it).'] },
        { says: 'One consumer is slow. What happens?', good: ['It must never block the handler.', 'Give each consumer its own buffer; if it falls behind, conflate (send only the latest state of each price level) or drop it and let it resync from a snapshot.'] },
        { says: 'Which timestamps do you trust?', good: ['Keep both the exchange timestamp and your own receive time.', 'Local clocks drift: synchronise them (PTP) if you compare times across machines.', 'Use a monotonic clock for measuring intervals.'] },
        { says: 'Why UDP multicast rather than TCP?', good: ['One send reaches every subscriber, and nobody waits for anyone else\'s retransmissions.', 'The cost is that loss must be detected (sequence numbers) and recovered by you.'] },
      ],
      diagram: [['UDP multicast A and B'], ['Arbitrate', 'first copy of each sequence number wins'], ['Sequence check', 'apply · drop · buffer and recover'], ['Order book', 'stale flag while recovering'], ['Publish', 'a ring buffer per consumer']],
      model: {
        structures: [
          ['next_seq: int', 'The sequence number expected next.'],
          ['dict[seq] → message (bounded)', 'Messages buffered during a gap.'],
          ['Order book (as in the order book problem)', 'Applied in sequence order only.'],
          ['Ring buffer per consumer', 'A slow consumer can\'t block the handler.'],
        ],
        costs: [['Apply an in-order message', 'O(1) plus the book update'], ['Duplicate', 'O(1), dropped'], ['Gap', 'Buffered in O(1) each; recovery is network-bound']],
        sketch: `def on_message(self, msg):
    if msg.seq < self.next_seq:
        return                      # duplicate or the other feed's copy
    if msg.seq > self.next_seq:
        self.pending[msg.seq] = msg # gap: hold it
        if not self.recovering:
            self.start_recovery(self.next_seq, msg.seq - 1)
        return
    self.apply(msg)
    self.next_seq += 1
    while self.next_seq in self.pending:   # drain what the gap was holding up
        self.apply(self.pending.pop(self.next_seq))
        self.next_seq += 1
    if not self.pending:
        self.recovering = False
        self.publish_stale(False)`,
      },
      codeLink: null,
    },
    {
      id: 'd-lru', title: 'LRU cache, then extended', src: GUIDE,
      prompt: 'Build a cache with a fixed capacity that evicts the least recently used entry. Then we\'ll extend it.',
      clarify: [
        ['Does a get count as a use, or only a put?', 'Both count.', true],
        ['What should get return on a miss?', 'None.', true],
        ['Will several threads use it?', 'Not at first; later, yes.', true],
        ['Is capacity a number of entries or a number of bytes?', 'Entries for now.', false],
      ],
      stages: [
        { ask: 'Which structures, and what do get and put cost?', hints: ['You need O(1) lookup and O(1) "move to most recent".'],
          good: ['A hash map from key to a node in a doubly linked list ordered by recency: both operations O(1).', 'In Python, <code>OrderedDict</code> is exactly that: <code>move_to_end</code> and <code>popitem(last=False)</code> are O(1).'] },
        { ask: 'Why is OrderedDict O(1) for this when a list would be O(n)?', hints: ['How does it find the entry\'s position in the order?'],
          good: ['It keeps a doubly linked list of entries alongside the hash table, and the table maps each key to its link, so moving or removing an entry doesn\'t search.'] },
      ],
      pushbacks: [
        { says: 'Make it thread-safe.', good: ['One lock around get and put: get also writes (it changes the order), so a read lock is not enough.', 'If the lock becomes contended, shard: N independent caches chosen by hash(key) % N, each with its own lock. Recency is then per shard, which is usually fine.'] },
        { says: 'Entries should expire after a time to live.', good: ['Store an expiry time with each entry; on get, treat an expired entry as a miss and remove it (lazy).', 'Add a periodic sweep, or a heap of expiry times, so expired entries don\'t hold memory forever.', 'Use a monotonic clock.'] },
        { says: 'Cap it by bytes, not by count.', good: ['Track the total size; on put, evict from the least recent end until it fits.', 'Reject or bypass an entry bigger than the whole cache.'] },
        { says: 'What breaks when the hit rate is low?', good: ['Every miss inserts and evicts: churn. Measure the hit rate; maybe size the cache differently or don\'t cache that data.'] },
      ],
      diagram: [['get / put'], ['dict: key → entry', 'O(1) lookup'], ['Recency list', 'most recent at one end, evict from the other']],
      model: {
        structures: [['OrderedDict[key] → value', 'Hash table plus a linked list of entries in recency order.']],
        costs: [['get', 'O(1)'], ['put', 'O(1)'], ['evict', 'O(1)']],
        sketch: `class LRUCache:
    def __init__(self, capacity):
        self.cap, self.d = capacity, OrderedDict()

    def get(self, key):
        if key not in self.d:
            return None
        self.d.move_to_end(key)
        return self.d[key]

    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)`,
      },
      codeLink: 'opt-lru',
    },
    {
      id: 'd-rate-limiter', title: 'Order rate limiter', src: GUIDE,
      prompt: 'The exchange allows at most N order messages per second per session. Make sure we never breach it.',
      clarify: [
        ['Is the limit per session, per account or per instrument?', 'Per session.', true],
        ['Is it any rolling second, or per calendar second?', 'Any rolling one-second window.', true],
        ['What should happen to an order over the limit: reject it, or queue it?', 'Your call; justify it.', true],
        ['Do several strategies share a session?', 'Yes, three threads may send on one session.', false],
      ],
      stages: [
        { ask: 'What are the options?', hints: ['Three classic algorithms.'],
          good: ['Fixed window: count per calendar second. Simple, but allows up to 2N across a window boundary.', 'Sliding log: a <code>deque</code> of send times; pop those older than one second, allow if fewer than N remain. Exact; O(1) amortised.', 'Token bucket: tokens refill at rate r up to a burst b; each message spends one. O(1) state.'] },
        { ask: 'Which do you pick here, and why?', hints: ['The exchange counts any rolling second.'],
          good: ['A sliding log matches a rolling-window rule exactly, and N is small, so the memory is fine.', 'Keep a small safety margin under N, because your clock and the exchange\'s differ.'] },
      ],
      pushbacks: [
        { says: 'Why not queue orders that are over the limit?', good: ['A queued order is sent late, on stale information; in trading that is often worse than not sending it.', 'Reject at the source and let the strategy decide; maybe prioritise cancels over new orders.'] },
        { says: 'Which clock do you use?', good: ['A monotonic clock (<code>time.monotonic()</code>), never wall-clock time, which can jump.'] },
        { says: 'Three threads share the session.', good: ['One lock around check-and-record, so two threads can\'t both take the last slot.', 'Or route all sends through one thread that owns the limiter.'] },
        { says: 'Cancels must never be blocked.', good: ['Reserve part of the budget for cancels, or let cancels bypass new-order throttling if the exchange counts them separately (ask).'] },
      ],
      diagram: [['Strategy wants to send'], ['Limiter', 'deque of send times in the last second'], ['Allowed → send', 'Over the limit → reject to the strategy']],
      model: {
        structures: [['deque of monotonic send times', 'Pop from the left while older than one second.']],
        costs: [['Check and record', 'O(1) amortised']],
        sketch: `class RateLimiter:
    def __init__(self, n, window=1.0):
        self.n, self.window, self.sent = n, window, deque()

    def try_send(self, now=None):
        now = time.monotonic() if now is None else now
        while self.sent and now - self.sent[0] >= self.window:
            self.sent.popleft()
        if len(self.sent) >= self.n:
            return False        # reject: don't queue stale orders
        self.sent.append(now)
        return True`,
      },
      codeLink: null,
    },
    {
      id: 'd-risk-check', title: 'Pre-trade risk check', src: GUIDE,
      prompt: 'Every order passes a risk check before it leaves the firm. Design it.',
      clarify: [
        ['Which limits do we enforce?', 'Order size, position, price reasonableness and message rate, plus a way to stop everything.', true],
        ['What latency can the check add?', 'Single-digit microseconds.', true],
        ['Does the position limit count orders that are sent but not yet filled?', 'It should: you tell me why.', true],
        ['Who can change the limits, and while trading?', 'Risk managers, at any time.', false],
      ],
      stages: [
        { ask: 'List the checks and what each needs.', hints: ['Size, position, price, rate, and an emergency stop.'],
          good: ['Maximum order size.', 'Position limit, counting filled position plus open orders on the same side.', 'Price collar: reject prices too far from a reference price.', 'Message rate (as in the rate limiter).', 'A kill switch that blocks everything immediately.'] },
        { ask: 'How do you keep it fast?', hints: ['It runs on every order.'],
          good: ['Every check is O(1) against precomputed state: position and open quantity updated on fills and acks, not recomputed.', 'No allocation, I/O or locks shared with slow code on the hot path.'] },
      ],
      pushbacks: [
        { says: 'The reference price feed is stale. What does the price check do?', good: ['<b>Fail closed</b>: if the check can\'t decide, the order doesn\'t go. A risk check is the opposite of a cache, which can fail open.'] },
        { says: 'Why count open orders in the position?', good: ['Otherwise many orders sent at once could each pass, and all fill, blowing through the limit.'] },
        { says: 'A limit changes while an order is in flight.', good: ['Apply new limits to new orders; read the limits once per check so a check never mixes old and new values.'] },
        { says: 'How do you test it?', good: ['A unit test per limit at, just under and just over the boundary.', 'Replay recorded order flow and confirm nothing that should be blocked gets through.'] },
      ],
      diagram: [['Order from a strategy'], ['Kill switch?'], ['Size · position · price collar · rate', 'each O(1) on precomputed state'], ['Pass → exchange', 'Fail or unsure → reject']],
      model: {
        structures: [['Per-instrument state: position, open buy qty, open sell qty, reference price', 'Updated on fills and acknowledgements.'], ['Limits snapshot', 'Read once per check.']],
        costs: [['Whole check', 'O(1)']],
        sketch: `def check(self, o):
    if self.killed:
        return "kill switch"
    if o.qty > self.lim.max_qty:
        return "size"
    ref = self.ref_price.get(o.symbol)
    if ref is None or abs(o.price - ref) > self.lim.collar:
        return "price"           # no reference: fail closed
    worst = self.position[o.symbol] + self.open_buy[o.symbol] + o.qty if o.side == "BUY" \\
        else self.position[o.symbol] - self.open_sell[o.symbol] - o.qty
    if abs(worst) > self.lim.max_pos:
        return "position"
    return None                  # passes`,
      },
      codeLink: null,
    },
    {
      id: 'd-best-venue', title: 'Best price across venues', src: GUIDE,
      prompt: 'We trade one stock on 5 venues. Keep the best bid and best offer across all of them, with updates arriving constantly.',
      clarify: [
        ['How many venues: always about 5, or could it grow?', 'Five now.', true],
        ['How often does each venue update?', 'Thousands of times a second in total.', true],
        ['Do fees differ between venues?', 'Yes.', false],
        ['What if a venue\'s feed stops?', 'You tell me.', true],
      ],
      stages: [
        { ask: 'Which structure?', hints: ['How big is the problem, really?'],
          good: ['Store each venue\'s best bid and offer in a small array; on each update, take the max and min over 5 values. O(V) with tiny V: simpler and faster than a heap.', 'The interviewer is testing whether you pick the simplest structure for the actual size.'] },
      ],
      pushbacks: [
        { says: 'A venue\'s feed goes stale.', good: ['Timestamp each venue\'s quote and exclude any older than a threshold from the best price.'] },
        { says: 'Fees differ.', good: ['Compare effective prices: price plus fee for buying, minus fee for selling.'] },
        { says: 'Now there are 500 venues.', good: ['A scan per update is now costly: use a heap or a sorted structure keyed by price per side, with lazy updates.', 'Or only rescan when the venue that changed was, or now beats, the best.'] },
      ],
      diagram: [['Venue updates'], ['best[venue] = (bid, ask, time)', 'an array of 5'], ['Scan 5 values', 'best bid, best offer']],
      model: {
        structures: [['Array of (bid, ask, timestamp) per venue', 'Five entries; a scan is a handful of comparisons.']],
        costs: [['Update', 'O(1) to store, O(V) to rescan'], ['Read best', 'O(1) if cached after the scan']],
        sketch: `def on_quote(self, venue, bid, ask, now):
    self.quotes[venue] = (bid, ask, now)
    fresh = [q for q in self.quotes if q and now - q[2] < self.max_age]
    self.best_bid = max((q[0] for q in fresh), default=None)
    self.best_ask = min((q[1] for q in fresh), default=None)`,
      },
      codeLink: null,
    },
    // ------------------------------------------------------------------ Interview 2: system design role-plays
    // You play the CTO of a startup trading firm. The interviewer holds the requirements and reveals
    // them only when asked (the "clarify" answers). Prompts follow those candidates report; the
    // details, numbers and model designs are ours.
    {
      id: 'sd-frankfurt', title: 'Trading BMW in Frankfurt from Amsterdam', src: REPORTS, system: true, minutes: 60,
      prompt: 'You are the CTO of a new trading company based in Amsterdam. We want to start trading German shares on the Frankfurt Stock Exchange, beginning with BMW. Design the system that lets us do that. Ask me anything you need.',
      clarify: [
        ['How do we trade: is it automated, or do people click buttons?', 'Our traders have a strategy that buys and sells automatically when prices move. They watch it and adjust its settings during the day.', true],
        ['How fast do we need to be? Are we competing on speed?', 'Yes. Other firms trade the same stock, and if we react later than them we get worse prices. A few milliseconds behind is a real problem.', true],
        ['How much market data and how many orders?', 'BMW averages about 2,000 market data updates a second, with bursts of 50,000 a second at the open and on news. We send at most a few hundred orders a second.', true],
        ['How does the exchange let us connect?', 'Market data comes as UDP multicast; orders go over a TCP session in the exchange\'s binary protocol. Both need a physical connection into the exchange\'s network.', true],
        ['What happens if the system does something wrong?', 'A bug that sends wrong orders could lose more money than the company has. The exchange also requires that we can cancel all our orders at once (a kill switch) and limits our message rate.', true],
        ['Who uses it, and where are they?', 'Five traders in the Amsterdam office. Three developers, also in Amsterdam.', false],
        ['What\'s the budget?', 'We\'re a startup, so cost matters, but a trading business must be reliable and competitive or it has no business at all.', false],
        ['Do we need to keep records?', 'Yes: regulators require us to keep every order and trade for years, and we must be able to reconstruct what happened.', false],
        ['When does the market trade?', 'Roughly 9:00 to 17:30 Frankfurt time on weekdays. Outside those hours we can deploy and maintain.', false],
        ['Will we add more stocks or exchanges later?', 'More German stocks soon, and maybe Euronext Amsterdam next year.', false],
      ],
      stages: [
        { ask: 'Before any boxes: summarise the requirements back to me, with numbers.',
          hints: ['Automated, latency-sensitive, small order rate, bursty market data.', 'Say the risk: a bug can sink the company.'],
          good: ['"Automated strategy, competing on speed, so milliseconds matter; ~2k updates/s average, 50k/s bursts; hundreds of orders/s; an exchange-mandated kill switch and rate limits; full audit trail; traders in Amsterdam; startup budget."', 'Confirming this first shows you drive the conversation, the way a CTO would.'] },
        { ask: 'What are the main components?',
          hints: ['Follow a price change from the exchange to an order and back.', 'What must exist even if the strategy is perfect?'],
          good: ['<b>Market data handler</b>: receives the multicast feed, checks sequence numbers, builds the order book.', '<b>Strategy</b>: decides what to trade.', '<b>Pre-trade risk</b>: size, price, position and rate limits on every order.', '<b>Order gateway</b>: the exchange session; tracks every order\'s state.', '<b>Position and P&amp;L keeper</b>, fed by fills.', '<b>Recorder</b>: logs every message for audit and replay.', '<b>Monitoring and kill switch</b>, and a <b>trader UI</b> for controls.'] },
        { ask: 'Where do you put the servers, and why?',
          hints: ['Amsterdam to Frankfurt is about 363 km.', 'Light in fibre: 5 µs per km. What do colocated competitors see?'],
          good: ['<b>Colocate the trading servers in the exchange\'s data centre in Frankfurt.</b> From Amsterdam, a round trip by fibre is about 4–5 ms; colocated competitors are tens of microseconds from the exchange.', 'Keep everything that isn\'t latency-critical (UI, storage, research, monitoring dashboards) in Amsterdam or the cloud, linked by a leased line or VPN.', 'Cost: a colocation rack and cross-connects are a monthly fee; without them the strategy isn\'t competitive, so it\'s the cost of being in the business.'] },
        { ask: 'Walk me through the market data path.',
          hints: ['UDP can lose packets.', 'Where does the order book live?'],
          good: ['Multicast feed (often two identical lines, A and B) → network card → feed handler, which takes whichever copy arrives first and checks sequence numbers.', 'A gap means the book can\'t be trusted: mark it stale, stop trading that stock, recover from the exchange\'s snapshot or retransmission service.', 'The book is in memory, in the same process as the strategy, on a dedicated core: no database, no network hop, no locks on the hot path.'] },
        { ask: 'And the order path?',
          hints: ['What happens between "the strategy wants to buy" and the exchange?', 'Orders have a life: sent, live, partly filled…'],
          good: ['Strategy → <b>risk checks</b> (max order size, price within a band of the market, position limit, message rate) → <b>gateway</b> → exchange over a persistent TCP session with sequence numbers and heartbeats, Nagle off.', 'Track each order by a client order id through a state machine: pending → live → partly filled → filled / cancelled / rejected.', 'Execution reports update positions and P&amp;L immediately.'] },
        { ask: 'How do the traders in Amsterdam see and control it?',
          hints: ['Does the UI need microseconds?'],
          good: ['Positions, P&amp;L and strategy state are published from Frankfurt to an Amsterdam service over the private link, a few times a second; the UI isn\'t latency-critical.', 'Controls (pause a strategy, change a limit, kill everything) go back over the same link, authenticated and logged, and are applied by the risk layer.', 'A kill switch must work even if the strategy is broken: it lives in the risk/gateway layer, cancels all orders and blocks new ones.'] },
        { ask: 'What do you store, and how do you keep it off the hot path?',
          hints: ['Regulators, debugging, and replays for testing.'],
          good: ['Every market data message, order and execution report, with timestamps, written by a separate thread from an in-memory queue, so disk never slows trading.', 'Shipped to Amsterdam storage after hours; kept for years.', 'Reconciled daily against the exchange\'s records (drop copy), and used to replay days for testing.'] },
      ],
      pushbacks: [
        { says: 'At 11:00 the connection to the exchange drops. What happens?', good: ['The exchange\'s <b>cancel-on-disconnect</b> setting cancels our open orders, so we aren\'t left with orders we can\'t see.', 'Strategy pauses automatically; the gateway reconnects and uses sequence numbers to request any execution reports it missed.', 'Reconcile order and position state (gateway state against the exchange\'s view or drop copy) before trading resumes, ideally with a trader confirming.'] },
        { says: 'At the open we lose some market data packets.', good: ['Sequence numbers reveal the gap; the B line usually has the packet.', 'If both missed it, mark the book stale and stop trading BMW until it\'s recovered from a snapshot or retransmission. Trading on a wrong book is worse than not trading.'] },
        { says: 'A bug starts sending thousands of orders a second.', good: ['The risk layer\'s rate limit and size limits reject them, independently of the strategy\'s code.', 'Too many rejects in a short window trips the kill switch automatically: cancel everything, block new orders, alert people.', 'The exchange\'s own limits are the last line of defence, not the first.'] },
        { says: 'The trading server dies.', good: ['Open orders are cancelled by the exchange on disconnect.', 'A warm standby in the same rack can take over, but only after rebuilding state from the recorder and the exchange\'s records; never resume trading with unknown positions.', 'For a startup, manual failover with a runbook may be the right first step.'] },
        { says: 'Colocation is expensive. Could we start in the cloud?', good: ['Cloud regions aren\'t inside the exchange\'s network: you\'d add milliseconds and jitter, which defeats a speed-sensitive strategy.', 'A cheaper middle path: a hosting provider in the exchange\'s data centre that shares racks and connectivity.', 'Non-latency parts (storage, research, dashboards) can live in the cloud.'] },
        { says: 'We\'d like to add Euronext Amsterdam next year.', good: ['A feed handler and gateway per venue, behind a common internal format, so strategies don\'t care where data comes from.', 'Colocate at Euronext too if the strategy needs speed there; a firm-wide risk view across both venues.', 'Synchronised clocks (PTP) so timestamps from both sites can be compared.'] },
        { says: 'We now also trade BMW on a second exchange, in Milan, which uses a different protocol. Leave aside location and trading hours: how does our processing change?', good: ['Name what differs in the data: the encoding (compact binary or text), the message types and fields (how a change to an order is sent, what the IDs mean), how the feed recovers (a snapshot then updates, sequence numbers to spot a gap), how deep the book is, and the exchange\'s own timestamps and name for BMW.', '<b>One adapter per exchange</b> decodes that exchange\'s messages into one internal format we define. The book, strategy and risk checks only ever see the internal format, so adding Milan means writing one adapter and changing nothing else.', 'Latency: a decoder written for one specific protocol costs microseconds; a generic "translate anything" layer is the slow version. The network between cities costs milliseconds, so a per-exchange adapter is not the bottleneck.', 'One order book per venue, and a combined view of BMW on top if the strategy wants it. Each feed gets its own thread or core, so a burst of Milan messages can\'t slow Frankfurt.', 'Gaps are handled per feed: if Milan misses a message, only Milan\'s book is marked stale and paused while it recovers; Frankfurt keeps trading.', 'Both venues update the same BMW position, so position and risk limits apply to the total across venues, not to each one separately.'] },
        { says: 'How do you test it before risking real money?', good: ['Unit tests per component; the exchange\'s test environment; replay recorded market data through the full system.', 'Go live with tiny limits (small sizes, one stock), watch it, then raise them.'] },
      ],
      diagram: [['Exchange (Frankfurt)'], ['Feed handler', 'multicast A/B, sequence numbers'], ['Book + strategy', 'same process, pinned core'], ['Risk checks', 'size, price, position, rate'], ['Order gateway', 'TCP session to the exchange'], ['Recorder + monitoring', 'async, off the hot path'], ['Amsterdam office', 'UI, controls, storage']],
      model: {
        components: [
          ['Colocated trading server (Frankfurt)', 'Feed handler, book, strategy, risk and gateway in one process on pinned cores: the latency-critical path.'],
          ['Risk layer with kill switch', 'Limits every order independently of the strategy; can cancel all and block new orders.'],
          ['Order gateway', 'Persistent exchange session; order state machine; cancel-on-disconnect.'],
          ['Recorder', 'Asynchronous log of every message; replay and audit; daily reconciliation.'],
          ['Amsterdam services', 'Trader UI and controls, monitoring dashboards, long-term storage, research.'],
          ['Private link Amsterdam–Frankfurt', 'Leased line or VPN for controls and status; nothing latency-critical crosses it.'],
        ],
        numbers: [['Amsterdam → Frankfurt', '363 km in a straight line'], ['One way by fibre', '~1.8 ms on a straight path, ~2.4 ms on a 30% longer route'], ['One way by microwave', '~1.2 ms'], ['Market data burst', '50,000 msg/s × ~64 bytes ≈ 26 Mb/s'], ['Colocated round trip', 'tens of µs']],
        tradeoffs: ['Colocation costs money every month, but without it a speed-sensitive strategy can\'t compete.', 'One process for the hot path is fastest but harder to change; split slow, non-critical parts out.', 'Automatic failover is faster but riskier than manual failover with reconciliation; a startup can begin with manual.', 'Stopping trading on a stale book loses opportunities but avoids trading on wrong prices.'],
      },
      codeLink: 'lc-risk-1',
    },
    {
      id: 'sd-multi-prices', title: 'Prices from several exchanges, fast queries', src: REPORTS, system: true, minutes: 60,
      prompt: 'You\'re the CTO of a startup trading firm. We receive stock price updates from several exchanges. Design a system that takes them in and quickly answers questions about the current state of the market.',
      clarify: [
        ['What questions do people ask?', 'Mainly "what\'s the best bid and offer for this stock across all exchanges, and where?", and the last trade price.', true],
        ['Who asks, and how fast must answers be?', 'Our trading algorithms ask constantly and need answers in microseconds. Traders\' screens also show prices, but a tenth of a second is fine for them.', true],
        ['How many exchanges, stocks and updates?', 'Five exchanges, about 1,000 stocks, 200,000 updates a second in total at peak.', true],
        ['Do we need history, or just the current state?', 'Just the current state here. History is someone else\'s project, but we\'d like to record the updates.', true],
        ['What if one exchange\'s feed goes quiet?', 'It happens. Users must not be misled by a stale price.', true],
        ['Do all updates for a stock arrive in order?', 'Within one exchange, yes (they have sequence numbers). Across exchanges, timestamps come from different clocks.', false],
        ['Where are the exchanges and our servers?', 'All in one region; assume we can colocate.', false],
      ],
      stages: [
        { ask: 'Summarise the requirements, and say which consumers drive the design.',
          hints: ['Two very different consumers.'],
          good: ['Algorithms: microseconds, every update. Screens: 100 ms, latest value only. Design the fast path for algorithms and give screens a conflated feed.'] },
        { ask: 'What are the components?',
          hints: ['One part per exchange, then something that combines them.'],
          good: ['A <b>feed handler per exchange</b> (its protocol, sequence numbers, gap recovery).', 'A <b>normaliser</b> into one internal format (symbol id, venue, bid, ask, sizes, timestamp).', 'A <b>consolidated state</b>: per stock, the latest top of book from each venue, and the best across venues.', '<b>Distribution</b>: in-process or shared-memory access for algorithms; a conflated publish for screens.'] },
        { ask: 'What data structure holds the current state, and what does a query cost?',
          hints: ['How many venues per stock?'],
          good: ['An array indexed by stock id (map symbols to integers once), each entry holding a small fixed array of 5 venue quotes.', 'Best bid = max over 5 values: O(venues), effectively constant; or update the best incrementally on each venue update.', 'Query: an array lookup, nanoseconds, no locks if one thread writes and readers use a sequence number to detect a torn read (a seqlock).'] },
        { ask: 'How do you handle 200,000 updates a second, with bursts?',
          hints: ['Can the work be split?'],
          good: ['Partition by stock across cores (or by venue for decoding), so each core owns its data: no locks.', '200k updates/s is easy for one core if each costs ~1 µs; size for 5–10× bursts and measure.', 'Keep everything in memory; record to disk asynchronously.'] },
      ],
      pushbacks: [
        { says: 'One exchange stops sending data, but its last prices still look the best.', good: ['Track the time of the last update or heartbeat per venue; past a threshold, mark that venue stale and exclude it from the best price (and show it as stale on screens).', 'Sequence gaps also mark a venue stale until recovered.'] },
        { says: 'One stock is a hundred times busier than the rest.', good: ['Hot partitions: give the busiest stocks their own cores; partition by measured load, not by name.'] },
        { says: 'A screen can\'t keep up with the update rate.', good: ['Conflation: keep only the latest value per stock and send what has changed since the last refresh; slow consumers get fewer, newer updates rather than a growing backlog.'] },
        { says: 'The process restarts in the middle of the day.', good: ['Rebuild from each exchange\'s snapshot or retransmission service, then apply the live feed from the snapshot\'s sequence number.', 'Mark all venues stale until each is recovered.'] },
        { says: 'Now traders want "price five minutes ago".', good: ['Don\'t put history in the hot path: the recorder writes updates to a time-series store, and history queries go there.'] },
        { says: 'Two exchanges\' timestamps disagree.', good: ['Clocks differ; use our own receive timestamp from synchronised clocks (PTP) for comparisons, and keep the exchange timestamp for reference.'] },
      ],
      diagram: [['Exchange feeds ×5'], ['Feed handlers', 'one per venue, sequence numbers'], ['Normaliser', 'one internal format'], ['Consolidated state', 'array by stock id × venue'], ['Algorithms', 'in-process reads'], ['Screens', 'conflated publish']],
      model: {
        components: [['Feed handler per venue', 'Protocol decoding, gap detection and recovery.'], ['Normaliser', 'Common message format and symbol ids.'], ['Consolidated state', 'Per stock: latest quote per venue and the best across venues, in memory.'], ['Fast access', 'Algorithms read shared memory or in-process, lock-free (single writer, seqlock).'], ['Conflating publisher', 'Latest-value updates to screens at a fixed rate.'], ['Recorder', 'All updates to disk asynchronously, for history and replay.']],
        numbers: [['Peak updates', '200,000/s across 5 venues'], ['Cost per update', '~1 µs on one core leaves headroom; split by stock if needed'], ['State size', '1,000 stocks × 5 venues × ~32 bytes ≈ 160 KB: fits in cache']],
        tradeoffs: ['Latest-value (conflated) delivery is simple and keeps up, but consumers miss intermediate prices; algorithms that need every update read the full stream.', 'Excluding stale venues avoids bad prices but can hide a real price if the threshold is too tight.'],
      },
    },
    {
      id: 'sd-market-data', title: 'A market data platform for the whole firm', src: REPORTS, system: true, minutes: 60,
      prompt: 'You\'re the CTO. Design the system that takes in real-time market data (stock prices, option prices and more) from many exchanges and delivers it to everything in the firm that needs it.',
      clarify: [
        ['Who consumes the data?', 'About 50 trading algorithms, the risk system, traders\' screens, and a recorder for research.', true],
        ['How much data is it?', 'Options are the big one: across all exchanges, millions of updates a second at peak, several Gb/s raw. Stocks are much less.', true],
        ['What latency does each consumer need?', 'Algorithms: as fast as possible. Risk: within a second. Screens: a few updates a second. Research: next day is fine.', true],
        ['Does every consumer need every instrument?', 'No. Each algorithm trades a few hundred instruments; screens show what traders look at.', true],
        ['What happens if data is lost or late?', 'Algorithms must know immediately; trading on stale data is dangerous.', true],
        ['Are the exchanges in one place?', 'Several data centres across Europe and the US.', false],
        ['Do we need to replay history?', 'Yes, researchers replay past days to test strategies, and replays must match what was seen live.', false],
      ],
      stages: [
        { ask: 'Who are the consumers, and what tiers of service do they need?',
          hints: ['Group the consumers by latency.'],
          good: ['Tier 1: algorithms, full-rate data for their instruments, microseconds.', 'Tier 2: risk, aggregated, sub-second.', 'Tier 3: screens, conflated, a few updates a second.', 'Tier 4: recording, complete, durable, no latency need.'] },
        { ask: 'What are the components?',
          hints: ['Near each exchange, then distribution.'],
          good: ['<b>Feed handlers colocated</b> at each exchange (decode, sequence check, recover).', '<b>Normalise</b> to one compact binary format with numeric instrument ids.', '<b>Distribute</b> on an internal multicast network, split into channels by instrument group, so consumers subscribe only to what they need.', '<b>Conflation service</b> for screens; <b>recorder</b> writing everything with receive timestamps.'] },
        { ask: 'Options produce millions of updates a second. How do you cope?',
          hints: ['Who needs all of it?'],
          good: ['Filter early: subscribe per channel or instrument, so consumers don\'t decode what they don\'t trade.', 'Compact binary messages (fixed layouts, deltas against the last value).', 'Spread decoding over cores by channel; size network and storage for peak, not average.', 'Across data centres, send only what remote sites need, compressed and conflated.'] },
        { ask: 'How do consumers detect and handle missing or stale data?',
          hints: ['Sequence numbers at every hop.'],
          good: ['Sequence numbers per channel on the internal feed too; heartbeats on quiet channels.', 'A gap or missing heartbeat marks the data stale; algorithms stop trading those instruments; a snapshot service lets a consumer rebuild.'] },
        { ask: 'How do you make replays match live trading?',
          hints: ['What did the consumer actually see?'],
          good: ['Record the normalised stream exactly as distributed, with receive timestamps, so a replay feeds the same messages in the same order.'] },
      ],
      pushbacks: [
        { says: 'One algorithm is slow and falls behind.', good: ['Multicast doesn\'t wait for slow consumers, which protects the others; the slow one detects gaps and recovers from a snapshot, or should subscribe to less.', 'Never let one consumer apply backpressure to the shared feed.'] },
        { says: 'An exchange changes its protocol next month.', good: ['Only that exchange\'s feed handler changes; the normalised format isolates everyone else. Test the new handler against recorded data before the switch.'] },
        { says: 'Traders in New York need European option prices.', good: ['Conflate and compress before the transatlantic link (bandwidth is expensive, and ~60–70 ms round trip means they aren\'t latency-sensitive).'] },
        { says: 'Why not put it all through Kafka?', good: ['Fine for recording and research, where durability and replay matter more than latency.', 'Not for the trading path: brokers, disks and acknowledgements add milliseconds and jitter.'] },
        { says: 'How do you compare timestamps from two data centres?', good: ['Synchronise clocks with PTP (sub-microsecond on good hardware); record both the exchange\'s timestamp and our receive timestamp.'] },
      ],
      diagram: [['Exchanges'], ['Colocated feed handlers', 'decode, sequence, recover'], ['Normalised binary feed', 'internal multicast channels'], ['Algorithms', 'full rate, subscribed channels'], ['Risk / screens', 'aggregated, conflated'], ['Recorder', 'complete, for replay']],
      model: {
        components: [['Colocated feed handlers', 'One per exchange protocol; gap detection and recovery.'], ['Normalised internal feed', 'Compact binary, numeric ids, multicast channels by instrument group.'], ['Snapshot service', 'Lets consumers rebuild after a gap or restart.'], ['Conflation service', 'Latest values for screens and remote offices.'], ['Recorder', 'Exact normalised stream with timestamps, for replay and research.'], ['Monitoring', 'Rates, gaps, latency per hop, staleness.']],
        numbers: [['Options peak', 'millions of msg/s, several Gb/s raw'], ['10 Gb/s link, 1,500-byte packet', '1.2 µs to serialise'], ['Transatlantic round trip', '~60–70 ms']],
        tradeoffs: ['Multicast is fast and fair but unreliable, so recovery services are needed.', 'Filtering by channel saves work but adds subscription management.', 'A durable log (Kafka-style) suits recording, not the trading path.'],
      },
    },
    {
      id: 'sd-order-flow', title: 'Orders, confirmations and never selling what we don\'t have', src: REPORTS, system: true, minutes: 60,
      prompt: 'You\'re the CTO. Several of our trading strategies send orders to an exchange. Design the system that sends the orders and keeps track of what we own. We must never sell shares we don\'t have, and we must always know the state of every order.',
      clarify: [
        ['Do strategies share one account and one inventory?', 'Yes, one account. Each strategy decides independently.', true],
        ['Is short selling ever allowed?', 'No. Selling shares we don\'t own breaks the rules.', true],
        ['How does the exchange confirm orders?', 'Asynchronously: an acknowledgement, then fills (possibly several partial fills), or a reject; cancels are confirmed too. Messages can be delayed.', true],
        ['Can a cancel and a fill cross?', 'Yes: we can ask to cancel an order that has just been filled.', true],
        ['How many orders?', 'A few thousand a second at peak.', false],
        ['What if our system crashes?', 'We must come back knowing exactly what we own and which orders are live.', true],
      ],
      stages: [
        { ask: 'Where can selling shares we don\'t have go wrong?',
          hints: ['Two strategies, 100 shares, both decide to sell 100 at the same moment.'],
          good: ['A race: both check "we own 100", both send sells, we end up short 100.', 'Also: counting shares in sell orders that haven\'t filled yet. Available shares = owned − shares already committed to open sell orders.'] },
        { ask: 'How do you prevent it?',
          hints: ['Who is allowed to change the inventory?'],
          good: ['One component, the <b>order manager</b>, owns the account\'s inventory and is the only path to the exchange: strategies send it requests through a queue.', 'For each sell it checks available = owned − reserved; if enough, it <b>reserves</b> the shares and sends the order; fills and cancels release or consume reservations.', 'A single thread (or one lock) around check-and-reserve makes it atomic: no race.'] },
        { ask: 'How do you track each order?',
          hints: ['An order has states.'],
          good: ['A state machine per order: pending new → acknowledged → partially filled → filled, or cancelled / rejected, with "pending cancel" in between.', 'Keyed by our client order id; every exchange message is matched to it. Unknown or out-of-place messages raise alerts.'] },
        { ask: 'How do you survive a crash?',
          hints: ['What if we crash just after sending an order?'],
          good: ['Write the order to a durable log <b>before</b> sending it, and every exchange message as it arrives (write-ahead logging).', 'On restart, replay the log to rebuild state, then reconcile with the exchange (its order status or drop copy) before allowing new orders.'] },
      ],
      pushbacks: [
        { says: 'We send a cancel, and the exchange reports a fill for the same order.', good: ['Normal: the fill happened first. The state machine accepts the fill, the cancel is rejected as too late, and positions follow the fill.', 'Strategies must treat a cancel as a request, not a fact, until confirmed.'] },
        { says: 'The exchange sends the same fill twice.', good: ['Deduplicate by the execution id: apply each fill exactly once.'] },
        { says: 'The order manager is now a bottleneck.', good: ['Partition by instrument (or account): each partition owns its inventory, so checks stay atomic without a global lock.', 'Measure first: a single thread can handle hundreds of thousands of simple checks a second.'] },
        { says: 'A fill arrives for an order we don\'t know.', good: ['Never ignore it: it changes our position. Record it, alert, freeze trading in that instrument, and reconcile.'] },
        { says: 'Can strategies just keep their own inventory?', good: ['Then two strategies can both spend the same shares: the race comes back. One owner per inventory is the point.'] },
      ],
      diagram: [['Strategies'], ['Request queue'], ['Order manager', 'inventory, reservations, state machines'], ['Write-ahead log', 'before every send'], ['Exchange'], ['Execution reports', 'deduplicated, back to the manager']],
      model: {
        components: [['Order manager', 'Single owner of inventory and reservations; the only path to the exchange.'], ['Order state machine', 'Per client order id, every transition checked.'], ['Write-ahead log', 'Durable record before sending; rebuilds state after a crash.'], ['Reconciliation', 'Against the exchange\'s records at start-up and daily.'], ['Risk checks', 'Size, price and rate limits alongside the inventory check.']],
        numbers: [['Peak orders', 'a few thousand a second'], ['Single-threaded check', 'well under 10 µs each, so one thread has ample headroom']],
        tradeoffs: ['A single owner makes correctness simple but must be fast and highly available.', 'Reserving shares for open sells is safe but can block a strategy that knows another order will fill.', 'Logging before sending adds a little latency; without it a crash can lose track of live orders.'],
      },
      codeLink: 'lc-risk-2',
    },
    {
      id: 'sd-remote-desk', title: 'Traders in Amsterdam, systems in Frankfurt, a narrow link', src: REPORTS, system: true, minutes: 60,
      prompt: 'You\'re the CTO. Our trading systems and market data are in Frankfurt, but our traders and some clients are in Amsterdam. Design the application that lets them see live prices and place orders.',
      clarify: [
        ['How much data do they need to see?', 'Live prices for about 2,000 instruments; each trader watches a few hundred at a time.', true],
        ['What link do we have between the offices?', 'A leased line of 100 Mb/s; bigger lines cost a lot more every month.', true],
        ['How big is the raw market data?', 'At peak the full feed for those instruments is around 400 Mb/s.', true],
        ['How fast must prices update on screen?', 'People can\'t read faster than a few updates a second; orders should arrive quickly, but this is human trading.', true],
        ['Who are the clients, and what can they do?', 'External clients who can see prices and place orders for their own accounts only.', true],
        ['What if the link fails?', 'Trading must stop safely, and come back cleanly.', false],
      ],
      stages: [
        { ask: 'Can we just send the market data over the link?',
          hints: ['Compare the numbers.'],
          good: ['No: 400 Mb/s raw into a 100 Mb/s line. Something must shrink it, and the requirements tell us what: humans need a few updates a second.'] },
        { ask: 'How do you shrink it?',
          hints: ['What does a screen actually need?'],
          good: ['<b>Filter</b>: send only instruments someone is watching (subscriptions).', '<b>Conflate</b>: per instrument, send the latest value at most ~4 times a second.', '<b>Compress</b>: compact binary messages, deltas against the last value, then a general compressor.', 'Rough size: 2,000 instruments × 4 updates/s × 100 bytes ≈ 6.4 Mb/s, well within the line.'] },
        { ask: 'What does the architecture look like?',
          hints: ['Where does conflation happen?'],
          good: ['Frankfurt: a gateway service that subscribes to market data, conflates and compresses per Amsterdam subscription, and accepts orders.', 'Amsterdam: an edge server that receives one stream and fans it out to every desktop, so the line carries each update once, not once per trader.', 'Orders flow the other way, small and prioritised over price updates (separate connection or quality-of-service).'] },
        { ask: 'How do you handle clients securely?',
          hints: ['They\'re outside the firm.'],
          good: ['Encrypted connections (TLS), authentication, and permissions so each client sees only their instruments and trades only their own account.', 'Client orders pass the same risk checks as ours, with per-client limits; everything is logged.'] },
      ],
      pushbacks: [
        { says: 'The link goes down for 30 seconds.', good: ['Screens show prices as stale; order entry is disabled.', 'Open orders: decide the policy (keep, or cancel on disconnect) and tell users clearly.', 'On reconnect, send a fresh snapshot of every subscribed instrument, then resume deltas. A backup link over an internet VPN is cheap insurance.'] },
        { says: 'You assumed 400 Mb/s was already compressed. It isn\'t.', good: ['Then the raw data compresses well (repetitive fields), but conflation and filtering are still the big wins; compression is a multiplier on top. Ask what the number means before designing around it.'] },
        { says: 'A trader complains a price on screen was wrong when they clicked.', good: ['Conflated prices can be up to a quarter of a second old; the order should carry the price the trader saw, and the system checks it against the current market (a price band) before sending.'] },
        { says: 'We\'ll have 200 traders next year.', good: ['The edge server makes the line\'s load independent of the number of desktops; scale the edge servers, not the link.'] },
      ],
      diagram: [['Market data (Frankfurt)'], ['Gateway', 'filter, conflate, compress'], ['100 Mb/s line'], ['Amsterdam edge server', 'fan-out to desktops'], ['Trader and client screens'], ['Orders back', 'small, prioritised, risk-checked']],
      model: {
        components: [['Frankfurt gateway', 'Subscriptions, conflation, compression, order intake.'], ['Amsterdam edge server', 'One upstream stream, many local desktops.'], ['Order path', 'Separate, prioritised; same risk checks as internal orders.'], ['Security', 'TLS, authentication, per-client permissions and limits.'], ['Snapshot on reconnect', 'Clean recovery after link failures.']],
        numbers: [['Raw feed', '~400 Mb/s at peak'], ['Line', '100 Mb/s'], ['Conflated', '2,000 × 4/s × 100 B ≈ 6.4 Mb/s'], ['Round trip Amsterdam–Frankfurt', '~4–5 ms by fibre: irrelevant for human trading']],
        tradeoffs: ['Conflation drops intermediate prices: fine for people, wrong for algorithms.', 'A bigger line is simpler but costs every month; processing in Frankfurt costs once.', 'Cancelling client orders on disconnect is safer; keeping them is friendlier. Make it a clear, documented choice.'],
      },
    },

    // ---------------------------------------------------------------- no trading knowledge needed
    // Optiver's invitation says the role-play needs no trading knowledge. These four are startups
    // outside finance, so the practice is the method (ask, size, design, defend) on unfamiliar ground.
    {
      id: 'sd-tickets', title: 'Concert tickets on sale at 10:00', src: OURS, system: true, general: true, minutes: 60,
      prompt: 'You\'re the CTO of a startup that sells concert tickets online. A huge artist\'s tour goes on sale on Friday at 10:00: 20 stadium shows of 60,000 seats each. Design the system that sells them. Ask me anything you need.',
      clarify: [
        ['How many people will try to buy at 10:00?', 'About 2 million people, most of them in the first few minutes.', true],
        ['Do buyers pick exact seats, or just a section?', 'They pick a show, a section and how many tickets (up to 6); we give them the best seats left in that section, together.', true],
        ['How long does a buyer have to pay once seats are theirs?', 'We hold the seats for 10 minutes. If they haven\'t paid by then, the seats go back on sale.', true],
        ['What\'s the worst thing that could go wrong?', 'Selling the same seat to two people. A close second: the site falling over at 10:00, live on the news.', true],
        ['How do payments work?', 'Through a card payment provider\'s API. A call takes 1–3 seconds and occasionally times out.', true],
        ['Will bots and resellers try to buy everything?', 'Yes. The limit is 6 tickets per person, and we want real fans to have a fair chance.', false],
        ['What team and budget do we have?', 'Eight engineers. We run in the cloud and pay for what we use, so we can add servers for the day.', false],
        ['What happens after someone buys?', 'Tickets go to their app and email. Refunds are rare and handled by hand.', false],
      ],
      stages: [
        { ask: 'Summarise the requirements back to me, with numbers.',
          hints: ['How many seats, how many people, how fast do they arrive?', 'Which single thing must never happen?'],
          good: ['"20 × 60,000 = 1.2 million seats; 2 million people in about 5 minutes, so ~6,700 new visitors a second, each loading several pages; at ~2.5 tickets an order, roughly 480,000 orders; never sell a seat twice; hold seats 10 minutes; a slow, unreliable payment provider."', 'Point out the shape: a huge spike of reads (browsing, refreshing) and a much smaller, critical stream of writes (holding seats).'] },
        { ask: 'What are the main components?',
          hints: ['Follow one buyer from opening the page to getting a ticket.', 'Which parts can be cached, and which must be exact?'],
          good: ['<b>Static site on a CDN</b>: pages, images and scripts served from caches near users.', '<b>Waiting room</b>: a queue that lets buyers in at the rate the system can serve.', '<b>Seat service</b>: owns every seat\'s state (free, held until a time, sold) and does holds atomically.', '<b>Checkout and payments</b>: talks to the card provider; turns a hold into a sale.', '<b>Orders database</b>, <b>ticket delivery</b> (app and email) and <b>monitoring</b>.'] },
        { ask: 'How do you make sure a seat is never sold twice?',
          hints: ['Two buyers ask for the last two seats in a section at the same moment.', 'Who is allowed to change a seat\'s state?'],
          good: ['Make "check the seats are free and hold them" one <b>atomic</b> step. Either a database transaction with a conditional update (hold these seats only where status is free; if fewer rows change than requested, roll back), or a single seat service per show that handles requests one at a time.', 'Give each show its own partition: 20 independent owners, so no global lock.', 'A hold records an expiry time. A sale needs a live hold; an expired hold is free again.'] },
        { ask: 'How do you survive 10:00?',
          hints: ['2 million people, but only so many seats can be held per second.', 'What does a buyer who\'s waiting actually need?'],
          good: ['<b>Waiting room</b>: everyone who arrives before 10:00 gets a random place in the queue (fair, so arriving early or running bots doesn\'t win); after that, first come first served. Admit buyers at a rate the seat service can handle, and show each one their position.', 'Serve everything that isn\'t a hold from caches: the CDN for pages, and availability counts refreshed every second or two. Being a second out of date on "seats left" is fine; the hold is the source of truth.', 'Scale out the stateless web servers in advance and load-test at more than the expected peak.'] },
        { ask: 'Walk me through checkout, given the payment provider can time out.',
          hints: ['What if the card was charged but we never heard back?'],
          good: ['Hold seats → create an order in "pending payment" with an <b>idempotency key</b> → call the provider with that key → on success mark the order paid and the seats sold, in one transaction.', 'On a timeout, don\'t guess: ask the provider for the payment\'s status using the key, or wait for its webhook. Retrying with the same key can\'t charge twice.', 'Keep the hold while a payment is unresolved, and reconcile against the provider\'s records afterwards.'] },
        { ask: 'What happens to seats whose hold runs out?',
          hints: ['Do you need a timer per seat?'],
          good: ['No timer needed: a hold is just "held until 10:14". Any request treats a held seat whose expiry has passed as free, so seats return to sale on their own.', 'A background sweeper can tidy expired holds and update the counts, but correctness doesn\'t depend on it.'] },
      ],
      pushbacks: [
        { says: 'The payment provider charged a card but timed out before replying. The buyer tries again.', good: ['The retry uses the same idempotency key, so the provider returns the first result instead of charging again.', 'The order stays "pending payment" with its seats held until the status is known, from a status query or the webhook.'] },
        { says: 'Your database can\'t keep up at 10:00.', good: ['Check the numbers first: ~480,000 orders over about half an hour is ~270 holds a second, which is modest for a well-indexed database. The load is mostly reads, so cache them.', 'If one show is hot, split it further by section: holds in different sections never touch the same rows.'] },
        { says: 'Bots buy most of the tickets in the first minute.', good: ['The random queue order for everyone waiting before 10:00 removes the advantage of arriving first.', 'Limits per account and per card, verified accounts or a presale code for fans, and blocking traffic that behaves like a script.'] },
        { says: 'The waiting room itself falls over.', good: ['Keep it simple and stateless: it hands out signed tokens saying "admit after position N", served from the CDN and many small servers. If it restarts, tokens already issued still work.'] },
        { says: 'The page said 50 seats were left, but my hold failed.', good: ['Counts are cached and a second or two old; the hold is the truth. Tell the buyer honestly and offer the next best section straight away.'] },
        { says: 'How do you test this before Friday?', good: ['A load test above the expected peak against a full copy of the system, a dress rehearsal with a smaller sale, and a runbook for the day: who watches what, and how to slow the queue if something struggles.'] },
      ],
      diagram: [['Buyers'], ['CDN', 'pages, images, cached counts'], ['Waiting room', 'random order before 10:00, admits at a set rate'], ['Seat service', 'one owner per show; atomic holds with expiry'], ['Checkout', 'idempotency keys, payment provider'], ['Orders database + ticket delivery']],
      model: {
        components: [
          ['CDN and static site', 'Absorbs the read spike; nothing critical depends on it.'],
          ['Waiting room', 'Fair ordering and a controlled admission rate; stateless signed tokens.'],
          ['Seat service', 'Per-show (or per-section) owner of seat state; atomic check-and-hold; holds expire by time.'],
          ['Checkout', 'Order state machine (pending payment, paid, expired); idempotent payment calls; reconciliation.'],
          ['Orders database', 'Durable record of every hold, order and sale.'],
          ['Monitoring and controls', 'Queue length, hold rate, payment errors; a way to slow admission.'],
        ],
        numbers: [['Seats', '20 shows × 60,000 = 1.2 million'], ['Arrivals', '2 million people over ~5 minutes ≈ 6,700 a second'], ['Orders', '~2.5 tickets each → about 480,000'], ['Hold rate if it sells out in 30 minutes', '480,000 ÷ 1,800 s ≈ 270 a second']],
        tradeoffs: ['A waiting room makes buyers wait, but keeps the system up and the sale fair.', 'Cached availability is slightly stale, but only holds need to be exact.', 'Holding seats during payment protects buyers but takes seats off sale for up to 10 minutes.', 'Partitioning by show keeps holds fast and simple, but a report across all shows has to combine partitions.'],
      },
    },
    {
      id: 'sd-delivery', title: 'Food delivery in one city', src: OURS, system: true, general: true, minutes: 60,
      prompt: 'You\'re the CTO of a food delivery startup launching in one city. Customers order from restaurants in an app, and couriers on bikes collect and deliver the food. Design the system.',
      clarify: [
        ['How many orders, and when?', 'About 20,000 a day, mostly at lunch and dinner. The busiest hour has about 3,000.', true],
        ['How many restaurants and couriers?', '1,500 restaurants. Up to 800 couriers on shift at once.', true],
        ['How do we know where couriers are?', 'The courier app sends its GPS position every 5 seconds while they\'re on shift.', true],
        ['How do we choose which courier takes an order?', 'That\'s up to us. Restaurants want food collected while it\'s hot; customers want an accurate arrival time.', true],
        ['What must never go wrong?', 'Charging a customer for food that never arrives, or a restaurant never seeing an order.', true],
        ['What does the customer see?', 'The order\'s progress, and the courier on a map once the food is picked up.', false],
        ['How do restaurants receive orders?', 'On a tablet app in the kitchen. Some restaurants\' wifi is unreliable.', false],
        ['What team do we have?', 'Four engineers, and three months to launch.', false],
      ],
      stages: [
        { ask: 'Summarise the requirements, with numbers. What do the numbers tell you?',
          hints: ['Turn "3,000 in the busiest hour" into a rate per second.', 'How many GPS updates a second?'],
          good: ['"About 1 order a second at peak; 800 couriers × one position per 5 s = 160 updates a second; 1,500 restaurants; four engineers."', 'The numbers are small. This design is about <b>correctness and simplicity</b>, not scale: one well-built service and one database can carry it. Saying so is a good answer, not a lazy one.'] },
        { ask: 'What are the main components?',
          hints: ['Three apps talk to you. What sits behind them?'],
          good: ['Three apps: <b>customer</b>, <b>restaurant tablet</b>, <b>courier</b>.', 'One <b>backend service</b> (a well-organised monolith) with modules for orders, dispatch, locations and payments, over a <b>relational database</b>.', 'A <b>location store</b> in memory for each courier\'s latest position; a <b>payment provider</b>; <b>push notifications</b>.'] },
        { ask: 'What states does an order go through, and who moves it between them?',
          hints: ['Write the happy path first, then the ways out of it.'],
          good: ['Placed → paid (card authorised) → accepted by restaurant → courier assigned → picked up → delivered.', 'Ways out: rejected by restaurant, not accepted in time, cancelled by customer, failed delivery; each says what happens to the money.', 'Each transition has one owner (customer, restaurant, courier or the system) and is checked, so an order can\'t jump from placed to delivered.'] },
        { ask: 'How do you assign a courier to an order?',
          hints: ['When should the courier arrive at the restaurant?', 'How do you find nearby couriers without checking all 800?'],
          good: ['Assign so the courier arrives when the food is ready: the restaurant gives a preparation time, and you pick a free courier whose travel time to the restaurant fits it.', 'Find candidates with a grid over the map: put each courier in a cell by position, and look at the restaurant\'s cell and its neighbours. With 800 couriers even checking all of them is cheap, but the grid scales.', 'Later improvement: give one courier two orders from the same restaurant or route.'] },
        { ask: 'How do you make sure the restaurant actually sees the order?',
          hints: ['The tablet\'s wifi drops.'],
          good: ['The tablet must <b>acknowledge</b> each order. No acknowledgement within a minute or two → alert support, ring the restaurant, and if still nothing, cancel and release the payment.', 'Only <b>authorise</b> the card when the order is placed, and <b>capture</b> (actually take the money) once the restaurant accepts, so a lost order never costs the customer.'] },
      ],
      pushbacks: [
        { says: 'A courier\'s phone loses signal for two minutes.', good: ['Keep the last known position with its time, and show it as "last seen" rather than pretending it\'s live.', 'Don\'t reassign at once: tunnels and dead spots are normal. Reassign only if the courier is silent well past a threshold and hasn\'t picked up yet.'] },
        { says: 'Payment succeeded, then our server crashed before saving the order.', good: ['Save the order as "pending payment" <b>before</b> calling the provider, with an idempotency key. On restart, check pending orders against the provider (or its webhooks) and finish or release each one.'] },
        { says: 'A customer cancels after the kitchen has started cooking.', good: ['That\'s a business rule the state machine enforces: before acceptance, a full refund; after, maybe partial. Make the rule explicit and decide who pays the restaurant.'] },
        { says: 'We\'re launching in 30 cities next year.', good: ['Cities are naturally independent: partition orders, dispatch and locations by city, with the same code. Accounts and payments stay shared.'] },
        { says: 'Shouldn\'t we use microservices from day one?', good: ['With four engineers, no: a modular monolith is faster to build and debug. Keep clear module boundaries so the busiest part (probably dispatch or locations) can be split out when load or team size calls for it.'] },
        { says: 'Customers complain the arrival time is wrong.', good: ['Record predicted and actual times for every order, and learn travel and preparation times per restaurant and time of day from that history. Show a range rather than a single minute.'] },
      ],
      diagram: [['Customer, restaurant and courier apps'], ['Backend service', 'orders, dispatch, payments modules'], ['Relational database', 'orders and their state'], ['Location store', 'latest position per courier, in memory'], ['Payment provider', 'authorise, then capture'], ['Push notifications']],
      model: {
        components: [
          ['Backend (modular monolith)', 'Orders, dispatch, locations, payments as modules in one service.'],
          ['Order state machine', 'Every transition owned and checked; each exit path says what happens to the money.'],
          ['Dispatch', 'Matches food-ready time to courier travel time; grid lookup for nearby couriers.'],
          ['Location store', 'Latest position per courier in memory; history to cheap storage for analysis.'],
          ['Payments', 'Authorise on order, capture on acceptance; idempotency keys and reconciliation.'],
          ['Restaurant acknowledgement', 'Timeouts and escalation so no order is silently lost.'],
        ],
        numbers: [['Busiest hour', '3,000 orders ≈ 1 a second'], ['Courier positions', '800 × one per 5 s = 160 a second'], ['Customers watching the map', 'at most ~3,000 orders × one request per 5 s ≈ 600 a second'], ['Location store size', '800 couriers × ~50 bytes ≈ 40 KB']],
        tradeoffs: ['A monolith is quicker for a small team but must be split later if parts grow unevenly.', 'Authorise-then-capture protects customers but adds a payment step to track.', 'Waiting longer before reassigning a silent courier avoids churn but delays the rare real problem.'],
      },
    },
    {
      id: 'sd-chat', title: 'A team chat app', src: OURS, system: true, general: true, minutes: 60,
      prompt: 'You\'re the CTO of a startup building a chat app for companies: channels and direct messages, where a message appears straight away for everyone in the conversation. Design the backend.',
      clarify: [
        ['How many users and messages?', '200,000 users across 1,000 companies; up to 100,000 online at once. About 10 million messages a day, mostly in working hours, peaking around 1,000 a second.', true],
        ['How big are channels?', 'Most have under 50 members, but some company-wide channels have 10,000.', true],
        ['How fast must a message appear?', 'Within a second for everyone online in that conversation.', true],
        ['What about people who are offline?', 'When they come back they must see everything they missed, in the right order. Direct messages also trigger a phone notification.', true],
        ['Does everyone have to see messages in the same order?', 'Yes, within a conversation, everyone sees the same order.', true],
        ['Do we keep messages, and can people search them?', 'Kept forever, and searchable.', false],
        ['Files?', 'Up to 100 MB each.', false],
        ['Security?', 'One company must never see another\'s data. Encrypted in transit and at rest.', false],
      ],
      stages: [
        { ask: 'Summarise the requirements, with numbers.',
          hints: ['A message to a channel is delivered to every online member: multiply.', 'How much text a day?'],
          good: ['"Peak ~1,000 messages a second; if ~20 members of each conversation are online, ~20,000 deliveries a second, and one message to a 10,000-person channel is 10,000 deliveries by itself; ~100,000 open connections; 10 million × ~200 bytes ≈ 2 GB of text a day."', 'The hard parts: fan-out to many recipients, ordering, and catching up after being offline.'] },
        { ask: 'What are the main components?',
          hints: ['How does a message reach a phone that\'s just sitting there?'],
          good: ['<b>Connection gateways</b>: hold each online client\'s long-lived connection (a WebSocket) and push messages down it.', '<b>Message service</b>: accepts a message, stores it, and hands it on for delivery.', '<b>Message store</b>, partitioned by conversation.', '<b>Pub/sub</b> between the message service and the gateways; <b>push notifications</b> for offline users.', '<b>File storage</b> (object store plus CDN) and a <b>search index</b>, both off the sending path.'] },
        { ask: 'How do you guarantee everyone sees messages in the same order?',
          hints: ['Different servers\' clocks disagree.', 'Who decides the order?'],
          good: ['Give each conversation a single writer (route by conversation id) that assigns an increasing <b>sequence number</b> as it stores each message. That number, not a clock, is the order.', 'Clients display by sequence number; a missing number means a gap, so the client fetches it.'] },
        { ask: 'Follow a message from the sender to everyone online.',
          hints: ['When do you tell the sender it worked?'],
          good: ['Sender → gateway → message service: store it with its sequence number, then acknowledge to the sender. Stored first means it can\'t be lost.', 'Publish it on the conversation\'s topic; every gateway with a member of that conversation connected receives it once and pushes it to its local connections.', 'Members who aren\'t connected are picked up by the notification service if the message is a direct message or mentions them.'] },
        { ask: 'Someone opens the app after a week away. What happens?',
          hints: ['What does the client need to remember?'],
          good: ['The client remembers the last sequence number it has per conversation and asks for everything after it, newest conversations first, a page at a time.', 'The same mechanism repairs any gap during normal use, so delivery can be "best effort, then fill gaps".'] },
      ],
      pushbacks: [
        { says: 'A gateway crashes with 20,000 people connected to it.', good: ['Their apps reconnect through the load balancer to other gateways and catch up from their last sequence numbers. Nothing is lost, because messages are stored before they are delivered.'] },
        { says: 'A user\'s message was sent twice after their phone retried.', good: ['The app gives each message its own id before sending; the message service ignores an id it has already stored and returns the original acknowledgement.'] },
        { says: 'The CEO posts in the 10,000-person channel and everything slows down.', good: ['Fan out once per gateway, not once per person: each gateway receives the message once and delivers it to its own local members.', 'Send notifications in batches and only to people who have them turned on; rate-limit posting in huge channels.'] },
        { says: 'One customer is ten times bigger than the rest.', good: ['Partition by conversation, not by company, so one big company spreads across many partitions. Watch for single hot conversations and give them room.'] },
        { says: 'Search across years of messages is slow.', good: ['A separate search index, updated asynchronously from the message store and partitioned by company (which also enforces separation). Never search the main store on the request path.'] },
        { says: 'Two people type at the same moment and see different orders on their screens.', good: ['Each app shows its own message as "sending" until it is acknowledged, then puts it in place by its server sequence number. The server\'s order is the only order.'] },
      ],
      diagram: [['Apps'], ['Connection gateways', 'WebSockets, ~100,000 connections'], ['Message service', 'one writer per conversation, sequence numbers'], ['Message store', 'partitioned by conversation'], ['Pub/sub to gateways', 'each gateway gets each message once'], ['Notifications, files, search', 'off the sending path']],
      model: {
        components: [
          ['Connection gateways', 'Hold live connections; deliver to local members; stateless apart from connections.'],
          ['Message service', 'Single writer per conversation; assigns sequence numbers; stores before acknowledging.'],
          ['Message store', 'Partitioned by conversation id; read by sequence range for catch-up.'],
          ['Pub/sub', 'Topic per conversation; gateways subscribe for their connected members.'],
          ['Notifications', 'Phone notifications for direct messages and mentions to offline users.'],
          ['Search and files', 'Asynchronous index per company; object store and CDN for files.'],
        ],
        numbers: [['Messages', '10 million a day, peak ~1,000 a second'], ['Deliveries at peak', '~1,000 × ~20 online members ≈ 20,000 a second'], ['Text stored', '10 million × ~200 bytes ≈ 2 GB a day, ~730 GB a year'], ['Connections', '~100,000 at peak, spread over a handful of gateways']],
        tradeoffs: ['A single writer per conversation gives a clean order but caps one conversation\'s throughput (far above what people can type).', 'Storing before delivering adds a little latency but means a crash never loses a message.', 'Best-effort delivery plus gap filling is simpler than guaranteed delivery to every device.'],
      },
    },
    {
      id: 'sd-scooters', title: 'An e-scooter fleet', src: OURS, system: true, general: true, minutes: 60,
      prompt: 'You\'re the CTO of an e-scooter rental startup in one city. Riders find a scooter in the app, unlock it, ride, and pay by the minute. Design the system, including how it talks to the scooters.',
      clarify: [
        ['How many scooters and rides?', '5,000 scooters. At peak about 2,000 rides are in progress at once.', true],
        ['How do scooters talk to us?', 'Each has a mobile data SIM. It can send its position and battery level, and receive commands such as unlock and lock. Coverage is patchy in places, such as underpasses.', true],
        ['How often should scooters report?', 'That\'s our choice. Reporting more often drains the battery and costs mobile data.', true],
        ['How fast must unlocking be?', 'Within a few seconds of tapping, or riders give up and walk.', true],
        ['How is a ride charged?', 'An unlock fee plus a price per minute, charged when the ride ends. A ride must never be lost or charged twice.', true],
        ['Are there rules about where riders can go?', 'The city sets no-parking and slow zones.', false],
        ['Who else uses the system?', 'Staff who collect scooters to charge and repair them, and the city wants monthly usage reports.', false],
      ],
      stages: [
        { ask: 'Summarise the requirements, with numbers.',
          hints: ['Pick reporting rates for riding and parked scooters, then multiply.'],
          good: ['"Report every 10 s while riding and every 5 minutes while parked: 2,000 ÷ 10 + 3,000 ÷ 300 = 210 messages a second; ~100 bytes each, so ~18 million messages and ~1.8 GB a day; unlock in a few seconds over a slow, patchy network; never lose or double-charge a ride."', 'The volume is small; the hard part is that scooters are often unreachable.'] },
        { ask: 'What are the main components?',
          hints: ['Two kinds of client: phones and scooters.'],
          good: ['<b>Scooter firmware</b> and a <b>device gateway</b> (a message broker built for devices, such as MQTT) that keeps each scooter\'s connection.', '<b>Telemetry ingest</b> → a <b>latest-state store</b> (where each scooter is, its battery) and a <b>history store</b>.', '<b>Ride service</b> with a state machine per ride; <b>pricing and payments</b>.', '<b>Rider app API</b>, an <b>operations dashboard</b>, and <b>reports</b> built from history.'] },
        { ask: 'Walk me through an unlock.',
          hints: ['When exactly does the ride start?', 'What if the scooter never answers?'],
          good: ['App → ride service: create the ride as "unlocking" and authorise the card → send an unlock command with a unique id through the device gateway → the scooter unlocks and replies with the time it unlocked → the ride becomes "riding" from that time.', 'No reply within a few seconds → mark the ride failed, release the card authorisation, and tell the rider to try another scooter. No reply means no charge.'] },
        { ask: 'A scooter loses signal mid-ride. What happens?',
          hints: ['The scooter can still keep its own records.'],
          good: ['The scooter keeps working: it stores positions and events (including "locked at 14:32") with its own timestamps from GPS time, and sends them when it reconnects.', 'The ride service ends the ride using the scooter\'s lock time, not the time the message arrived, so a tunnel doesn\'t add minutes to the bill.'] },
        { ask: 'How do riders find a scooter near them?',
          hints: ['You don\'t want to check all 5,000 for every app open.'],
          good: ['Keep available, parked scooters in a grid (or geohash) index by position; a lookup checks the rider\'s cell and its neighbours.', 'The latest-state store updates the index as scooters report; a scooter that goes silent too long is hidden from riders.'] },
      ],
      pushbacks: [
        { says: 'A rider locks the scooter in an underground car park with no signal.', good: ['The scooter records the lock time and sends it when it can. Meanwhile the app shows "ending ride" and the rider can confirm in the app. If nothing arrives, close the ride at the last time it was seen moving and review it.'] },
        { says: 'The unlock command is delivered twice.', good: ['The command has a unique id; the scooter ignores one it has already carried out, and the ride service ignores a duplicate reply.'] },
        { says: 'A scooter\'s position jumps 3 km in 10 seconds.', good: ['That\'s faster than a scooter can go: treat it as a GPS error, keep the last good position, and flag the scooter if it keeps happening.'] },
        { says: 'A rider says they were charged for three hours.', good: ['Keep the full ride timeline (commands, replies, positions) so support can see what happened. Automatically flag rides with no movement for a long time, and cap them.'] },
        { says: 'Reporting every 10 seconds drains batteries too fast.', good: ['Report adaptively: more often when moving or near a no-parking zone, less often on straight roads; send in batches. The reporting rate is a trade-off between battery, data cost and how fresh the map is.'] },
        { says: 'We\'re launching in 10 more cities.', good: ['Each city is independent: partition scooters, rides and zones by city, with shared accounts and payments.'] },
      ],
      diagram: [['Scooters', 'mobile SIM, store and forward'], ['Device gateway', 'MQTT-style broker, commands with ids'], ['Telemetry ingest', 'latest state + history'], ['Ride service', 'state machine, scooter timestamps'], ['Rider app API', 'grid lookup for nearby scooters'], ['Payments, ops dashboard, reports']],
      model: {
        components: [
          ['Device gateway', 'Long-lived scooter connections; delivers commands with unique ids; receives telemetry.'],
          ['Latest-state store', 'Position, battery and status per scooter; grid index of available scooters.'],
          ['Ride service', 'Unlocking → riding → ended (or failed); times taken from the scooter.'],
          ['Payments', 'Authorise at unlock, charge at the end, idempotent and reconciled.'],
          ['History store', 'Every message for support, operations and the city\'s reports.'],
          ['Scooter firmware', 'Stores events while offline and sends them later; ignores duplicate commands.'],
        ],
        numbers: [['Telemetry', '2,000 riding ÷ 10 s + 3,000 parked ÷ 300 s = 210 messages a second'], ['History', '210 × 86,400 ≈ 18 million messages a day, ~1.8 GB at 100 bytes each'], ['Unlock budget', 'a few seconds end to end, over mobile links that can take hundreds of milliseconds']],
        tradeoffs: ['Reporting more often gives a fresher map but costs battery and data.', 'Trusting the scooter\'s clock is fairer to riders but needs the scooter\'s time to be right (GPS time helps).', 'Failing an unlock quickly frustrates some riders but never charges for a scooter that didn\'t open.'],
      },
    },
  ];

  QT.design = { PROBLEMS, RUBRIC, SYS_RUBRIC, REPORTS, GUIDE, byId: (id) => PROBLEMS.find((p) => p.id === id) };
})();
