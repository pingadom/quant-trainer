// Socratic teaching: answer a mistake with a question, not the answer. When an answer is wrong
// the first time, Theo asks one question that points at the likely slip and lets you try again;
// the worked solution comes after the second attempt. Before "Show answer", it asks for a guess.
// After a miss, it asks what you'll do differently, and shows your note when the question
// comes back for review.
//
// The question is chosen in this order: a sanity check the answer fails (a probability above 1),
// the kind of slip the coach recognises (complement, factor of 2, variance against SD…), a size
// check, then a question about the method for the topic, then a general one. Questions never
// contain the answer. Timed and scored modes (daily challenge, diagnostic, mocks, speed drills)
// keep the plain right-or-wrong flow.
(function () {
  const PREF = 'qt-socratic';

  // One question per kind of slip that coach.classify recognises.
  const SLIP = {
    complement: 'Which event does the question ask about: the one you worked out, or its opposite?',
    scale: 'Read your answer back: is it a decimal like 0.25, or a percentage like 25? Which form did the question want, and which did you type?',
    sign: 'Should this come out as a gain or a loss, above or below zero? Which way does the sign go?',
    reciprocal: 'Which quantity belongs on top of your fraction? If the bottom grew, should the answer grow or shrink?',
    factor2: 'Could you be counting each case twice, or only one of two mirror-image cases? Does order matter here?',
    square: 'Is the question asking for a variance or a standard deviation? Which one did you work out?',
    precision: 'You\'re close. Where did you round? Work it again keeping four significant figures until the end.',
  };

  // Questions about the method, for each topic. Each makes you look at the problem a different way.
  const TOPIC = {
    dice: [
      'What are the equally likely outcomes here, and how many are there?',
      'Is it easier to count the cases you want, or the ones you don\'t and subtract from 1?',
      'Does the order of the rolls matter for what you\'re counting?',
      'Can you condition on the first roll and see what\'s left to happen?',
    ],
    cards: [
      'Does order matter in what you\'re choosing? Should you be counting permutations or combinations?',
      'Are you counting any hand more than once? Could two cards swap roles and give the same hand?',
      'Would the complement be easier to count?',
      'Can you deal the cards one at a time and multiply the probabilities as you go?',
    ],
    bayes: [
      'What do you know for certain after the new information? What does the set of possibilities shrink to?',
      'Which is asked for: P(A | B) or P(B | A)? Which did you work out?',
      'What was the probability before any evidence (the base rate)? Did your answer use it?',
      'Imagine 1,000 cases. How many have each property, and how many of those match what you observed?',
    ],
    ev: [
      'Can you write the total as a sum of simpler pieces whose expectations you know, such as indicators?',
      'If you condition on what happens first, can you write the expected value in terms of itself?',
      'Where you have a choice, what is continuing worth, and when should you stop?',
      'Does linearity of expectation let you ignore how the pieces depend on each other?',
    ],
    walks: [
      'What stays fair as the walk moves? Is there a martingale you could stop?',
      'Can you write the answer from each position in terms of the positions next to it?',
      'What must the answer be at each boundary?',
      'If the game is fair, how does the chance of reaching one end depend on where you start?',
    ],
    markov: [
      'What are the states, and where can you go from each one, with what probability?',
      'From each state, can you write the expected steps (or the probability) in terms of the states it leads to?',
      'For order statistics: the k-th smallest is below x exactly when how many points fall below x?',
      'Is there a symmetry that makes every ordering equally likely?',
    ],
    options: [
      'Sketch the payoff at expiry. What shape is it?',
      'Does put-call parity connect what you\'re given to what you\'re asked?',
      'If volatility or time to expiry went up, which way should this price move? Does your answer move that way?',
      'Can you build this payoff from calls, puts, the stock and cash?',
    ],
    puzzles: [
      'Can you solve the smallest versions (1, 2, 3) and look for a pattern?',
      'Is there something that stays the same however the process runs?',
      'What happens if you work backwards from the end?',
      'Have you used every piece of information in the question?',
    ],
    sequences: [
      'What are the differences between neighbouring terms? And the differences of those?',
      'What do the ratios between neighbouring terms look like?',
      'Could two sequences be interleaved, one in the odd places and one in the even?',
      'Do the terms sit near squares, cubes, primes, powers of 2 or factorials?',
    ],
    dist: [
      'Which distribution tells this story: a count of successes, a waiting time, or a sum of many small pieces?',
      'What are its parameters here, and what are its mean and variance?',
      'If you standardise, how many standard deviations away is the value you care about?',
      'Is a normal approximation fair here, or are the numbers too small?',
    ],
    moments: [
      'Are the pieces independent? If not, which covariance terms appear?',
      'Is the question asking for a variance or a standard deviation?',
      'What does a constant do: what is Var(aX + b)?',
      'Would E[X²] − (E[X])² be easier than working with the deviations?',
    ],
    inference: [
      'What is the standard error of the estimate, and how does it change with n?',
      'Is the test one-sided or two-sided?',
      'What is the null hypothesis, and what would you expect to see if it were true?',
      'Which critical value goes with this confidence level?',
    ],
    regression: [
      'How are the slope and the correlation related? Where do the two standard deviations come in?',
      'What fraction of the variance does the fit explain, and how is that related to the correlation?',
      'Which variable is being predicted from which?',
      'What would the line predict at the mean of x?',
    ],
    finance: [
      'Are these simple returns or log returns? Do they add, or compound?',
      'How does volatility grow with the length of the period?',
      'Are you maximising the expected return, or the expected growth of wealth?',
      'Long or short, gain or loss: which way should the sign go?',
    ],
    timeseries: [
      'If the series is stationary, what is its long-run mean, and how quickly does it pull back?',
      'How does the correlation shrink with each extra lag?',
      'For the variance of a sum, have you counted the correlations between the terms?',
      'Does a shock today last, or die away?',
    ],
  };

  const GENERAL = [
    'What exactly is the question asking for? Say it in one sentence, then check that your answer is that.',
    'Can you solve a smaller or simpler version first, and build up?',
    'What would a rough estimate be? Is your answer about that size?',
    'Is there a quantity you assumed without checking? Which step are you least sure of?',
  ];

  const plain = (html) => String(html || '').replace(/<[^>]+>/g, ' ');
  const isProbQ = (q) => /\bprobab|\bchance\b|\blikel/i.test(plain(q));
  let turn = 0;

  // The one question to ask after a wrong answer `user` to problem `p` (with p.a the answer).
  // `topic` picks the method questions, taken in turn so the same one doesn't come twice running.
  function probe(user, p, { topic, slip } = {}) {
    const ans = p.a;
    if (isProbQ(p.q) && ans >= 0 && ans <= 1 && (user < 0 || user > 1)) {
      return 'Can a probability be below 0 or above 1? What range must your answer be in, and which step took it outside?';
    }
    const kind = slip || (QT.coach ? QT.coach.classify(user, ans) : 'method');
    if (SLIP[kind]) return SLIP[kind];
    if (ans !== 0 && user !== 0 && Math.sign(ans) === Math.sign(user) && Math.abs(Math.log10(Math.abs(user / ans))) >= 1) {
      return 'Before any working: roughly how big should the answer be? Is yours the right order of magnitude? Which step could have multiplied or divided by too much?';
    }
    const list = (topic && TOPIC[topic]) || GENERAL;
    return list[turn++ % list.length];
  }

  const enabled = () => { try { return localStorage.getItem(PREF) !== 'off'; } catch { return true; } };
  const setEnabled = (on) => { try { localStorage.setItem(PREF, on ? 'on' : 'off'); } catch { /* storage blocked */ } };

  QT.socratic = { probe, enabled, setEnabled, SLIP, TOPIC, GENERAL };
})();
