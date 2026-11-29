/* Interview 2: LeetCode "build a system" problems. Each is a class whose methods are a stream of
   instructions, the shape of Optiver's live coding problem: an order book, a position keeper, a feed
   handler. Grouped by what they resemble; every entry says which trading system it mirrors and,
   behind a question, the data structures that make it fast. All free; numbers, titles, difficulty
   and the free flag were checked against LeetCode on 29 Nov 2026. Ticks share state.code.r2plan.done
   (ids leet-N) with the daily plan. */
(function () {
  'use strict';
  const store = QT.store, esc = (s) => QT.escapeHtml(String(s ?? '')), $ = (sel) => document.querySelector(sel);

  // [number, slug, title, difficulty, what it's like, the structures]
  const GROUPS = [
    { id: 'book', title: 'Order books and matching', blurb: 'The closest to an order book: resting interest on each side, the best price found fast, and matches or cancels that change it.', rows: [
      [1801, 'number-of-orders-in-the-backlog', 'Number of Orders in the Backlog', 'Medium', 'A matching engine: incoming buys trade against the cheapest resting sells, and the other way round; what is left rests.', 'Two heaps: a max-heap of buys by price, a min-heap of sells. Match while the best prices cross, with partial fills, then push the remainder.'],
      [3815, 'design-auction-system', 'Design Auction System', 'Medium', 'One side of a book per item: add, amend and cancel bids, and ask for the best bid at any moment.', 'A dict (user, item) → amount for amends and cancels, and per item a heap of (−amount, −user) with lazy deletion: skip heap tops that no longer match the dict.'],
      [2034, 'stock-price-fluctuation', 'Stock Price Fluctuation', 'Medium', 'A price feed with corrections: prints arrive out of order or are revised, and you report the latest, highest and lowest.', 'A dict time → price, the latest time seen, and a max-heap and min-heap of (price, time) with lazy deletion against the dict.'],
      [3829, 'design-ride-sharing-system', 'Design Ride Sharing System', 'Medium', 'FIFO matching of two queues, like orders at one price level, with cancels.', 'Two deques plus a set of cancelled riders; pop cancelled ones from the front when matching.'],
      [1912, 'design-movie-rental-system', 'Design Movie Rental System', 'Hard', 'Several venues quoting the same thing: the cheapest offers per movie, rentals that take quotes off, returns that put them back.', 'Per movie a sorted set of (price, shop) for unrented copies, and one sorted set of (price, shop, movie) for rented ones (sortedcontainers.SortedList, or a heap with lazy deletion).'],
      [2353, 'design-a-food-rating-system', 'Design a Food Rating System', 'Medium', 'The best price per instrument while prices keep changing.', 'A dict food → (rating, cuisine) and per cuisine a heap of (−rating, name) with lazy deletion.'],
      [2349, 'design-a-number-container-system', 'Design a Number Container System', 'Medium', 'Order ids that move between prices: find the smallest id resting at a price.', 'A dict index → number and per number a min-heap of indices, skipping stale tops.'],
      [3408, 'design-task-manager', 'Design Task Manager', 'Medium', 'Orders with priorities that can be amended or cancelled, and the top one executed.', 'A dict task → (user, priority) and one heap of (−priority, −task) with lazy deletion.'],
      [3885, 'design-event-manager', 'Design Event Manager', 'Medium', 'Amend and take the best: the same pattern on a single queue.', 'A dict id → priority and a heap of (−priority, id); an entry is live only if it matches the dict.'],
      [2102, 'sequentially-ordinal-rank-tracker', 'Sequentially Ordinal Rank Tracker', 'Hard', 'Ranking quotes where the query moves down one rank each call.', 'Two heaps split at the current rank: a min-heap of the best k, a max-heap of the rest, rebalanced on each add and get.'],
    ] },
    { id: 'accounts', title: 'Accounts, positions and rules', blurb: 'State per account plus validation: the shape of a position keeper or a pre-trade risk check. Reject bad instructions without changing anything.', rows: [
      [2043, 'simple-bank-system', 'Simple Bank System', 'Medium', 'Accounts with balances and rejected transfers: a position keeper with risk checks.', 'An array of balances; validate every account number and the balance before changing anything.'],
      [2241, 'design-an-atm-machine', 'Design an ATM Machine', 'Medium', 'Fill a request greedily from fixed sizes, and change nothing if it can\'t be filled, like an all-or-nothing order.', 'Counts per note size. Plan the withdrawal largest note first on a copy; commit only if it reaches exactly zero.'],
      [1396, 'design-underground-system', 'Design Underground System', 'Medium', 'Match a start event to its end event, then keep running averages: like order-to-fill latency stats.', 'A dict id → (station, time) for open trips and a dict (from, to) → [total, count].'],
      [1357, 'apply-discount-every-n-orders', 'Apply Discount Every n Orders', 'Medium', 'A per-order rule that depends on how many orders came before.', 'A dict product → price and a counter of orders.'],
      [2408, 'design-sql', 'Design SQL', 'Medium', 'A tiny in-memory store with validation on every call.', 'A dict table → (column count, next id, dict id → row); check the table, id and column before acting.'],
      [3484, 'design-spreadsheet', 'Design Spreadsheet', 'Medium', 'Parse an instruction string and evaluate it against state.', 'A dict cell → value; parse "=X+Y" and treat a missing cell as 0.'],
      [1797, 'design-authentication-manager', 'Design Authentication Manager', 'Medium', 'Sessions that expire unless renewed, like heartbeats on an exchange session.', 'A dict token → expiry; renew only unexpired tokens; count by scanning, or keep an ordered dict to drop expired ones from the front.'],
      [1603, 'design-parking-system', 'Design Parking System', 'Easy', 'Limits per category: the simplest risk limit.', 'Three counters; accept only while the limit isn\'t reached.'],
      [2286, 'booking-concert-tickets-in-groups', 'Booking Concert Tickets in Groups', 'Hard', 'Allocate capacity in rows with two kinds of request; the hard version of a limit check.', 'A segment tree over rows holding the max free seats and the sum of free seats.'],
    ] },
    { id: 'alloc', title: 'Allocation: ids, seats and memory', blurb: 'Hand out the lowest free resource and take it back: order ids, connection slots, buffers.', rows: [
      [1845, 'seat-reservation-manager', 'Seat Reservation Manager', 'Medium', 'Hand out the lowest free id and take ids back.', 'A min-heap of returned seats plus a counter for seats never handed out.'],
      [2336, 'smallest-number-in-infinite-set', 'Smallest Number in Infinite Set', 'Medium', 'The same with an unbounded pool.', 'A counter for the next new number, plus a heap and a set for numbers added back.'],
      [2502, 'design-memory-allocator', 'Design Memory Allocator', 'Medium', 'First-fit allocation of blocks, the way a pool allocator hands out buffers.', 'An array of owner ids (n ≤ 1000) scanned for the first free run, or a sorted list of free intervals.'],
      [855, 'exam-room', 'Exam Room', 'Medium', 'Place new arrivals as far from others as possible; remove on leave.', 'A sorted list of occupied seats; check the gaps, including the two ends.'],
    ] },
    { id: 'stream', title: 'Feeds, streams and windows', blurb: 'Events arrive one at a time and each call must be cheap: a feed handler, rolling stats, a recent-trades window.', rows: [
      [1656, 'design-an-ordered-stream', 'Design an Ordered Stream', 'Easy', 'A feed handler in miniature: hold out-of-order messages and release them once the gap fills.', 'An array by id and a pointer to the next id to release.'],
      [2424, 'longest-uploaded-prefix', 'Longest Uploaded Prefix', 'Medium', 'The highest sequence number with no gap below it.', 'A set of received ids and a pointer that only moves forward.'],
      [3508, 'implement-router', 'Implement Router', 'Medium', 'A bounded message queue with duplicate detection and counts by time range.', 'A deque of packets, a set of (source, destination, time) for duplicates, and per destination a list of times for binary search (left pointer for removals).'],
      [933, 'number-of-recent-calls', 'Number of Recent Calls', 'Easy', 'Messages in the last 3,000 ms: a rate limiter\'s window.', 'A deque of times; pop from the left while older than t − 3000.'],
      [1352, 'product-of-the-last-k-numbers', 'Product of the Last K Numbers', 'Medium', 'A rolling aggregate over the last k values.', 'Prefix products, reset on a zero.'],
      [2526, 'find-consecutive-integers-from-a-data-stream', 'Find Consecutive Integers from a Data Stream', 'Medium', 'Alert when the last k values all equal one level.', 'A counter of the current run length.'],
      [703, 'kth-largest-element-in-a-stream', 'Kth Largest Element in a Stream', 'Easy', 'The k-th best price as new ones arrive.', 'A min-heap capped at size k.'],
      [295, 'find-median-from-data-stream', 'Find Median from Data Stream', 'Hard', 'A running median of prices or latencies.', 'Two heaps: a max-heap of the lower half and a min-heap of the upper half, balanced in size.'],
      [1825, 'finding-mk-average', 'Finding MK Average', 'Hard', 'A trimmed mean over the last m prints, the kind of robust stat used to reject outliers.', 'A deque of the last m values and three sorted lists (lowest k, middle, highest k) with a running sum of the middle.'],
      [239, 'sliding-window-maximum', 'Sliding Window Maximum', 'Hard', 'The high over the last k ticks.', 'A monotonic deque of indices, decreasing in value.'],
      [901, 'online-stock-span', 'Online Stock Span', 'Medium', 'How many days back the price has been at or below today\'s.', 'A monotonic stack of (price, span).'],
      [352, 'data-stream-as-disjoint-intervals', 'Data Stream as Disjoint Intervals', 'Hard', 'Which sequence ranges have arrived: the gap list a feed handler needs to request retransmissions.', 'A sorted list of intervals, merging neighbours on each add.'],
      [3709, 'design-exam-scores-tracker', 'Design Exam Scores Tracker', 'Medium', 'Total volume between two times, from records that arrive in time order.', 'Parallel lists of times and prefix sums; binary search both ends.'],
    ] },
    { id: 'time', title: 'Time, versions and history', blurb: 'Answer "as of time t": a value at a point in time, snapshots, and bucketing events into bars.', rows: [
      [981, 'time-based-key-value-store', 'Time Based Key-Value Store', 'Medium', 'The price of a key as of a time.', 'Per key a list of (time, value) in time order; binary search for the last time ≤ t.'],
      [1146, 'snapshot-array', 'Snapshot Array', 'Medium', 'End-of-day snapshots of positions without copying everything.', 'Per index a list of (snap id, value); binary search on read.'],
      [911, 'online-election', 'Online Election', 'Medium', 'Who was leading at time t, precomputed from a log of events.', 'Precompute the leader after each vote; binary search the times.'],
      [1348, 'tweet-counts-per-frequency', 'Tweet Counts Per Frequency', 'Medium', 'Bucket events into minute, hour or day bars.', 'Per name a sorted list of times; bisect to the range and count per bucket.'],
      [1472, 'design-browser-history', 'Design Browser History', 'Medium', 'State you can step back and forward through, like replaying a log.', 'A list and a pointer; visiting cuts off the forward history.'],
    ] },
    { id: 'cache', title: 'Caches, queues and counters', blurb: 'Building blocks you combine inside a bigger system: eviction, ring buffers, O(1) counts.', rows: [
      [146, 'lru-cache', 'LRU Cache', 'Medium', 'A reference-data cache with eviction.', 'An OrderedDict (or a dict plus a doubly linked list); move to the end on use, pop the oldest.'],
      [460, 'lfu-cache', 'LFU Cache', 'Hard', 'Eviction by frequency, ties by age.', 'A dict key → (value, freq), per frequency an OrderedDict of keys, and the current minimum frequency.'],
      [432, 'all-oone-data-structure', 'All O`one Data Structure', 'Hard', 'Counts with the max and min key available in O(1).', 'A doubly linked list of count buckets, each a set of keys, and a dict key → bucket.'],
      [895, 'maximum-frequency-stack', 'Maximum Frequency Stack', 'Hard', 'Pop the most frequent item, newest first among ties.', 'A dict key → count and per count a stack; track the max count.'],
      [2671, 'frequency-tracker', 'Frequency Tracker', 'Medium', 'Counts, and counts of counts.', 'Two counters: value → frequency and frequency → how many values have it.'],
      [622, 'design-circular-queue', 'Design Circular Queue', 'Medium', 'A ring buffer between two components.', 'A fixed array, a head index and a size; indices modulo capacity.'],
      [641, 'design-circular-deque', 'Design Circular Deque', 'Medium', 'A ring buffer used from both ends.', 'The same with a head that moves both ways.'],
      [380, 'insert-delete-getrandom-o1', 'Insert Delete GetRandom O(1)', 'Medium', 'Combining structures so every operation is O(1).', 'A list of values and a dict value → index; delete by swapping with the last.'],
      [155, 'min-stack', 'Min Stack', 'Medium', 'Extra state kept alongside a structure.', 'Each stack entry stores the minimum so far.'],
      [1381, 'design-a-stack-with-increment-operation', 'Design a Stack With Increment Operation', 'Medium', 'A bulk adjustment applied lazily, like a corporate action on positions.', 'A stack and an increments array; push the increment down on pop.'],
      [1670, 'design-front-middle-back-queue', 'Design Front Middle Back Queue', 'Medium', 'Keeping a balance invariant between two halves.', 'Two deques kept balanced in size.'],
    ] },
    { id: 'interval', title: 'Intervals and bookings', blurb: 'Overlaps and coverage: bookings, price ranges, ranges of sequence numbers.', rows: [
      [729, 'my-calendar-i', 'My Calendar I', 'Medium', 'Reject a booking that overlaps an existing one.', 'A sorted list of intervals; check the neighbours with bisect.'],
      [731, 'my-calendar-ii', 'My Calendar II', 'Medium', 'Allow two overlaps but not three: a limit on concurrent use.', 'A list of bookings and a list of double-booked overlaps.'],
      [732, 'my-calendar-iii', 'My Calendar III', 'Hard', 'The maximum concurrency so far.', 'A sweep line: a sorted map of +1 at start and −1 at end.'],
      [715, 'range-module', 'Range Module', 'Hard', 'Track which ranges are covered as ranges are added and removed.', 'A sorted list of disjoint intervals, split and merged on each call.'],
      [2276, 'count-integers-in-intervals', 'Count Integers in Intervals', 'Hard', 'Total coverage as intervals keep arriving.', 'A sorted list of merged intervals and a running total.'],
    ] },
    { id: 'range', title: 'Range queries under updates', blurb: 'Sums or counts over a range while values change: Fenwick and segment trees.', rows: [
      [307, 'range-sum-query-mutable', 'Range Sum Query - Mutable', 'Medium', 'Volume between two price levels while the book changes.', 'A Fenwick tree (binary indexed tree) or a segment tree.'],
      [2080, 'range-frequency-queries', 'Range Frequency Queries', 'Medium', 'How often a value appears in a range of the log.', 'Per value a sorted list of positions; bisect both ends.'],
      [1622, 'fancy-sequence', 'Fancy Sequence', 'Hard', 'Apply "add to all" and "multiply all" lazily, like adjusting every position at once.', 'Store values normalised by a global multiplier and offset, using modular inverses.'],
    ] },
    { id: 'service', title: 'Services and fan-out', blurb: 'Small services: publish to followers, short keys, routing between nodes.', rows: [
      [355, 'design-twitter', 'Design Twitter', 'Medium', 'Publish and subscribe: merge the latest updates from several sources.', 'Per user a list of (time, id) and a set of followees; merge with a heap.'],
      [535, 'encode-and-decode-tinyurl', 'Encode and Decode TinyURL', 'Medium', 'Ids for things, and collisions.', 'A counter or random key and two dicts.'],
      [2642, 'design-graph-with-shortest-path-calculator', 'Design Graph With Shortest Path Calculator', 'Hard', 'Route between nodes as links are added.', 'An adjacency list and Dijkstra per query.'],
    ] },
  ];
  const ALL = GROUPS.flatMap((g) => g.rows);
  const FIRST = [1801, 3815, 2034, 2043, 1656, 3508, 1825, 981];

  const done = () => store.get().code.r2plan.done;
  const tick = (n) => `<input type="checkbox" data-leet="${n}" aria-label="Done"${done()[`leet-${n}`] ? ' checked' : ''}>`;

  function row([n, slug, title, diff, like, how]) {
    return `<li class="lc-sys"><label>${tick(n)} <a href="https://leetcode.com/problems/${slug}/" target="_blank" rel="noopener">${n}. ${esc(title)}</a></label> <span class="chip">${diff}</span>
      <div class="small">${esc(like)}</div>
      <details class="small"><summary>Which structures? Decide first: what must be fast, and what changes on each call?</summary><p>${esc(how)}</p></details></li>`;
  }

  function view(el) {
    const n = ALL.filter(([k]) => done()[`leet-${k}`]).length;
    el.innerHTML = `
      <a class="back" href="#/code/round2">← Interview 2 prep</a>
      <h1>LeetCode: build a system</h1>
      <p class="lede">Problems where you write a class whose methods receive a stream of instructions: add, cancel, update, query. That's the shape of the live coding interview (an order book, a position keeper, a feed handler). The skill is choosing which structures to combine so every call is cheap. ${ALL.length} free problems, grouped by what they resemble.</p>
      <div class="card"><p style="margin:0"><b><span id="lc-n">${n}</span> of ${ALL.length} done.</b> Short on time? Start with ${FIRST.map((k) => { const r = ALL.find(([x]) => x === k); return `<a href="https://leetcode.com/problems/${r[1]}/" target="_blank" rel="noopener">${k}</a>`; }).join(', ')}.</p>
        <p class="small" style="margin:8px 0 0">Do each like the interview: say the operations and how often each is called, pick structures out loud before typing, give each method's cost, then name the edge cases (empty, duplicates, cancel of something unknown).</p></div>
      ${GROUPS.map((g) => `<h2>${esc(g.title)}</h2><p class="small">${esc(g.blurb)}</p><ul class="fd-lc lc-sys-list">${g.rows.map(row).join('')}</ul>`).join('')}
      <h2>The patterns that keep coming up</h2>
      <div class="card"><ul style="margin:0">
        <li><b>Heap with lazy deletion</b>: when items change or are cancelled, push the new version and skip stale tops by checking a dict. Used in about a third of these.</li>
        <li><b>Dict plus an ordered structure</b>: the dict finds an item by id in O(1); the heap, sorted list or deque gives the best or oldest.</li>
        <li><b>Validate, then commit</b>: check everything before changing any state, so a rejected instruction leaves nothing half done.</li>
        <li><b>Deque for a time window</b>: append new, pop old from the left.</li>
        <li><b>Binary search on time-ordered lists</b>: "as of time t" and "between t1 and t2".</li></ul></div>
      <p class="small">Problem numbers, titles, difficulty and free access checked on LeetCode on 29 November 2026. The descriptions and structure notes are ours.</p>
      <div class="row"><a class="btn" href="#/code/round2/live/positions">Live coding mock 1</a><a class="btn ghost" href="#/code/opt-order-book">Limit order book problem</a><a class="btn ghost" href="#/code/round2/guide/class-design">Class design module</a></div>`;
    el.querySelectorAll('[data-leet]').forEach((b) => b.addEventListener('change', () => {
      const id = `leet-${b.dataset.leet}`;
      if (b.checked) done()[id] = 1;
      else delete done()[id];
      store.touchDay();
      store.save();
      $('#lc-n').textContent = ALL.filter(([k]) => done()[`leet-${k}`]).length;
    }));
  }

  QT.round2Leet = { GROUPS, ALL, FIRST, view };
})();
