/* Interview 2: the ladder. Two tracks of six stages that build the skills underneath the mocks one at a
   time: for the system design role-play, recognising which question to ask and when; for live coding,
   going from a spec to a class. Each stage teaches one idea, gives a cue table ("when you hear this, do
   that"), drills recognition with a question back on a wrong pick and a second try, and ends with a
   short exercise to compare with a model answer. Drill ids (qa-N design, ka-N coding) live in
   state.code.r2g with the study guide's checks; a stage is done when all its drills are answered. */
(function () {
  'use strict';
  const store = QT.store, esc = (s) => QT.escapeHtml(String(s ?? ''));

  // A drill: q, opts ([text, '' ] first is right; wrong ones carry a question back), why (shown once right).
  const D = (id, q, opts, why) => ({ id, q, opts, why });

  const DESIGN = [
    {
      id: 'groups', title: 'Why questions come first, and the five kinds',
      goal: 'Know what each kind of question is for, so you can tell which kind is missing.',
      teach: `<p>In the role-play the interviewer holds the requirements and gives them only when asked. A design built on guesses is judged as a guess, so the first ten minutes are questions. But a long list of random questions doesn't help either: every question should be one whose answer would <b>change the design</b>.</p>
        <p>Almost every useful question falls into one of five kinds. Learn them as a checklist you run in your head:</p>
        <ol><li><b>Purpose and users</b>: what is it for, who uses it, people or programs? <i>Decides</i>: the interface, and what "working" means.</li>
        <li><b>Scale</b>: how many instruments, updates a second (average and peak), orders a second, users, growth. <i>Decides</i>: one machine or many, bandwidth, storage.</li>
        <li><b>Speed</b>: how fast must it react, in numbers? Are we competing on speed? <i>Decides</i>: colocation, language, in-memory versus database, network choices.</li>
        <li><b>Failure</b>: what does it cost if it's down, slow or wrong? Any rules (kill switch, audit, limits)? <i>Decides</i>: redundancy, recovery, safety checks.</li>
        <li><b>Constraints</b>: budget, team size, locations, existing systems, deadline. <i>Decides</i>: build or buy, how simple to start.</li></ol>
        <p>A quick test for any question you're about to ask: <b>"If the answer were the opposite, would I build something different?"</b> If not, skip it.</p>`,
      cues: [
        ['You know what it does but not who uses it', 'Purpose and users', 'Ten traders on screens and an automated strategy need very different things.'],
        ['You can\'t say whether it fits on one machine', 'Scale', 'You need rates and sizes before any box-and-arrow drawing means anything.'],
        ['You don\'t know if microseconds matter', 'Speed', 'This single answer decides colocation and most of the hot-path design.'],
        ['You don\'t know what a bad day costs', 'Failure', 'It tells you how much redundancy and checking is worth paying for.'],
        ['You\'re about to pick an expensive option', 'Constraints', 'A startup budget rules out some answers before you suggest them.'],
      ],
      drills: [
        D('qa-1', '"How many instruments do we trade, and how many price updates a second at peak?" is which kind of question?', [['Scale', ''], ['Speed', 'Speed is how fast we must react. Is this asking about time, or about how much?'], ['Purpose and users', 'Does the answer tell you who uses the system, or how much data flows through it?']], 'Counts and rates are scale: they decide bandwidth, storage and whether one machine is enough.'),
        D('qa-2', '"If this system stops for ten minutes, what happens to us?" is which kind?', [['Failure', ''], ['Constraints', 'Constraints are limits you build within (budget, team). Is this about a limit, or about the cost of something going wrong?'], ['Scale', 'Does this answer change how much data you handle, or how hard you work to stay up?']], 'It is the cost of downtime, which decides redundancy and recovery.'),
        D('qa-3', 'You plan to ask "What programming language does the team use?" Apply the test: would the opposite answer change your design?', [['Barely: the architecture is the same; ask later if at all', ''], ['Yes: language is a constraint, so it belongs with the five kinds', 'Would Python versus Java move any box in your diagram, or only matter once you know how fast it must be?'], ['Yes: the language decides the latency, so it comes before speed', 'At what level of latency does language start to matter, and do you know that level yet?']], 'Language matters only once you know speed requirements are extreme. Ask about speed first; language follows from that.'),
        D('qa-4', 'You have asked about scale, speed and failure. Which kind is still missing before you design for a startup?', [['Constraints: budget, team, deadline', ''], ['Scale again: peak versus average volume', 'You already have the rates. What could still rule out your design even if it handled the load perfectly?'], ['None: three kinds are enough to design', 'A startup can\'t afford everything. Which answer would stop you suggesting a second data centre?']], 'For a startup, budget and team size change what is sensible: buy a feed instead of building one, one site instead of two.'),
        D('qa-5', 'Which question best passes the "would the opposite answer change the design?" test?', [['"Do the traders need prices within a millisecond, or is a second fine?"', ''], ['"Should we split this into microservices, or keep one service for now?"', 'Is that asking the interviewer for a requirement, or asking them to make your design choice?'], ['"Is the market data important to the business, and should we protect it?"', 'What answer could they give other than yes, and what would you do differently with it?']], 'A millisecond versus a second is a different system: colocation and in-memory paths versus a simple web app.'),
      ],
      exercise: { prompt: 'Prompt: "We\'re a new trading firm and want our traders to see live prices from one exchange." Write your first five questions, one per kind.', model: `<ol><li><b>Purpose:</b> Who looks at these prices: people on screens, or also automated strategies?</li><li><b>Scale:</b> How many instruments, and how many updates a second at the busiest moment?</li><li><b>Speed:</b> How fresh must a price be on screen: under a millisecond, or is 100 ms fine?</li><li><b>Failure:</b> If prices stop or are stale, what happens: do traders keep trading on old prices?</li><li><b>Constraints:</b> Where are the traders and the exchange, and roughly what budget and team do we have?</li></ol><p>Notice each one has an answer that would change the design. "Do you want it to be good?" never does.</p>` },
      links: [['Study guide: requirements and numbers', '#/code/round2/guide/requirements']],
    },
    {
      id: 'triggers', title: 'Listening for triggers',
      goal: 'Hear a word in the prompt or an answer and know which question it calls for.',
      teach: `<p>You don't need to memorise question lists. Certain words in what the interviewer says are <b>triggers</b>: each one hides an assumption you must turn into a number or a rule. Your job is to notice the word and ask the question it hides.</p>
        <p>Vague words are the main triggers: "fast", "real time", "all", "lots", "reliable", "never", "cheap". Each means something different to different people, so ask for it in numbers or in a concrete scenario: "When you say fast, is that microseconds, milliseconds or seconds?"</p>
        <p>Places and nouns are triggers too. Two locations mean a network link: how far, how much bandwidth. "Orders" means money at risk: limits, a kill switch, confirmations. "History" means storage: how long, and how will it be read.</p>`,
      cues: [
        ['"fast", "real time", "low latency"', 'How fast, in numbers? Are we competing with other firms on it?', 'Real time means seconds to a dashboard and microseconds to a market maker.'],
        ['"all instruments", "every exchange", "lots of data"', 'How many, and how many updates a second at peak?', 'Turns "lots" into bandwidth and machines.'],
        ['Two places ("traders in Amsterdam, exchange in Frankfurt")', 'How far apart, what link do we have, and where must the logic live?', 'Distance sets a latency floor (about 5 µs per km of fibre); the link sets bandwidth.'],
        ['"send orders", "trade"', 'What limits must we enforce, and do we need a kill switch?', 'Orders lose money when wrong; safety checks belong in the design from the start.'],
        ['"never lose", "must not", "always"', 'What exactly must never happen, and what does it cost if it does?', 'Absolute words are expensive; find out which failure really matters.'],
        ['"history", "analysis", "audit"', 'How long do we keep it, and who reads it, how?', 'Decides storage size and whether it is a file archive or a queryable database.'],
        ['"startup", "small team", "quickly"', 'What budget and deadline? Can we buy parts?', 'Rules out building everything yourself.'],
      ],
      drills: [
        D('qa-6', 'The interviewer says: "Our strategies need market data in real time." Your best next question?', [['"When you say real time, how quickly must a price reach the strategy: microseconds, milliseconds?"', ''], ['"Which database should we store the market data in, so the strategies and the traders can both read it fast?"', 'Does that turn "real time" into something you can design for, or jump to a solution?'], ['"How many traders will be watching the strategies, and which screens do they use?"', 'Useful later, but which word did they just use that you can\'t design for yet?']], '"Real time" is the vague trigger word. Pin it down in numbers before anything else.'),
        D('qa-7', '"Our traders sit in London; we trade on an exchange in Frankfurt." Which question does that trigger?', [['"Where must the trading logic run: near the exchange, or with the traders? And what link joins the two sites?"', ''], ['"How many screens does each trader in London have, and do they need charts as well as prices?"', 'What does having two locations add to the design that one location wouldn\'t?'], ['"Which time zone should the system log in, given that the traders and the exchange are an hour apart from each other?"', 'Which property of the distance between them affects the system most: the clock, or the latency and bandwidth?']], 'Two places means a link: latency (London to Frankfurt is about 640 km in a straight line, so over 3 ms one way in fibre, more on real routes) and bandwidth decide where logic sits and what crosses it.'),
        D('qa-8', '"We must never send an order twice." What do you ask?', [['"What should happen if we lose the connection right after sending: retry, or check with the exchange first?"', ''], ['"Should we send orders over TCP, so that the network itself guarantees each order message arrives exactly once?"', 'TCP stops duplicates on one connection. What happens to an order in flight when the connection itself drops?'], ['"Is it acceptable to send an order twice if we cancel the second copy straight away?"', 'They just gave you the rule. Which concrete situation is the risky one for duplicates?']], 'Absolute words hide a specific failure. Here it is the reconnect: you need unique client order ids and to ask the exchange what it received before resending.'),
        D('qa-9', '"We want to keep all the data for analysis." Which trigger is that, and what do you ask?', [['History: "How long do we keep it, and how will people query it: by instrument and time range?"', ''], ['Speed: "How quickly must each message be written to storage after it arrives from the exchange?"', 'Is "analysis" about how quickly data flows in, or about what happens to it afterwards?'], ['Scale: "How many analysts will use the data, and how many queries will they run each day?"', 'Does the number of analysts or the retention period decide how much you store?']], 'Retention × rate × message size gives the storage; the query pattern decides files versus a time-series database.'),
        D('qa-10', 'Which phrase is NOT a trigger worth asking about?', [['"We\'re a trading firm."', ''], ['"It needs to be cheap."', 'What would "cheap" rule out? Can you design without knowing roughly how cheap?'], ['"Prices from all the European exchanges."', 'How many exchanges and updates a second is "all"? Does it matter for bandwidth?']], 'Being a trading firm is the setting, not an assumption you need pinned down. "Cheap" and "all" both hide numbers.'),
        D('qa-11', 'Mid-design, the interviewer says: "Oh, and the risk team wants to see positions too." What does that trigger?', [['A purpose-and-users question: "How fresh must their view be, and do they only read, or can they act, like stopping trading?"', ''], ['Nothing new: add a Risk box that reads positions from the same store the traders use, and carry on', 'Would a risk team that can press a kill switch need the same design as one reading a daily report?'], ['A scale question: "How many positions will the risk team need to see, across how many accounts?"', 'Possibly later. What do you not yet know about what these new users do?']], 'A new user is a new purpose. Their freshness need and whether they act (kill switch) decide the design.'),
      ],
      exercise: { prompt: 'Spot the triggers: "We\'re a small startup. We want to trade US stocks automatically from our office in Amsterdam, as fast as possible, and keep everything for compliance." List each trigger word and the question it calls for.', model: `<ul><li><b>"small startup"</b> → budget, team, deadline; can we buy a market data feed and broker access?</li><li><b>"automatically"</b> → strategies, not people: what limits and kill switch do we need?</li><li><b>"US stocks" + "Amsterdam"</b> → two places, about 6,000 km apart: should the trading logic run in the US near the exchange?</li><li><b>"as fast as possible"</b> → in numbers? Are we competing with market makers (microseconds) or is milliseconds fine?</li><li><b>"keep everything for compliance"</b> → how long, what exactly (orders, fills, prices), and who reads it?</li></ul>` },
      links: [['Role-play: trading BMW in Frankfurt', '#/code/design/sd-frankfurt']],
    },
    {
      id: 'decisions', title: 'Turning answers into decisions',
      goal: 'Know what each answer changes, so you can say "because you said X, I\'ll do Y".',
      teach: `<p>A question is only worth asking if you then <b>use</b> the answer. Interviewers listen for the link: "Because you said latency matters at the microsecond level, the strategy runs on a server colocated at the exchange." That sentence shows the question had a purpose.</p>
        <p>Learn the common answer → decision pairs. They're the same few dozen in almost every trading prompt:</p>`,
      cues: [
        ['Latency: microseconds, competing with others', 'Colocate at the exchange, in-memory hot path, no database or network hops on it', 'Distance and hops dominate; every extra hop costs tens of µs.'],
        ['Latency: 100 ms or more is fine', 'Run anywhere sensible, even the cloud; simplicity wins', 'Don\'t pay for speed nobody needs.'],
        ['Peak 50,000 updates/s, 64-byte messages', '≈ 26 Mb/s: bandwidth is fine on a 1 Gb/s link; check processing time per message', 'Bandwidth is rarely the limit; per-message CPU time often is.'],
        ['A narrow link between sites (say 10 Mb/s)', 'Send less: only the instruments needed, conflate to the latest price, compress', 'You can\'t ship the full feed through it.'],
        ['Must not lose orders or fills', 'Write them to an append-only log before acting; reconcile with the exchange after a restart', 'The log lets you rebuild state; the exchange is the source of truth.'],
        ['Small team, tight budget', 'Buy what isn\'t your edge (feeds, broker access), one site, simple components', 'Spend the team\'s time on the trading logic.'],
        ['A handful of human users', 'A simple UI that polls or subscribes; no big fan-out system', 'Ten users don\'t need a scaling story.'],
        ['Regulators require limits and a kill switch', 'A risk gate on the order path that every order passes, plus a manual and automatic stop', 'Safety must be impossible to bypass.'],
      ],
      drills: [
        D('qa-12', 'They answer: "Prices only go to a dashboard for traders; a second\'s delay is fine." What changes?', [['No colocation or special networking; a simple service pushing updates to the UI is enough', ''], ['Colocate at the exchange anyway, so the dashboard is ready if automated strategies need it later on', 'A second is a million microseconds. What would colocation buy a human reading a screen?'], ['Use kernel-bypass networking on the feed so the dashboard never shows a stale price', 'Would anyone notice a few microseconds saved when a second is acceptable?']], 'Human speed is hundreds of milliseconds. Keep it simple and spend effort elsewhere.'),
        D('qa-13', 'Answer: "We\'re a market maker; if we\'re slower than competitors we get picked off." What follows?', [['Colocate the strategy and order gateway at the exchange and keep the hot path in memory, with no network hops', ''], ['Store every price in a fast database first, so the strategy and the risk checks always read exactly the same data', 'What does a database write cost on the path from price to order?'], ['Run it in a cloud region near the exchange, so it can scale up when the market gets busy', 'How many microseconds is a cloud region from the matching engine, compared with a colocated rack?']], 'Competing on speed means distance and hops matter most: colocation and an in-memory path.'),
        D('qa-14', '100,000 updates a second at 50 bytes each. Is bandwidth the problem on a 1 Gb/s link?', [['No: about 40 Mb/s, 4% of the link; look at processing time instead', ''], ['Yes: about 400 Mb/s, so the link would be close to saturated at peak', 'Multiply it out: 100,000 × 50 bytes × 8 bits. How many megabits is that?'], ['Can\'t tell yet: it depends on how many instruments the updates cover', 'Does the bandwidth depend on the instruments, or only on messages a second and bytes per message?']], '100,000 × 50 × 8 = 40 Mb/s. Say the number, then move to the real constraint: microseconds per message.'),
        D('qa-15', 'Answer: "We cannot lose a fill, even if the machine crashes." What do you add?', [['Log each fill durably before updating positions; on restart, replay the log and reconcile with the exchange', ''], ['Keep positions in memory for speed, and print an end-of-day report of every fill for the traders', 'What is left in memory, and in that report, if the crash happens at noon?'], ['Run a second machine with the same code and in-memory positions, so one is always up', 'If both just keep state in memory, what happens to fills that arrived during a crash?']], 'Durability plus reconciliation: the log rebuilds your state and the exchange confirms what really happened.'),
        D('qa-16', 'Answer: "We\'re three engineers and need to trade in two months." Which decision fits?', [['Buy a market data feed and use a broker or vendor gateway; build only the strategy and risk checks', ''], ['Write our own exchange protocol handlers first, since speed is what makes a trading firm win', 'How long does a correct, certified exchange connection take three people?'], ['Build a fully redundant two-site setup from day one, so we never have to rebuild the system later as we grow', 'Is that the first thing a two-month, three-person team should spend time on?']], 'Small team, short deadline: buy what is not your edge and keep the first version simple, then say what you\'d add later.'),
        D('qa-17', 'You hear "We have a 10 Mb/s link to the office" and the full feed is 200 Mb/s. What do you propose?', [['Send only what the office needs: subscribed instruments, conflated to the latest price per instrument at a fixed rate', ''], ['Ask for the link to be upgraded to 1 Gb/s, since the office needs the full feed to trade properly', 'Maybe, but they gave you the constraint. Does a screen in the office really need every update?'], ['Compress the full feed with a fast algorithm like LZ4 so 200 Mb/s fits through the 10 Mb/s link', 'How much compression would 200 → 10 need, and would it hold at peak?']], 'Filter and conflate: a screen needs the latest price per instrument, not every update.'),
      ],
      exercise: { prompt: 'You asked and heard: automated strategy, competing on speed, 20 instruments, peak 30,000 updates/s, a kill switch required, small budget. Write three "because you said X, I\'ll do Y" sentences.', model: `<ul><li>"Because we compete on speed, the strategy and order gateway sit in a colocated server at the exchange, with the hot path in memory."</li><li>"Because peak is 30,000 updates a second, that's about 15 Mb/s at 64 bytes, so bandwidth is fine; I'll keep per-message work under about 30 µs so one core keeps up."</li><li>"Because a kill switch is required, every order passes one risk gate that can be stopped by hand or automatically on a loss limit."</li></ul><p>And the budget: "One site to start, and we buy the data feed."</p>` },
      links: [['Study guide: building blocks', '#/code/round2/guide/building-blocks']],
    },
    {
      id: 'numbers', title: 'The numbers that decide things',
      goal: 'Know which estimate to make at which moment, and do it in your head.',
      teach: `<p>Numbers turn answers into decisions. You don't need many; you need the right one at the right moment, said out loud with the assumption.</p>
        <ul><li><b>Bandwidth</b> when data crosses a link: messages/s × bytes × 8.</li>
        <li><b>Processing budget</b> when one component handles a stream: 1 second ÷ messages a second = time per message. 50,000/s leaves 20 µs each.</li>
        <li><b>Storage</b> when they say history or audit: messages/s × bytes × seconds in the day × days kept.</li>
        <li><b>Distance latency</b> when there are two places: about 5 µs per km of fibre, one way.</li>
        <li><b>Downtime</b> when they say "always up": 99.9% is about 8.8 hours a year, 99.99% about 53 minutes.</li></ul>
        <p>Round hard (an 8.5-hour day is about 30,000 seconds) and say so: "roughly", "order of magnitude". Then say what the number means: "so one machine is fine", "so we can't send the whole feed".</p>`,
      cues: [
        ['Data crossing between sites', 'Bandwidth', 'Is the link big enough?'],
        ['One component on a busy stream', 'Time per message', 'Can one core keep up at peak?'],
        ['"Keep it", "audit", "replay"', 'Storage per day and in total', 'Disk, or a proper store?'],
        ['Two locations, speed matters', 'Distance latency', 'Where must the logic run?'],
        ['"Must always be up"', 'Allowed downtime', 'How much redundancy is worth it?'],
      ],
      drills: [
        D('qa-18', 'A strategy must handle 50,000 updates a second at peak on one core. What is the time budget per update?', [['20 µs', ''], ['50 µs', 'How many microseconds are in a second, and how many updates share them?'], ['2 µs', 'Divide 1,000,000 µs by 50,000. Did you move the decimal point one place too far?']], '1,000,000 µs ÷ 50,000 = 20 µs. If the work takes longer, a queue builds at peak.'),
        D('qa-19', 'Traders in Amsterdam, exchange in Frankfurt, about 450 km of fibre. Round-trip time over the fibre alone?', [['About 4.5 ms', ''], ['About 2.25 ms', 'That is one way. An order goes there and the confirmation comes back: how many trips is that?'], ['About 45 µs', 'At 5 µs per km, how many microseconds is 450 km, and how many milliseconds is that?']], '450 × 5 µs = 2.25 ms each way, so about 4.5 ms there and back, before any processing.'),
        D('qa-20', 'You\'re asked to keep all order events: 500 a second, 200 bytes each, 30,000 seconds a day, 250 days a year. Roughly how much a year?', [['About 750 GB', ''], ['About 3 GB', 'That is one day. How many trading days are you keeping?'], ['About 75 TB', 'Recompute one day: 500 × 200 × 30,000. Then multiply by 250. Where did the extra factor of 100 come from?']], '500 × 200 × 30,000 = 3 GB a day; × 250 ≈ 750 GB a year: one ordinary disk, so storage isn\'t the hard part.'),
        D('qa-21', 'Which estimate do you make when the interviewer says "prices must reach the London office over our 50 Mb/s line"?', [['Bandwidth of the feed versus 50 Mb/s', ''], ['Storage per day of the prices being sent', 'Is anything being kept, or is it about what fits through a pipe?'], ['Allowed downtime of the line per month', 'Which number tells you whether the data fits through the line?']], 'A link with a stated capacity is a bandwidth check: rate × size × 8 against 50 Mb/s.'),
        D('qa-22', 'They say: "Downtime of a few minutes a month is acceptable." Which availability is that, roughly?', [['About 99.9–99.99%: a single site with a fast restart may do', ''], ['100%: any downtime is a problem, so we need two data centres', 'A few minutes a month is not zero. How many minutes is 99.99% a year?'], ['About 99%: a few minutes is small, so a basic setup is enough', '99% is more than three and a half days a year. Is that a few minutes a month?']], '99.99% is about 53 minutes a year (4–5 a month). That is achievable with a hot standby, without a second site.'),
      ],
      exercise: { prompt: 'Prompt: "We want to record every trade on 3 exchanges, about 2,000 trades a second in total, 100 bytes each, and keep five years." Estimate the storage out loud, rounding freely.', model: `<p>2,000 × 100 bytes = 200 KB a second. A trading day of about 30,000 seconds gives 6 GB a day. 250 days a year is 1.5 TB a year, so about 7.5 TB over five years.</p><p>Then say what it means: "That fits on a few ordinary disks, so storage isn't the hard part; how people query it matters more. Do they want one instrument over a time range? Then store by instrument and date."</p>` },
      links: [['Study guide: requirements and numbers', '#/code/round2/guide/requirements'], ['Fundamentals cheat sheet', '#/code/screening/fundamentals/sheet']],
    },
    {
      id: 'timing', title: 'When to ask, when to stop, when to ask again',
      goal: 'Run the hour: a burst of questions, a playback, a simple design, and new questions only when a decision needs them.',
      teach: `<p>Questions aren't only for the start. The rhythm that works:</p>
        <ol><li><b>First 8–12 minutes</b>: questions across the five kinds, writing answers down.</li>
        <li><b>Play back</b>: "So: automated, competing on speed, 20 instruments, kill switch, small budget. Have I missed anything important?" This catches misunderstandings and shows you listened.</li>
        <li><b>A simple design that works</b>, end to end, before optimising anything.</li>
        <li><b>Ask again when a decision needs a fact you don't have</b>: "To pick between these two, I need to know: can a trader live with a two-second gap during a failover?"</li>
        <li>If they say <b>"you decide"</b>, state an assumption and move on: "I'll assume 10,000 updates a second at peak; I'll check it scales 10×."</li></ol>
        <p>Signs you're asking too much: you've passed 15 minutes, the questions no longer change anything, or the interviewer starts answering with "what do you think?". Signs you've asked too little: you're drawing boxes and can't say why one is there.</p>`,
      cues: [
        ['Ten minutes in, answers are no longer changing your plan', 'Play back and start the simple design', 'More questions now cost design time.'],
        ['The interviewer says "you decide" or "what would you assume?"', 'State a reasonable number, say why, keep going', 'They\'re testing judgement, not withholding.'],
        ['You\'re choosing between two designs mid-way', 'Ask the one question that decides between them', 'A targeted question mid-design looks sharp, not lost.'],
        ['You realise you assumed something big', 'Say so and check: "I assumed one exchange; is that right?"', 'Catching it yourself is a plus.'],
        ['They add a new requirement', 'Ask one or two questions about it, then show what changes', 'Treat it as a mini version of the opening.'],
      ],
      drills: [
        D('qa-23', 'Twelve minutes in, you have answers for scale, speed, failure and budget. What next?', [['Play the requirements back in one sentence, then sketch a simple end-to-end design', ''], ['Keep asking about details like message formats and field sizes until nothing at all is left unclear', 'Is there ever no question left? What does the interviewer want to see with the remaining 45 minutes?'], ['Start optimising the hot path\'s latency, since speed was the main answer', 'What do you not have yet that any optimisation would be built on?']], 'Playback then a simple working design. Optimising comes after something works end to end.'),
        D('qa-24', 'You ask about peak volume and the interviewer says: "What would you assume?"', [['"I\'ll assume about 10,000 updates a second at peak, and I\'ll check the design copes with 10 times that."', ''], ['"I\'d rather not guess; could you give me the real figure so the design is based on facts?"', 'What are they testing when they hand the question back?'], ['"Volume doesn\'t matter much yet; I\'ll design the components first and size them at the end."', 'Would a design that never mentions volume convince them it fits on the hardware?']], 'Handing it back tests judgement. A stated, sensible assumption with a safety margin is the right answer.'),
        D('qa-25', 'Mid-design you must choose between a hot standby (fast failover, double cost) and restart-from-log (cheap, minutes of downtime). What do you do?', [['Ask the deciding question: "How long can we be down during market hours?"', ''], ['Pick the hot standby: trading firms can\'t afford any downtime, so it\'s the safe choice', 'Did the budget answer earlier allow doubling the hardware? Is there a fact that would settle it?'], ['Describe both options fully and let the interviewer choose the one they prefer', 'Interviewers want a decision with a reason. Which one fact would let you make it?']], 'A targeted question at the moment of decision is exactly the skill being judged.'),
        D('qa-26', 'Half-way through, you realise you assumed traders sit next to the exchange, but they never said so. Best move?', [['Say it and check: "I\'ve been assuming the traders are in the same place as the exchange. Is that right?"', ''], ['Keep going: if the assumption is wrong, the interviewer will surely bring it up later on in the curveballs', 'If they are in another city, which parts of your design break?'], ['Restart the design with the traders in another city, to be safe whichever way it is', 'Do you know yet that the assumption is wrong? What is the cheapest way to find out?']], 'Catching and checking your own assumption is a strong signal. Restart only the parts it breaks, if any.'),
        D('qa-27', 'They add: "Now we also want to trade on a second exchange in London." First thing to say?', [['A question or two about it: "Do we want to trade the same instruments on both, and does speed matter on London too?"', ''], ['"Then we copy the whole Frankfurt setup to London: feed handler, strategy, gateway and risk."', 'Do you know yet whether London needs the same speed, or the same instruments?'], ['"That changes nothing: the strategy just gets a second connection, to the London exchange."', 'A second exchange is a second place. Which of your earlier answers might be different there?']], 'A new requirement is a small opening: a couple of questions, then show exactly what changes.'),
      ],
      exercise: { prompt: 'Write the one-sentence playback you\'d say after asking about the Amsterdam firm trading on Frankfurt (assume: automated, latency matters, ~10 instruments, peak 20,000 updates/s, kill switch, small budget).', model: `<p>"So: an automated strategy trading about ten instruments on Frankfurt, where speed matters, with up to 20,000 updates a second at peak, a kill switch required, and a small budget. Have I missed anything that matters to you?"</p><p>Short, numeric, and ends by inviting a correction.</p>` },
      links: [['Model run: the system design hour', '#/code/round2/guide/design-hour']],
    },
    {
      id: 'curveballs', title: 'Curveballs: find what they\'re really testing',
      goal: 'Hear a follow-up and know which part of your design it hits, then ask before fixing.',
      teach: `<p>After your design is up, the interviewer pushes on it: "What if the link drops?", "What if volume grows ten times?", "Why not just use a database?". Each curveball tests one property: <b>failure handling</b>, <b>scaling</b>, <b>a trade-off you made</b>, or <b>correctness</b>.</p>
        <p>The recipe: (1) name the part it hits, (2) ask one question if the scenario is vague ("for how long?", "which part grows?"), (3) say what happens today, (4) propose the change and its cost.</p>
        <p>"What if the link to the exchange drops for 30 seconds?" → it hits failure handling of the order path. Ask: "Do we have orders resting at the time?" Today: we don't know their state. Change: on reconnect, ask the exchange for the status of our open orders before sending anything; the risk gate blocks new orders while disconnected. Cost: a little complexity, but no duplicate or orphaned orders.</p>`,
      cues: [
        ['"What if X goes down?"', 'Failure: what is lost, how we notice, how we recover', 'Detection, then recovery, then what users see meanwhile.'],
        ['"What if volume grows 10×?"', 'Scaling: which component hits its limit first?', 'Find the bottleneck with your numbers, then split or speed it up there.'],
        ['"Why not just use Y?"', 'A trade-off: say what Y would cost here', 'Agree when it\'s right; defend with a reason when it isn\'t.'],
        ['"How do you know the positions are right?"', 'Correctness: reconcile with the source of truth', 'Usually the exchange or the clearing firm.'],
        ['"The budget is halved"', 'Constraints: what do you cut, and what risk does that add?', 'Show you know which parts are essential.'],
      ],
      drills: [
        D('qa-28', '"What if the market data feed has a gap: we miss some messages?" Which part does it hit, and what\'s the first step?', [['Correctness of our book: spot the gap from sequence numbers, pause that instrument, recover from a snapshot', ''], ['Scaling: the feed handler is overloaded, so add more servers and split the instruments between them', 'Would more servers fill in messages that never arrived?'], ['Nothing serious: keep trading, because the next update for each instrument will correct the book', 'If you missed a cancel, is your book right after the next update?']], 'Gaps make the book wrong. Detect (sequence numbers), make safe (pause), recover (snapshot).'),
        D('qa-29', '"Volume grows ten times." Your numbers said each update takes 15 µs at 50,000 a second. What breaks?', [['One core can do about 66,000 a second; 500,000 needs the work split, for example by instrument across cores', ''], ['Bandwidth: 500,000 updates a second will saturate the network link before anything else breaks', 'At 64 bytes, what is 500,000 a second in Mb/s? Is that the first limit you hit?'], ['Nothing: 15 µs per update is already fast, so one core handles ten times the volume', '1 second ÷ 15 µs is how many updates, and is that more or less than 500,000?']], '1 ÷ 15 µs ≈ 66,000 a second, well under 500,000. Partition by instrument so each core owns a share.'),
        D('qa-30', '"Why not keep positions in a database?" when you kept them in memory. Best reply?', [['"A database call costs far more than our microseconds, so positions stay in memory, with every fill logged."', ''], ['"Databases are too slow for trading, so we avoid them anywhere in the system, including reports."', 'Are they too slow everywhere? Where in your design would a database actually be the right tool?'], ['"Good point: a database gives us durability and queries, so I\'ll keep the positions there instead."', 'What did "latency matters" earlier imply about a database call per order?']], 'Answer with the trade-off: speed where it matters, durability through the log, and a database where its strengths help.'),
        D('qa-31', '"The exchange connection drops while we have orders resting." What do you ask or say first?', [['"Our open orders are in an unknown state: block new orders and, on reconnect, ask the exchange for their status."', ''], ['"Reconnect as fast as possible and resend all of our open orders, so that we don\'t lose our place in the queue."', 'If the exchange still has them, what does resending do to your position?'], ['"Keep the strategy running and queue its new orders, then send them all once the connection is back."', 'Should orders built on prices from before the drop go out minutes later?']], 'Unknown state means stop and reconcile. Resending blindly risks duplicate orders.'),
        D('qa-32', '"Our budget is halved." What do you cut first?', [['Nice-to-haves like the second site, keeping the risk gate and the logging', ''], ['The risk gate: the strategy already has its own limits, so a separate check duplicates them', 'What can happen to a trading firm when a strategy\'s own limits have a bug?'], ['Logging of orders and fills: the exchange keeps records, so we can ask them if needed', 'How would you recover positions or answer a regulator without it?']], 'Cut redundancy and extras; never the safety checks or the record of what you did.'),
      ],
      exercise: { prompt: 'Curveball: "What if your trading server crashes during the day?" Answer using the recipe: name the part, one question, what happens today, the change and its cost.', model: `<ol><li><b>Part:</b> failure of the trading process and its in-memory state.</li><li><b>Question:</b> "How quickly must we be trading again: seconds, or is a few minutes fine?"</li><li><b>Today:</b> positions and open orders in memory are lost; orders may still be resting at the exchange.</li><li><b>Change:</b> the exchange's cancel-on-disconnect pulls resting orders; on restart we replay the fill log to rebuild positions and reconcile with the exchange's drop copy before trading. If seconds matter, a warm standby reads the same log. <b>Cost:</b> minutes of downtime, or double hardware for the standby.</li></ol>` },
      links: [['Tricky moments', '#/code/round2/guide/moments'], ['Then: the full role-plays', '#/code/round2']],
    },
  ];

  const CODING = [
    {
      id: 'spec', title: 'Read the spec: operations, inputs, outputs',
      goal: 'Before any code, list each method, what goes in, what comes out, and how often it\'s called.',
      teach: `<p>Live coding problems are a class with a few methods, called many times in some order. Before you type, turn the spec into a short table you say out loud:</p>
        <ul><li><b>Operations</b>: each method's name, arguments and return value.</li>
        <li><b>State</b>: what must be remembered between calls.</li>
        <li><b>Frequency</b>: which calls happen most (usually updates, like add, cancel, on_fill) and which are rarer (queries, reports).</li></ul>
        <p>Example: "Track positions from fills; report position per symbol and total P&amp;L." Operations: <code>on_fill(symbol, side, qty, price)</code>, many times; <code>position(symbol)</code>, often; <code>pnl()</code>, sometimes. State: quantity per symbol, cash. That table already tells you a dict keyed by symbol is the core.</p>
        <p>Saying it out loud does two things: the interviewer can correct you early, and the structures almost choose themselves.</p>`,
      cues: [
        ['A verb in the spec ("add", "cancel", "fill", "query")', 'It becomes a method: list it with arguments and return', 'Missing a method means missing a requirement.'],
        ['"for each symbol", "per user", "by id"', 'State is a dict keyed by that thing', 'The key you look up by is the dict key.'],
        ['"report", "at the end", "summary"', 'A rarer query: it can afford more work', 'Optimise the frequent call first.'],
        ['"stream of", "every update"', 'The hot path: keep it cheap, ideally O(1) or O(log n)', 'It runs millions of times.'],
      ],
      drills: [
        D('ka-1', 'Spec: "Orders arrive with an id, side, price and quantity; orders can be cancelled by id; report the best bid and ask." What state must you keep?', [['Each live order by id, and the orders on each side grouped by price', ''], ['Only the best bid and best ask, updated as orders arrive', 'When the best bid is cancelled, how do you know the next best?'], ['A list of every message received, in arrival order', 'Could you answer "best bid" quickly from a raw list after thousands of messages?']], 'Cancel by id needs a lookup by id; best price needs the prices on each side organised.'),
        D('ka-2', 'Which call is the hot path in a position keeper: on_fill, position(symbol), or end_of_day_report()?', [['on_fill: it runs for every trade', ''], ['end_of_day_report(): it does the most work', 'How often is it called compared with fills?'], ['They\'re all equal', 'Which one runs thousands of times a day, and which once?']], 'Make the per-event call cheap; a once-a-day report can afford a loop.'),
        D('ka-3', '"Report each trader\'s total traded volume." What does that tell you about state?', [['A dict from trader to running volume, updated on each trade', ''], ['A list of all trades sorted by trader, scanned at report time', 'Does the report need order, or one number per trader?'], ['Nothing extra: recompute the totals from scratch on each report', 'That works, but how much work is it if the report is asked after a million trades?']], '"Per trader" means a dict keyed by trader; a running total keeps the query O(1).'),
        D('ka-4', 'You\'ve read the spec. What do you say before typing?', [['The methods with their inputs and outputs, the state, and the most frequent call; then check that matches', ''], ['Nothing yet: start coding straight away and explain the design as the code takes shape', 'What happens if you misread the spec and only find out 20 minutes later?'], ['The final time complexity of each method, so the interviewer knows from the start it will be fast enough', 'Can you know the complexity before choosing the structures?']], 'A 60-second summary catches misunderstandings while they are cheap.'),
        D('ka-5', 'Spec: "Return the VWAP of trades in the last 60 seconds." Which inputs must each trade carry?', [['Time, price and quantity', ''], ['Price and the trade\'s id', 'VWAP is weighted by what? And how do you know which trades are in the last 60 seconds?'], ['Price and quantity', 'Which trades count changes as time passes. What do you need to decide that?']], 'VWAP = Σ price × qty ÷ Σ qty over the window; the window needs timestamps.'),
      ],
      exercise: { prompt: 'Spec: "Build a risk checker. Each order has trader, symbol, side, qty. Reject an order if it would take the trader\'s position in that symbol beyond ±1,000. Fills update positions." List the operations, the state and the hot path.', model: `<ul><li><b>Operations:</b> <code>check(order) → bool</code> (every order), <code>on_fill(trader, symbol, side, qty)</code> (every fill), maybe <code>position(trader, symbol)</code>.</li><li><b>State:</b> a dict (trader, symbol) → position. Question to ask: do open (unfilled) orders count towards the limit, or only fills?</li><li><b>Hot path:</b> <code>check</code>, so it must be an O(1) dict lookup and a comparison.</li></ul>` },
      links: [['Study guide: class design', '#/code/round2/guide/class-design']],
    },
    {
      id: 'clarify', title: 'The clarifying questions to ask, and when',
      goal: 'See a word in the spec and know the edge case it hides.',
      teach: `<p>Trading specs are full of words with hidden choices. Asking about them is half the marks: it shows you think about what goes wrong. Don't ask everything; ask the ones whose answer changes your code, and offer a default: "If a cancel arrives for an unknown id, I'll ignore it and return False. Is that ok?"</p>
        <p>Offering a default keeps you moving and shows judgement. The interviewer either agrees or tells you the twist they had in mind, which is often the next part of the problem.</p>`,
      cues: [
        ['"price"', 'Integer ticks, or floats? How many decimals?', 'Floats make equal prices compare unequal; ticks are safer as dict keys.'],
        ['"id"', 'Unique? Can it repeat after a cancel?', 'Decides whether a duplicate is an error or an update.'],
        ['"cancel", "amend", "remove"', 'What if the id is unknown or already filled?', 'Unknown ids are the commonest edge case.'],
        ['"best", "highest", "first"', 'How are ties broken?', 'Earliest first (time priority) is the trading default.'],
        ['"time", "timestamp"', 'Do events arrive in order? Can two share a timestamp?', 'Out-of-order data needs buffering or sorting.'],
        ['"quantity", "size"', 'Can it be zero or negative? Partial fills?', 'Partial fills mean quantity changes over an order\'s life.'],
        ['"report", "return"', 'What format and rounding? What if there\'s no data?', 'Empty input must return something defined.'],
      ],
      drills: [
        D('ka-6', 'Spec: "cancel(order_id) removes the order." Which question matters most?', [['"What should happen if the id is unknown or already filled: ignore, return False, or raise?"', ''], ['"What is the maximum length of an order id, and can it contain letters as well as digits?"', 'Would the answer change any line of your code?'], ['"Would you like me to write a class here, or would separate functions be easier for you to read and test?"', 'Is that a question about the spec, or about your own design choice?']], 'Unknown ids happen in every real feed; decide the behaviour up front and say your default.'),
        D('ka-7', 'Spec: "Return the best bid." Which question do you ask?', [['"What should I return when there are no bids?"', ''], ['"Is the best bid the highest or the lowest price?"', 'Is a bid an offer to buy or to sell? Which price would a seller like best?'], ['"Can I use numpy?"', 'Does that change what the method returns in the edge case?']], 'The empty book is the edge case: None, or a sentinel. Highest bid is best: buyers who pay more are better for a seller.'),
        D('ka-8', 'Prices are given as 101.25, 101.3 and so on. What do you ask or propose?', [['"Can I store prices as integer ticks (say ×100) so equal prices are equal keys?"', ''], ['Nothing: Python floats are precise enough for prices with two decimal places', 'Does 0.1 + 0.2 == 0.3 in Python? What happens to a dict keyed by those prices?'], ['"Can prices arrive as strings, and should I convert them with float() on input?"', 'What\'s the actual risk with price as a key: its type, or exact equality?']], 'Float rounding can split one price level into two. Ticks as integers avoid it.'),
        D('ka-9', 'Spec: "Process trades and report volume per minute." Which question changes your design most?', [['"Do trades arrive in time order, or can a late one arrive for an earlier minute?"', ''], ['"How many minutes are in the trading day, so I can size the array of buckets?"', 'Would that change how you handle each trade, or only the size of something?'], ['"Should volume be stored as an int or a float, given quantities are whole shares?"', 'Possibly, but what about trade order would make you keep old minutes open?']], 'In-order data lets you close each minute as you go; out-of-order data means keeping buckets open.'),
        D('ka-10', 'Spec: "Orders can be filled." What do you ask?', [['"Can an order be partly filled, so its remaining quantity goes down over several fills?"', ''], ['"Who fills the orders: the exchange, or another part of our system that I should write?"', 'Does that change any state you keep?'], ['"Should the method be called fill or on_fill, to match the other event handlers?"', 'Is that the hidden choice, or is it something about quantity?']], 'Partial fills mean an order\'s remaining quantity is mutable state, and an order is gone only when it reaches zero.'),
        D('ka-11', 'Two orders at the same best price. The spec says "match against the best order". What do you ask?', [['"At the same price, does the earlier order match first?"', ''], ['"Can two orders have exactly the same price in this book?"', 'The spec just said they can. What decides between them?'], ['Nothing: either order at the best price is fine to match', 'Would an exchange let you pick? What rule do exchanges use?']], 'Price-time priority: best price, then earliest. Confirm it, then you need FIFO within a price.'),
      ],
      exercise: { prompt: 'Spec: "Implement an order book with add(id, side, price, qty), cancel(id), and best_bid()/best_ask()." Write four clarifying questions, each with the default you\'d propose.', model: `<ol><li>"Unknown id on cancel? I'll ignore it and return False."</li><li>"Duplicate id on add? I'll reject it."</li><li>"Prices: may I use integer ticks? I'll assume they're given as ints."</li><li>"Empty side: best_bid returns None."</li></ol><p>Also worth asking: "Do adds cross the book and trade, or does it only store orders?" That one may be part 2.</p>` },
      links: [['Model run: the live coding hour', '#/code/round2/guide/coding-hour']],
    },
    {
      id: 'structures', title: 'From operations to data structures',
      goal: 'Hear what must be fast and pick the structure, or combination, without hesitating.',
      teach: `<p>Once you know the operations and which are frequent, pick structures by asking: <b>"What do I need to find fast, and what changes on each call?"</b> Most trading problems combine two structures: one to find things by id, one to keep an order.</p>
        <p>The classic: an order book needs both "find order 17 to cancel it" (a dict) and "the best price" (a sorted structure or heap per side). Neither alone does both fast.</p>
        <p>When items in a heap change or are cancelled, don't search the heap: push the new version and <b>skip stale tops</b> when you read, by checking them against the dict (lazy deletion).</p>`,
      cues: [
        ['Look up by id or key', 'dict', 'O(1) find, update and delete.'],
        ['The best / min / max, with only additions', 'heap', 'O(log n) push and pop.'],
        ['The best, with changes or cancels', 'heap + dict, skipping stale tops (or a sorted list)', 'Lazy deletion avoids searching the heap.'],
        ['Oldest first, FIFO at a price level', 'deque (or a dict, which keeps insertion order)', 'O(1) at both ends.'],
        ['The last N seconds, rolling sums', 'deque of events + running totals', 'Add at the right, expire from the left.'],
        ['The value as of time t, counts in a range', 'list in time order + bisect', 'O(log n) search when appends are in order.'],
        ['Messages with sequence numbers and gaps', 'dict as a buffer + a "next expected" counter', 'Release in order once the gap fills.'],
        ['The lowest free id or slot', 'min-heap of returned ids + a counter', 'Hand out the smallest first.'],
      ],
      drills: [
        D('ka-12', 'You need: cancel any order by id, and the highest bid price at any time. Which combination?', [['A dict id → order, plus a max-heap (or sorted structure) of bid prices, skipping cancelled tops', ''], ['A list of all orders kept sorted by price with bisect.insort, so the best bid is always at the end of it', 'How long does cancelling by id take in a sorted list of n orders?'], ['A dict id → order only, since Python dicts are fast for everything we need here', 'How do you find the highest bid from a dict without scanning every order?']], 'Two needs, two structures: the dict finds by id, the heap keeps the best price.'),
        D('ka-13', '"Average trade price over the last 60 seconds", called after every trade. Which structure?', [['A deque of (time, price, qty) with running sums; pop from the left while older than 60 s', ''], ['A list of all trades, filtered to the last 60 seconds on each call and then averaged', 'How long does filtering take after a busy hour with 100,000 trades?'], ['A heap of trades by price, so the average can be updated as each trade arrives', 'Does the window care which price is highest, or which trade is oldest?']], 'Trades leave the window oldest first: a deque does it in O(1) amortised per trade.'),
        D('ka-14', 'Feed messages have sequence numbers and may arrive out of order. Apply them strictly in order. Which structure?', [['A dict seq → message as a buffer and a next-expected counter; apply while the next one is in the buffer', ''], ['Collect all the messages, then sort them by sequence number once the feed has finished', 'Can you wait until the end in a live feed?'], ['A queue in arrival order, applying each message as soon as it is taken off the front', 'If 7 arrives before 6, what does a plain queue do?']], 'Buffer what arrives early; release in order once the gap fills.'),
        D('ka-15', 'At one price level, orders must fill oldest first, and any order can be cancelled. Which structure for the level?', [['A dict id → order (Python dicts keep insertion order), or a deque plus lazy cancels', ''], ['A heap keyed by quantity, so the largest order at the level is filled first', 'Does priority at one price depend on size, or on arrival time?'], ['A set of order ids, with each order\'s details stored in a separate dict', 'Does a set remember which order came first?']], 'Insertion order gives time priority; the dict also gives O(1) cancel.'),
        D('ka-16', '"Position as of any past time t" after a day of fills that arrive in time order. Which structure?', [['A list of (time, position) appended on each fill; bisect for the last time ≤ t', ''], ['A dict time → position, filled in on each fill and then looked up directly by the time t', 'If t falls between two fills, is it a key in the dict?'], ['Recompute the position from all fills up to t whenever the query is called', 'Correct, but how much work per query after 100,000 fills?']], 'Appends in time order keep the list sorted, so binary search answers "as of t" in O(log n).'),
        D('ka-17', 'Prices update many times and you need the minimum and maximum current price across 500 symbols. Which structure?', [['A dict symbol → price, plus a min-heap and a max-heap of (price, symbol) with stale entries skipped', ''], ['A sorted list of every price update received, with the minimum first and maximum last', 'Do old updates for a symbol still count once its price has changed?'], ['One heap of (price, symbol), read from the top for the minimum and from the bottom for the maximum price', 'Can you read the largest element of a min-heap cheaply?']], 'Heaps with lazy deletion are the general answer. But note the alternative: with only 500 symbols, a scan is also fine. Say both and ask how often the query is called.'),
      ],
      exercise: { prompt: 'Spec: "Track the price of each stock; prices can be corrected for past times; report the latest price, and the highest and lowest prices currently on record." Pick the structures and say why.', model: `<ul><li><b>dict time → price</b>: corrections overwrite a time; the latest price is the one at the largest time seen.</li><li><b>latest time</b> as a variable, updated with max.</li><li><b>max-heap and min-heap of (price, time)</b>: on a query, pop tops whose price no longer matches the dict at that time (lazy deletion).</li></ul><p>This is LeetCode 2034, Stock Price Fluctuation. Each update is O(log n), and each query is amortised O(log n).</p>` },
      links: [['LeetCode: build a system', '#/code/round2/leetcode'], ['Study guide: algorithms', '#/code/round2/guide/techniques']],
    },
    {
      id: 'simple', title: 'Simple first, then fast: costs out loud',
      goal: 'Know when the simple version is good enough, and say each method\'s cost.',
      teach: `<p>A correct simple solution beats a broken clever one. The habit: write the simplest version that is correct, say its cost, and ask whether it's fast enough before optimising.</p>
        <p>"best_bid scans all bids: O(n). If it's called after every update with thousands of orders, I'd switch to a heap. How often is it called?" That sentence earns credit even if you never write the heap.</p>
        <p>Rough guide: Python does about 10⁷ simple operations a second. Multiply calls × cost per call. A million calls × O(n) with n = 1,000 is 10⁹: too slow. A hundred calls × O(n): fine.</p>`,
      cues: [
        ['Small n or rare calls', 'The simple loop is fine; say so', 'Optimising it wastes interview time.'],
        ['A query called after every update', 'Make it O(1) or O(log n)', 'Calls × cost decides.'],
        ['You\'ve written a loop inside the hot path', 'Say its cost and the fix you\'d make', 'Even if you don\'t change it yet.'],
        ['"Can you make it faster?"', 'Find which call dominates, then change only that', 'Optimise what is called most.'],
      ],
      drills: [
        D('ka-18', 'best_bid() scans all orders: O(n). n is about 50 and it\'s called once a minute. What do you do?', [['Keep it, say it\'s O(n) and that you\'d use a heap if n or the call rate grew', ''], ['Rewrite it with a heap now, since interviewers always expect the optimal version', 'How much time would that cost, for a call that takes microseconds?'], ['Keep it and move on without comment, since it is clearly fast enough', 'Would the interviewer know you\'d thought about the cost?']], 'Fine as is. Saying the cost and the upgrade path shows you know.'),
        D('ka-19', 'A query is O(n) with n = 100,000, and it runs after each of 1,000,000 updates. Roughly how many operations?', [['10¹¹: far too slow in Python; it needs to be O(log n) or O(1)', ''], ['10⁶: fine, since each update only triggers one query', 'Each query costs n, not 1. What is 10⁶ × 10⁵?'], ['10⁸: borderline, but acceptable for a batch job', 'How many zeros does 1,000,000 × 100,000 have?']], 'At about 10⁷ operations a second, 10¹¹ is hours. A heap or running total is needed.'),
        D('ka-20', 'The interviewer asks: "Can you make it faster?" Your class has add O(1), cancel O(n), best O(1). Where do you look?', [['cancel: find what makes it O(n) (searching a list for the id) and add a dict id → order', ''], ['add: it is called the most, so even an O(1) method is worth speeding up', 'It\'s already O(1). Which method has room to improve?'], ['Everything: rewrite the class in a faster language, such as C++ or Rust', 'Would that fix an O(n) algorithm?']], 'Improve the dominant cost. A dict index turns cancel into O(1).'),
        D('ka-21', 'Which sentence best states costs for an order book with a dict of orders and a heap per side?', [['"add is O(log n) for the heap push, cancel is O(1) as we mark and skip later, best is amortised O(log n)."', ''], ['"Everything is O(1), because dicts and heaps are both constant-time structures in Python."', 'What does pushing onto a heap cost?'], ['"It\'s fast enough for the interview: Python\'s built-in structures are well optimised."', 'For which method, and how do you know?']], 'Per method, with the reason, including the amortised cost of lazy deletion.'),
      ],
      exercise: { prompt: 'Write the simplest correct version of best_bid() for orders kept in a dict id → (side, price, qty), then say its cost and when you\'d change it.', model: `<pre class="sc-code"><code>def best_bid(self):
    bids = [p for side, p, q in self.orders.values() if side == 'B' and q &gt; 0]
    return max(bids) if bids else None</code></pre><p>"That's O(n) in the number of orders. If best_bid is called after every update and there are thousands of orders, I'd keep a max-heap of bid prices with lazy deletion, which makes it amortised O(log n)."</p>` },
      links: [['Study guide: class design', '#/code/round2/guide/class-design']],
    },
    {
      id: 'tests', title: 'Edge cases and testing out loud',
      goal: 'Know the handful of edge cases trading problems always hide, and test with a tiny example.',
      teach: `<p>After writing a method, walk through a tiny example by hand, out loud: two orders, one cancel, one query. Then name the edge cases and check each. Interviewers watch whether you find your own bugs.</p>
        <p>The edge cases are nearly always the same few: <b>empty</b> (no orders, no trades in the window), <b>unknown</b> (cancel or fill for an id you don't have), <b>duplicate</b> (same id twice, same sequence number twice), <b>exactly on a boundary</b> (a trade exactly 60 s old, a position exactly at the limit), <b>zero</b> (a fill of 0, a level with 0 left), and <b>ties</b> (two orders at one price).</p>`,
      cues: [
        ['A query on a collection', 'Empty case', 'max() of an empty list raises.'],
        ['Any method taking an id', 'Unknown and duplicate ids', 'The commonest bugs.'],
        ['A window or limit', 'Exactly on the boundary: is it < or ≤?', 'Ask, then make the code match.'],
        ['Quantities that decrease', 'Reaching zero: remove the order or level', 'Zero-quantity levels make best price wrong.'],
        ['After writing a method', 'Walk a 3-step example by hand', 'Finds bugs before the hidden tests do.'],
      ],
      drills: [
        D('ka-22', 'Your book removes filled orders, but not the price level when its last order leaves. What goes wrong?', [['best_bid can return a price with nothing left at it', ''], ['Nothing: an empty level is harmless, and skipping the delete saves time', 'What does best_bid look at: orders, or the set of levels?'], ['Only memory use grows over a long trading day', 'Is the wrong answer to best_bid a bigger problem than memory?']], 'Empty levels must be deleted, or skipped, when finding the best price.'),
        D('ka-23', 'A rolling 60-second window. A trade at t = 0 and a query at t = 60. Is the trade in the window?', [['Ask: the spec must say whether the window is (t−60, t] or [t−60, t]; then make the comparison match', ''], ['Yes: a trade exactly 60 seconds old is still within the last 60 seconds, so include it', 'Is it obvious which way an exact boundary falls? Who decides?'], ['No: windows in finance always exclude the left boundary, so the trade has expired', 'What if the spec says "within the last 60 seconds inclusive"?']], 'Boundaries are a classic hidden test. Ask, then code < or ≤ to match.'),
        D('ka-24', 'You\'ve written add and cancel. What\'s the best quick test to talk through?', [['Add two bids, cancel the better one, check best_bid moves to the other; then cancel an unknown id', ''], ['Add a million random orders and check the program runs without errors in a reasonable time', 'Can you check the answer by hand? What would a failure even look like?'], ['No test needed: walk the interviewer through the code line by line instead', 'Would the interviewer rather hear you find the bug, or find it themselves?']], 'Tiny, hand-checkable, and it hits the cancel-the-best path plus an edge case.'),
        D('ka-25', 'A sequence-number feed. Which pair of edge cases must you test?', [['A gap (5 arrives before 4) and a duplicate (4 arrives twice)', ''], ['Very large sequence numbers that might overflow a fixed-size integer', 'Python ints don\'t overflow. Which arrival orders break naive code?'], ['Messages whose text is very long or contains odd characters', 'Does the content matter, or the order and repeats?']], 'Gaps and duplicates are what sequence numbers exist for.'),
        D('ka-26', 'A position limit of 100. Current position is 90 and a buy of 10 arrives. Accept or reject?', [['Depends on whether the limit is inclusive; ask, and test exactly that case', ''], ['Reject: the order would take the position all the way to the limit', 'Does "a limit of 100" forbid reaching 100, or exceeding it?'], ['Accept: a position of 100 is not over a limit of 100', 'Usually right, but is it in the spec? What\'s the cost of guessing?']], 'Exactly-at-limit is the boundary test. Most specs mean "not beyond", but ask.'),
      ],
      exercise: { prompt: 'For a class with add(id, side, price, qty), cancel(id), fill(id, qty) and best_bid(), list six tests you\'d mention, each in a few words.', model: `<ol><li>Empty book: best_bid() is None.</li><li>Two bids: best is the higher.</li><li>Cancel the best: best moves to the next.</li><li>Cancel an unknown id: no error, returns False.</li><li>Partial fill then full fill: the order disappears at zero and its level too.</li><li>Duplicate add of the same id: rejected.</li></ol>` },
      links: [['Live coding mock: order book from a feed', '#/code/round2/live/feed']],
    },
    {
      id: 'extend', title: 'When the requirement changes',
      goal: 'Hear a new requirement and know which part of your class changes, before touching the code.',
      teach: `<p>Optiver's problems grow: part 2 adds something to part 1. Before editing, say <b>what the new requirement needs to find fast or remember</b>, and which of your structures already does it. Often it's one new field or one new dict, not a rewrite.</p>
        <p>"Now orders can be amended." → amend means changing price or quantity of an order by id. A quantity decrease can keep time priority; a price change must move the order to a new level, usually losing priority. You already have a dict id → order, so you find it in O(1); you need the order to know its price so you can remove it from the old level.</p>
        <p>Write part 1 so that it can grow: clear names, state in one place, small methods. That's what makes part 2 a ten-minute change.</p>`,
      cues: [
        ['"Now support amend / modify"', 'Find by id (dict), remove from the old place, insert in the new', 'Ask whether priority is kept.'],
        ['"Now handle multiple symbols"', 'A dict symbol → your existing class', 'Don\'t rewrite; wrap.'],
        ['"Now partial fills"', 'Remaining quantity becomes mutable; remove at zero', 'Check every method that reads quantity.'],
        ['"Now report X per trader"', 'A new dict keyed by trader, updated where events arrive', 'Update it in the hot path, read it cheaply.'],
        ['"Now orders that cross should trade"', 'A matching loop: while best prices cross, fill against the oldest at the best level', 'Partial fills and level removal follow.'],
        ['"Now make it thread-safe"', 'One lock around each public method, or one thread owning the state with a queue in', 'Say the trade-off: simplicity versus contention.'],
      ],
      drills: [
        D('ka-27', 'Part 2: "the book must now handle 200 symbols." Your part 1 class is a single-symbol book. What do you do?', [['Keep the class; add a dict symbol → book and route each call', ''], ['Add a symbol argument to every method and internal structure', 'What would that do to code that already works and is tested?'], ['Rewrite as one big sorted list of all orders for all symbols', 'How would best_bid for one symbol work then?']], 'Wrapping reuses tested code: one book per symbol.'),
        D('ka-28', 'Part 2: "amend(id, new_qty) can reduce quantity." What do you need, and what do you ask?', [['Find the order through the id dict and reduce its quantity; ask whether a reduction keeps time priority (usually yes)', ''], ['Cancel the order and add it again with the new quantity, reusing the existing cancel and add methods', 'What happens to its place in the queue if you do that? Is that what exchanges do for a reduction?'], ['Scan all the orders at its price level for the id, then reduce its quantity in place', 'Do you already have a faster way to find an order by id?']], 'Reductions usually keep priority; increases and price changes usually lose it. Ask, then implement.'),
        D('ka-29', 'Part 3: "reject any order that would take the trader\'s position beyond 500." Where does that check go?', [['A check method run before the order is accepted, with a dict (trader, symbol) → position updated on fills', ''], ['In on_fill: after each trade, compare the new position with 500 and flag the trader if over', 'Is it a pre-trade check if it runs after the trade?'], ['In the end-of-day report, which lists every trader whose position went beyond 500', 'When must a limit stop the order: before it goes out, or later?']], 'Pre-trade means before acceptance; positions come from fills.'),
        D('ka-30', '"Now make it thread-safe." Simplest correct answer for an interview?', [['One lock taken around each public method; mention a single-owner thread with a queue as the faster alternative', ''], ['No change needed: Python\'s GIL already stops two threads from running at the same time', 'Does the GIL make a sequence of several dict updates atomic?'], ['A separate lock on each individual order, so threads working on different orders never have to block each other', 'How would you keep the levels and the id dict consistent with locks on single orders?']], 'One coarse lock is simple and correct; say where contention would push you next.'),
      ],
      exercise: { prompt: 'Your part 1 is a position keeper: on_fill(symbol, side, qty, price) and position(symbol). Part 2: "Also report realised P&L using FIFO." Say what new state you need and where it\'s updated, before writing code.', model: `<ul><li><b>New state:</b> per symbol, a deque of open lots (qty, price), and a running realised P&amp;L.</li><li><b>Where:</b> in on_fill. A fill on the opposite side to the open lots closes them from the left (oldest first), adding (sell − buy) × qty for each; any remainder opens a new lot on the other side.</li><li><b>Edge cases:</b> a fill bigger than all open lots flips the position; partial lot closes.</li></ul><p>The position(symbol) code doesn't change. Then try it for real: the position keeper mock, part 2.</p>` },
      links: [['Live coding mock: position keeper', '#/code/round2/live/positions'], ['Then: all three mocks under the clock', '#/code/round2']],
    },
  ];

  const TRACKS = [
    { id: 'design', title: 'System design: asking the right questions', blurb: 'From the five kinds of question to spotting triggers, turning answers into decisions, quick numbers, running the hour and handling curveballs.', stages: DESIGN },
    { id: 'coding', title: 'Live coding: from spec to class', blurb: 'From reading the spec to clarifying questions, picking structures, costs, edge cases and growing your code when the requirement changes.', stages: CODING },
  ];
  const ALL = TRACKS.flatMap((t) => t.stages.map((s) => ({ ...s, track: t.id })));
  const byId = Object.fromEntries(ALL.map((s) => [s.id, s]));

  const marks = () => (store.get().code.r2g ||= {});
  const doneStage = (s) => s.drills.every((d) => d.id in marks());
  const firstRight = (s) => s.drills.filter((d) => marks()[d.id] === 1).length;

  function index(el) {
    el.innerHTML = `
      <a class="back" href="#/code/round2">← Interview 2 prep</a>
      <h1>The ladder: build it up step by step</h1>
      <p class="lede">The skills under the mocks, one at a time. Each stage teaches one idea, gives you cues ("when you hear this, ask that"), drills you on recognising them, and ends with a short exercise to compare with a model answer. Climb each track in order; the full role-plays and mocks come at the top.</p>
      <p class="small">A wrong pick gets a question back instead of the answer, and you try again. Only first tries count as right.</p>
      ${TRACKS.map((t) => {
        const next = t.stages.find((s) => !doneStage(s));
        return `<h2>${esc(t.title)}</h2><p class="small">${esc(t.blurb)}</p>
        <ol class="ladder">${t.stages.map((s, i) => `<li class="${doneStage(s) ? 'done' : s === next ? 'next' : ''}"><a class="card" href="#/code/round2/ladder/${s.id}"><b>${i + 1}. ${esc(s.title)}</b><span class="small">${esc(s.goal)}</span><span class="small">${doneStage(s) ? `done · ${firstRight(s)}/${s.drills.length} right first time` : s === next ? 'next up' : `${s.drills.length} drills`}</span></a></li>`).join('')}
        <li class="${next ? '' : 'next'}"><a class="card" href="${t.id === 'design' ? '#/code/design/sd-frankfurt' : '#/code/round2/live/positions'}"><b>Top: ${t.id === 'design' ? 'a full role-play, an hour, out loud' : 'a full live coding mock, an hour, out loud'}</b><span class="small">${t.id === 'design' ? 'Trading BMW in Frankfurt from Amsterdam, then the others, including four with no trading at all.' : 'Position keeper, then order book from a feed, then the risk gate.'}</span></a></li></ol>`;
      }).join('')}`;
  }

  function stage(el, s) {
    const t = TRACKS.find((x) => x.id === s.track), i = t.stages.findIndex((x) => x.id === s.id), next = t.stages[i + 1];
    el.innerHTML = `
      <a class="back" href="#/code/round2/ladder">← The ladder</a>
      <p class="small">${esc(t.title)} · stage ${i + 1} of ${t.stages.length}</p>
      <h1>${esc(s.title)}</h1>
      <p class="lede">${esc(s.goal)}</p>
      <div class="card">${s.teach}</div>
      <h2>Cues: when you notice this, do that</h2>
      <ul class="card ld-cues">${s.cues.map(([a, b, c]) => `<li><span class="ld-when">${esc(a)}</span><span class="ld-do">→ ${esc(b)}</span><span class="small">${esc(c)}</span></li>`).join('')}</ul>
      <h2>Drills</h2>
      <div>${s.drills.map(drillHtml).join('')}</div>
      <h2>Try it</h2>
      <div class="card" id="ld-ex"><p class="question">${esc(s.exercise.prompt)}</p>
        <textarea id="ld-ans" rows="5" placeholder="Your answer, in a few lines" aria-label="Your answer"></textarea>
        <div class="row"><button type="button" id="ld-show">Compare with a model answer</button></div>
        <p class="small" id="ld-nudge" hidden>Write something first, even a rough attempt: comparing your own answer is how this sticks.</p>
        <div class="solution" id="ld-model" hidden><h3>A model answer</h3>${s.exercise.model}<p class="small">Compare: which of these did you have, and which kind of point did you miss?</p></div></div>
      <h2>Practise next</h2>
      <div class="row">${s.links.map(([l, h]) => `<a class="btn ghost" href="${h}">${esc(l)}</a>`).join('')}</div>
      <div class="row" style="margin-top:14px">${next ? `<a class="btn" href="#/code/round2/ladder/${next.id}">Next stage: ${esc(next.title)} →</a>` : `<a class="btn" href="${t.id === 'design' ? '#/code/design/sd-frankfurt' : '#/code/round2/live/positions'}">The top: ${t.id === 'design' ? 'a full role-play' : 'a full mock'} →</a>`}<a class="btn ghost" href="#/code/round2/ladder">The ladder</a></div>`;
    el.querySelectorAll('.ld-drill').forEach((box) => wireDrill(box, s.drills.find((d) => d.id === box.dataset.id)));
    el.querySelector('#ld-show').addEventListener('click', () => {
      const typed = el.querySelector('#ld-ans').value.trim();
      if (!typed && el.querySelector('#ld-nudge').hidden) { el.querySelector('#ld-nudge').hidden = false; el.querySelector('#ld-show').textContent = 'Show it anyway'; return; }
      el.querySelector('#ld-nudge').hidden = true;
      el.querySelector('#ld-model').hidden = false;
    });
  }

  function drillHtml(d) {
    const prev = marks()[d.id] === 1 ? ' <span class="status-tag done">Right first time before</span>' : '';
    const order = QT.optOrder(d.opts.length, `ld:${d.id}`);
    return `<div class="card ld-drill" data-id="${d.id}"><p class="question">${esc(d.q)}${prev}</p>
      <div class="hb-opts">${order.map((k) => `<button type="button" class="hb-opt" data-k="${k}">${esc(d.opts[k][0])}</button>`).join('')}</div>
      <div class="hb-fb" aria-live="polite"></div></div>`;
  }

  // Socratic: a wrong pick gets its question back and stays crossed out; try again. Only a right
  // first pick is recorded as right.
  function wireDrill(box, d) {
    const fb = box.querySelector('.hb-fb');
    let tries = 0;
    box.querySelectorAll('.hb-opt').forEach((b) => b.addEventListener('click', () => {
      const k = +b.dataset.k, ok = k === 0;
      tries += 1;
      if (tries === 1) { marks()[d.id] = ok ? 1 : 0; store.touchDay(); store.save(); }
      if (ok) {
        box.querySelectorAll('.hb-opt').forEach((x) => { x.disabled = true; });
        b.classList.add('right');
        fb.innerHTML = `<span class="fb-inline ok">✓ ${tries === 1 ? 'Right' : 'Right on a second look'}</span> ${esc(d.why)}`;
      } else {
        b.classList.add('wrong');
        b.disabled = true;
        fb.innerHTML = `<p class="socratic">${esc(d.opts[k][1])}</p><span class="small">Think about that, then pick again.</span>`;
      }
    }));
  }

  QT.round2Ladder = { TRACKS, ALL, byId, doneStage, view: (el, id) => (id && byId[id] ? stage(el, byId[id]) : index(el)) };
})();
