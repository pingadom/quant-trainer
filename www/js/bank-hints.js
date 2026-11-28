// Hints for every interview question, revealed one at a time. Each part's hints build up:
// first a nudge (what to look at), then the method, then the set-up, but never the answer
// itself. Keyed by question id, one list per part (open-ended questions have one list).
// tests/checks.js makes sure every part has hints and that no hint contains its answer.
(function () {
  const HINTS = {
    // ---------------------------------------------------------------- bank.js
    'js-reroll': [
      [`What is an expected value: how do you weight each payout?`, `If each face 1–6 is equally likely, what does the expected value reduce to?`, `What do you get when you add 1 + 2 + … + 6 and divide by 6?`],
      [`After seeing the first roll, what are your two choices?`, `What is a reroll worth to you, given that you must keep whatever comes up?`, `A reroll is worth the single-roll value from (a). Which first rolls are worth more than that, and which should you reroll?`, `If you keep 4, 5 and 6 and reroll the rest, what is (average of the kept faces × their probability) + P(reroll) × (value of a reroll)?`],
      [`Which decision is easiest to value: the first one or the last one?`, `With one reroll left, the game is worth your answer to (b). So what is the first reroll worth?`, `On the first roll, which faces are worth more than continuing?`, `If you keep 5 and 6, what is (5 + 6)/6 + (4/6) × (your answer to b)?`],
    ],
    'js-d30-d20': [
      [`Can you split the game into what you win and what you pay, and find the expectation of each separately?`, `If you condition on your roll x, how many of the 600 equally likely (x, y) pairs are wins for you?`, `If x ≤ 20, how many of their faces do you beat, remembering ties go to them? And if x > 20? How much do you collect each time you win?`, `When you lose you pay their roll y, and you lose whenever x ≤ y. For a given y, how many of your 30 faces lose?`, `Can you compute E[win] = Σ x·min(x − 1, 20)/600 and E[pay] = Σ y·y/600 over y = 1…20, and subtract?`],
    ],
    'js-d100-pay': [
      [`What shape might a good strategy take? When would you stop rolling?`, `Suppose you stop on any of the top n faces. How many rolls does that take on average, and how much do you pay?`, `If each roll stops with probability n/100, how many rolls do you expect, how many rerolls do you pay for, and what is the average face you stop on?`, `Can you write the value as V(n) = (201 − n)/2 − (100/n − 1) and maximise it? Where does calculus put n, and which nearby whole numbers should you check?`],
      [`Under your best n, what is the lowest face you'd keep?`, `Another way to see it: continuing costs $1 and is worth the game value. Below what roll should you reroll?`, `Using your answer to (a), which faces fall below the game value minus $1?`],
    ],
    'js-d20-3d6': [
      [`What are the means of the two distributions?`, `Both have mean 10.5 and are symmetric about it. What does that say about P(D > S) compared with P(S > D)?`, `If those two are equal, how does the answer relate to P(tie)? What is P(tie)?`, `Whatever 3d6 shows (always between 3 and 18), how likely is the d20 to match it?`],
      [`Do you know the variance of a fair n-sided die? (It's (n² − 1)/12.)`, `For 3d6, how do the variances of independent dice combine?`, `What is (36 − 1)/12 for one d6? And which value does the question ask for first?`],
    ],
    'js-two-dice-guess': [
      [`Which total is most likely? Which total is in the middle?`, `To minimise the expected distance from the truth, should you guess the mean, the median or the mode?`, `The distribution of two dice is symmetric. What does that say about its mean, median and mode?`],
      [`What are the possible distances from your guess, and how likely is each?`, `|S − 7| takes the values 0, 1, 2, 3, 4, 5 with counts 6, 10, 8, 6, 4, 2 out of 36. Can you combine them?`, `What do you get when you multiply each distance by its count, add, and divide by 36, i.e. 2·(1·5 + 2·4 + 3·3 + 4·2 + 5·1)/36?`],
    ],
    'sig-three-dice': [
      [`What are the outcomes (a triple, exactly a pair, all different), and how likely is each?`, `Out of 216 equally likely rolls, how many are triples?`, `How many rolls are all different (6 × 5 × 4)? Then how many must be exactly a pair?`, `What is 10·P(triple) + 5·P(pair) − 2·P(all different)?`],
    ],
    'sig-painting': [
      [`How do you weight each outcome?`, `It's real with probability 0.2 (worth 500k) and fake with 0.8 (worth 10k). What's the weighted sum?`, `What is 0.2 × 500,000 + 0.8 × 10,000?`],
      [`At what probability p would the painting's expected value exactly equal the price?`, `Can you write the expected value as a function of p: p·500k + (1 − p)·10k?`, `What p makes that equal to 120k?`],
    ],
    'sig-97-cards': [
      [`Does the number of cards in the deck matter?`, `Any 4 distinct cards are equally likely to come out in any order. How many orders are there?`, `How many orders do 4 cards have, and how many of them are ascending?`],
      [`Can you use your probability from (a)?`, `You win $10 with probability p and lose $1 otherwise. What's the expectation?`, `What is 10p − (1 − p)?`],
    ],
    'sig-next-card': [
      [`Before you see anything, how do "higher" and "lower" compare?`, `If higher and lower are equally likely, how does the answer relate to P(same rank)?`, `After one card, 51 remain. How many share its rank?`],
      [`How many cards are strictly above a 5?`, `Ranks above 5 run from 6 to ace. How many ranks is that, and how many cards of each?`, `What fraction of the 51 remaining cards is that?`],
    ],
    'sig-two-rolls': [
      [`After the first roll, what are your two choices?`, `What is a second roll worth?`, `Which faces are worth keeping, compared with the average of a die?`, `What is (sum of the kept faces)/6 + P(roll again) × (average of a die)?`],
    ],
    'opt-tennis': [
      [`What can happen from 30–30? Does it remind you of another score?`, `From 30–30 you need two points in a row to win, and a split takes you back to the same situation. Which score is that like?`, `If you group points in pairs, what can each pair be, and with what probabilities?`, `If the splits just restart the game, which pairs decide it, and what share of those do you win?`],
      [`Can you use the same formula as (a), with p = 0.9?`, `What are p² and q²?`, `Before computing: with a 90% chance per point, should the game be closer to 0.9 or to 1?`],
    ],
    'opt-increasing': [
      [`The dice can repeat. Which rolls could even be strictly increasing?`, `Can a roll with a repeated value be strictly increasing?`, `For a set of 3 different values, how many of its orders are increasing?`, `How many sets of 3 values can you choose from 6? What fraction of the 216 rolls is that?`],
    ],
    'imc-bankrupt': [
      [`If you track A's money, where does it start and where can the game end?`, `Can you name A's chance of winning everything from $1 and from $2, say P₁ and P₂?`, `From $1, what must A do next? From $2, what can happen? Can you write P₁ = (2/3)·P₂ and P₂ = 2/3 + (1/3)·P₁?`, `Can you solve the two equations? (Or does the gambler's ruin formula with r = q/p = 1/2 do it faster?)`],
    ],
    'imc-higher-die': [
      [`Which is easier to find: P(max ≤ m) or P(max = m)?`, `What does max ≤ m say about both dice, and what is its probability?`, `How do you get P(max = m) from P(max ≤ m) and P(max ≤ m − 1)?`, `Can you sum m × P(max = m) for m = 1…6?`],
    ],
    'imc-odd': [
      [`What's the chance that a single roll is odd, and are the rolls independent?`, `What distribution counts the tries until the first success?`, `What is the mean of a geometric distribution with success probability p?`],
    ],
    'cit-cubed': [
      [`What are the six possible payouts, and how do you average them?`, `What are the cubes of 1 to 6?`, `Do you know a shortcut for 1³ + … + n³ in terms of 1 + … + n?`],
      [`What is the expected roll, cubed?`, `Cubing is convex. What does Jensen's inequality say about E[X³] compared with (E[X])³?`, `What is 3.5 × 12.25?`],
      [`When is your roll's cube worth less than a fresh roll?`, `A fresh roll is worth your answer to (a). Which faces have cubes above that?`, `If you keep 5 and 6 and reroll 1 to 4, what is (125 + 216)/6 + (4/6) × (your answer to a)?`],
    ],
    'fr-poker': [
      [`From your opponent's side, when you raise, what might they be facing?`, `If you bluff a queen with probability q, what's the chance that a raise is a bluff?`, `What does calling win against a bluff and lose against an ace, and what does folding cost? When are the two equal?`, `Can you solve 2·q/(1 + q) − 2/(1 + q) = −1 for q?`],
      [`From your side with a queen, how do bluffing and checking compare?`, `What does checking a queen lose at showdown?`, `If they call with frequency c, what is bluffing worth: +1 when they fold, −2 when they call?`, `What c makes (1 − c) − 2c equal to −1?`],
      [`Which two cards could you be dealt, and how likely is each?`, `With an ace you raise and they call 2/3 of the time. What do you win when called, and when they fold?`, `With a queen you're indifferent between bluffing and checking, so what can you value it at?`, `What is ½ × (ace value) + ½ × (−1)?`],
    ],
    'ts-ols-stream': [
      [`With no intercept, what does least squares minimise?`, `What happens when you differentiate Σ(y − βx)² with respect to β and set it to zero?`, `If β = Σxy / Σx², what are the two sums for these three points?`],
    ],
    'ts-rent': [
      [`Start by pinning down exactly what you're predicting and how it will be used.`, `Then list the data you'd want: what describes a flat, where it is, and when it's let.`, `Propose a simple, explainable baseline before anything clever.`, `Say how you'd test it honestly (time-based split) and which errors matter most.`],
    ],
    'flow-poker': [
      [`Which is easier to find: the chance of hitting, or of missing on both cards?`, `On the turn, how many of the 47 unseen cards miss? On the river, how many of 46?`, `What is 1 − (38/47)(37/46)? Does the "rule of 4" (outs × 4%) agree roughly?`],
    ],
    'wc-deuce': [
      [`At 10–10, how do you win? What happens after a split?`, `If you look at the points in pairs, what can each pair be?`, `What are the chances of win–win and lose–lose? What does a split do?`, `If splits just restart, what share of the deciding pairs are wins: 0.4²/(0.4² + 0.6²)?`],
      [`What is the chance that a given pair of points ends the game?`, `If that chance is 0.4² + 0.6², what distribution does the number of pairs follow?`, `What is the expected number of pairs, and how many points is each pair?`],
    ],
    'wc-threes': [
      [`With one die, what is the expected score in terms of what each face is worth?`, `If threes count as zero, what are the six faces worth?`, `What is the average of those six values?`],
      [`You must keep at least one die. Which one should you always keep?`, `For the other die, what are your choices, and what is a re-roll worth (your answer to a)?`, `When is the second die worth keeping, compared with a re-roll worth 3?`, `Can you average min(d₁, d₂) + min(max(d₁, d₂), 3) over all 36 rolls, counting a three as 0?`],
    ],
    'wc-hat': [
      [`If you stop now, what do you expect to get?`, `Is that the average of the bills still in the hat?`, `After one bill is drawn and seen, how does that average change, on average?`, `If the expected average after a draw equals the average now (a martingale), can waiting help on average?`],
    ],
    'wc-over-100': [
      [`If the final total is 100 plus an overshoot, how big is the overshoot on average?`, `Is the roll that crosses 100 more likely to be big or small? Why?`, `Do you know the renewal result E[X(X + 1)]/(2E[X]) for the expected overshoot of a die roll X?`, `With E[X²] = 91/6 and E[X] = 3.5, what overshoot do you get, and what total?`],
      [`How does the final total relate to the number of rolls?`, `What does Wald's identity say: E[total] = E[number of rolls] × E[one roll]?`, `What is your answer to (a) divided by 3.5?`],
    ],
    'wc-stick-triangle': [
      [`When can three lengths make a triangle?`, `Each piece must be shorter than the other two combined. What does that mean compared with half the stick?`, `If you draw the two break points as (x, y) in the unit square, where are all three pieces below ½?`, `The good region is two small triangles. What's their total area?`],
    ],
    'wc-primes': [
      [`What does the prime number theorem say about how primes thin out?`, `If π(x) ≈ x/ln x, what is ln(10⁶)?`, `With ln 10 ≈ 2.303, what is ln(10⁶)?`, `Would x/(ln x − 1) give a better estimate than x/ln x?`],
    ],
    'wc-cube-walk': [
      [`Can you group the corners by distance from the target: 3, 2, 1, 0?`, `From each distance, where can the bug go next and with what probability? From 3 it always goes to 2; what about from 2 and from 1?`, `Can you write h₃ = 1 + h₂, h₂ = 1 + ⅔h₁ + ⅓h₃, h₁ = 1 + ⅔h₂?`, `What do the three equations give for h₃?`],
      [`In the long run, how often is the bug at its starting corner?`, `By symmetry, what fraction of the time does it spend at each corner?`, `How does the expected return time relate to that long-run fraction?`],
    ],
    'wc-branching': [
      [`Let q be the probability that a line starting from one cell dies out. Can you write an equation for q?`, `What can happen in the first minute?`, `If it splits into two, what must happen to both lines? What's the probability of that?`, `Can you solve q = ¼ + ¼q + ½q²? Which root is the answer: is the mean number of offspring above 1?`],
    ],
    'wc-ants': [
      [`Is the bouncing a distraction? What if the ants walked through each other instead?`, `Do two ants bouncing look any different from two ants passing, apart from swapped labels? So do the times ants fall off change?`, `How long does each "ghost" ant take to fall off?`, `What is the expected maximum of 500 independent uniforms on [0, 100]? (For n uniforms on [0, 1] it's n/(n + 1).)`],
    ],
    'wc-bayes-trader': [
      [`How likely are three winning days for each type of trader?`, `What are the prior odds of skilled to unskilled?`, `What is the likelihood ratio, (0.7/0.5)³?`, `What are the posterior odds (prior odds × likelihood ratio), and what probability is that?`],
    ],
    'wc-kelly-coin': [
      [`What does Kelly maximise?`, `For an even-money bet, do you know the Kelly fraction in terms of p and q?`, `With p = 0.6 and q = 0.4, what is p − q?`],
      [`After one bet, what is your bankroll multiplied by?`, `What is the expected log of that multiplier, p·ln(1 + f) + q·ln(1 − f)?`, `With f = 0.2, what is 0.6·ln 1.2 + 0.4·ln 0.8?`],
    ],
    'opt-all-faces': [
      [`How many favourable sequences are there, and how many in all?`, `How many sequences of six rolls are there?`, `How many sequences use each face exactly once?`],
      [`Can you break the wait into stages: waiting for the first new face, the second, and so on?`, `With k faces already seen, what's the chance that a roll is new?`, `If each stage is geometric with mean 6/(6 − k), what do the stages add to?`],
    ],
    'opt-three-cards': [
      [`Does the first card tell you anything on its own, when n is unknown? What should you do after it?`, `Why might you always look at a second card? What can you do once you have two to compare?`, `If the second is higher than the first, which cards could it be? Keep it, or swap for the last?`, `If the second is lower, what should you take? Can you go through all 6 orders and average your winnings above n?`],
    ],
    'imc-b-wins': [
      [`What happens if A's first flip is tails?`, `Then whose starting position is B in?`, `If P(B wins) = ½ × P(A wins), and the two add to 1, what is P(B wins)?`],
      [`Which conditional probability do you want: P(first flip wins | B wins)?`, `What has to happen for B to win on their first flip?`, `What is that probability divided by P(B wins) from (a)?`],
    ],
    'imc-walk': [
      [`Is a fair walk a martingale? What happens to its expected position?`, `Then what is the expected position when you stop?`, `If you stop at −100 with probability P and at +50 otherwise, what P makes −100P + 50(1 − P) = 0?`],
      [`For a fair ±1 walk, is X² − n also a martingale?`, `What does that say about E[time] compared with E[X² at the end]?`, `With barriers at distances a and b, what does that work out to?`],
    ],
    'akuna-fair-coin': [
      [`Is the method fair? Compare the probabilities of HT and TH.`, `What's the chance that a pair of flips decides?`, `What is 2 × 0.7 × 0.3, and what distribution does the number of pairs follow?`, `If each pair is 2 flips, what is 2 / P(a pair decides)?`],
    ],
    'dv-outliers': [
      [`Where do the outliers sit in a random order?`, `How many gaps do the 7 outliers split the 95 normal samples into?`, `By symmetry, how many normal samples does each gap hold on average?`, `How many gaps and outliers come before the third outlier, counting itself?`],
    ],
    'drw-ht-product': [
      [`With H heads, how many tails are there? So what do you need: E[H(100 − H)]?`, `Can you expand it as 100·E[H] − E[H²]?`, `How do you get E[H²] from Var(H) and E[H]? For 100 fair flips, Var = 100 × ¼.`],
    ],
    'js-four-coins': [
      [`Without the re-flip, what are four coins worth?`, `When does a re-flip help? Which coin would you re-flip?`, `A re-flipped tail becomes a head with probability ½. What is that worth?`, `How likely is it that you have at least one tail, 1 − (1/2)⁴? What do you add to the base value?`],
    ],
    'mm-geo': [
      [`What should a market be centred on?`, `What distribution does the number of flips until the first head follow?`, `What is the mean of a geometric distribution with success probability p?`],
      [`How does the spread of the payout tell you how wide to quote?`, `Do you know the variance of a geometric distribution, (1 − p)/p²?`, `With p = ½, what is the variance, and its square root?`],
    ],
    'mm-median5': [
      [`Is the median of five dice symmetric around anything?`, `If you swap every face k for 7 − k, what happens to the distribution of the median?`, `Where is a symmetric distribution centred?`],
    ],
    'opt-parity-rates': [
      [`Which relationship links puts and calls without any model?`, `Can you write put–call parity: C − P = S − K·e<sup>−rT</sup>?`, `With S = K = 100, r = 0.05, T = 1 and C = 10, what is P? (e<sup>−0.05</sup> ≈ 0.951.)`],
      [`Which Greek measures how the price moves with volatility?`, `For an at-the-money option, vega ≈ 0.4·S·√T per 1.00 (100 points) of volatility. What is it here?`, `How much is that for a 1-point move (0.01)? And which way does the price go when vol falls?`],
    ],
    'judge-quote': [
      [`What should you compare a trade price with: your fair value, or the other side of the market?`, `Selling at 10, what do you receive, and what is the share worth to you?`, `What is the price received minus your fair value?`],
      [`Buying at 11, what do you pay, and what is the share worth to you?`, `What is your fair value minus the price paid?`, `With both answers in hand, should you trade at all, or quote your own market?`],
    ],
    // ---------------------------------------------------------------- bank-reports.js
    'js-three-coins': [[`Instead of counting coins, could you count the ways of seeing heads?`, `How many heads faces does each coin have?`, `If every face is equally likely to be the one facing up, how many of the heads faces belong to the double-headed coin?`, `What fraction of all the heads faces is on the double-headed coin?`]],
    'js-treasure-bid': [
      [`What do you learn when your bid is accepted?`, `If you bid b, when does the seller sell? Given a trade, how is V distributed?`, `Given a trade, what is V on average, what do you resell for, and what did you pay?`, `You pay b and resell for 1.5 × (b/2). Is that ever positive?`],
      [`If you always buy, how is V distributed?`, `What is the expected resale, 1.5 × E[V], minus what you pay?`, `What is the mean of a uniform on [0, 1000]?`],
    ],
    'js-circle-regions': [
      [`What do 1, 2, 3 and 4 points give? Do you see a pattern?`, `Have you drawn 5 points with all their chords carefully, without assuming the pattern?`, `When you add a chord, how many regions does it add, counting the chords it crosses?`],
      [`Does the doubling pattern hold here? How would you count properly?`, `Can you count regions as 1 + (number of chords) + (number of crossings)?`, `How many chords are there (one per pair of points), and how many crossings (one per set of 4 points)?`],
    ],
    'js-even-heads': [[`Do you really need to add up binomial coefficients?`, `If you condition on the first 99 flips, how many outcomes of the last flip make the total even?`, `Exactly one of the two outcomes works. How likely is it?`]],
    'js-one-question': [[`How many equally likely sequences are there?`, `A yes/no answer splits the 2<sup>100</sup> sequences into two groups, and you then guess one sequence in the group you're told. How does your chance depend on the split?`, `If your chance is P(group) × 1/(size of group), does it ever change when you try different splits?`, `If it's always 2/2<sup>100</sup>, how do you write that as 1/2<sup>k</sup>?`]],
    'js-go-first': [
      [`Let p be the first player's chance of winning. Can you write an equation for it?`, `How often do they win immediately? And if they don't, what happens to the roles?`, `What does p = ½ + ½(1 − p) give?`],
      [`You win $30 with probability p and lose $30 otherwise. What's the expectation?`, `With p from (a), what is 30p − 30(1 − p)?`, `If going second is the alternative, what is going second worth, and how do they compare?`],
    ],
    'js-four-tails': [[`Which outcomes are left once you know there are at least two tails?`, `How many of the 16 outcomes have 0, 1, 2, 3 and 4 tails?`, `How many have at least two tails, and how many have exactly three?`]],
    'js-hht-htt': [
      [`Does anything matter before the first H? Can you start from "just seen an H"?`, `If the next toss is H (you have HH), can HTT ever beat HHT from here?`, `From HH, the run of H's must end with a T. Which pattern does that complete?`, `From HT, what does a T do, and what does an H do? Can you write p = ½·1 + ½·(½·0 + ½·p)?`],
    ],
    'js-socks': [[`When can you be forced to draw a third sock?`, `What's the chance that the first two match?`, `If they don't match, you hold one of each colour. What happens with the third sock?`, `What is 2 × P(match on draw 2) + 3 × P(not)?`]],
    'js-up-down-20': [
      [`Do percentage moves add or multiply?`, `What does up 20% multiply by? And down 20%?`, `What is 1.2 × 0.8, and does the order matter?`],
      [`After u up days and d down days, the price is 1.2<sup>u</sup> × 0.8<sup>d</sup> times the start. Can that equal 1?`, `Can you write it as fractions: (6/5)<sup>u</sup>(4/5)<sup>d</sup> = 6<sup>u</sup>4<sup>d</sup>/5<sup>u + d</sup>?`, `Can a number with no factor of 5 on top equal a power of 5 on the bottom?`],
    ],
    'js-handshakes': [[`What handshake counts are possible for one person?`, `Each person can shake hands with at most 28 others (not themselves, not their partner). If 29 people give different answers, what must those answers be?`, `Who didn't the person with 28 shake? Who shook nobody? Can you show they're a couple?`, `If you remove that couple and repeat (27 pairs with 1, and so on), which count is left unpaired?`]],
    'js-melons': [
      [`How many of the ten pair sums does each melon appear in?`, `If each is in 4 pairs, how does the sum of all ten totals relate to the total weight?`, `If you sort the weights a ≤ b ≤ c ≤ d ≤ e, which pair gives the smallest sum and which the largest? With the total, can you find c?`, `Which pairs give the second-smallest and second-largest sums?`],
      [`Does the same working as (a) give you all five weights?`, `With a + b = 16, a + c = 17 and c from (a), what is a?`, `Do your five weights reproduce all ten pair sums?`],
    ],
    'js-pooled-average': [[`Think about how the combined rate is computed: total goals over total shots.`, `Each match's rate is weighted by how many shots were taken in it.`, `Try a small example where one team takes most of its shots in the easy match.`, `This has a name: Simpson's paradox.`]],
    'js-odd-sum-d12': [
      [`The total stays even until the first odd roll, which ends the game. So what is the final total made of?`, `Which even totals can you be sitting on before the last roll, and how likely is each?`, `How likely are you to be at 0? And at any other even total?`, `A final total collects one path from each even total within one roll below it. Which final totals can be reached straight from the start, and which of those has the most even totals feeding it?`],
      [`Can you write P(end at 11) = (1/12) × Σ P(pass through even total t), for t = 0, 2, …, 10?`, `P(pass through 0) = 1 and P(pass through 2) = 1/12. How do you get each later value from the earlier ones it can be reached from?`, `What are P(4), P(6), P(8) and P(10), and what do they all add up to, divided by 12?`],
    ],
    'js-cheap-rerolls': [
      [`What about a threshold strategy: stop on the top k faces?`, `With a threshold k, how many times do you roll on average, what do the rerolls cost, and what face do you stop on on average?`, `If V(k) = (2n − k + 1)/2 − (1/n)(n/k − 1), what are V(1), V(2) and V(3)?`, `For n = 10, which of V(1), V(2) and V(3) is largest?`],
      [`What does the same formula give with n = 100?`, `For k = 1 and k = 2, does it simplify to n − 1 + 1/n?`, `Is k = 3 any better?`],
    ],
    'js-bus': [[`Each stop takes x passengers to x/4 + 7. What does that require of x?`, `What must x be divisible by before every stop?`, `If x = 4a, there are a + 7 after stop 1. What does that also need?`, `If you keep going, what are the conditions on a, then on the next variable? What's the smallest that works?`]],
    'js-guess-sum': [
      [`Do you want the most likely total, or the biggest expected payout?`, `What is the expected payout for guessing s, in terms of s and P(s)?`, `How many ways out of 60 can each total in the flat middle of the distribution be made? And totals outside it?`, `Among the equally likely totals, which is largest? Is 12 × P(12) any bigger?`],
      [`What is the expected payout of a guess: amount paid if right × P(right)?`, `What is your guess × the probability of that total?`, `How many ways out of 60 can it be made?`],
    ],
    'js-amoeba': [[`Let p be the probability that one amoeba's line dies out. Can you write an equation for it?`, `What can happen in the first minute? With k amoebas, what must happen to all k lines?`, `Does p = ¼(1 + p + p² + p³) capture that?`, `p = 1 is always a root. If you factor it out, which root of the quadratic lies in [0, 1)?`]],
    'js-square-37': [[`Is there a nearby number that's easy to square?`, `How far is 37 from 40?`, `How does (a − b)² = a² − 2ab + b² help?`]],
    'opt-80in8-examples': [
      [`Is there a nearby round number to work from?`, `If 46 = 50 − 4, how does (a − b)² = a² − 2ab + b² help?`, `Starting from 50² = 2500, what correction do you need?`],
      [`Do you know 1/17 = 0.0588235… (its cycle repeats every 16 digits)?`, `How does 2/17 relate to 1/17?`, `Or by long division: 20 ÷ 17 = 1 r 3, 30 ÷ 17 = 1 r 13, 130 ÷ 17 = 7 r 11. What comes next?`],
    ],
    'opt-bp-power': [
      [`A basis point is 0.01%. What do you multiply the fraction by?`, `Is 44/157 close to something easier, like 44/160 = 0.275?`, `How do you correct for using 160 instead of 157 (a factor of 160/157 ≈ 1.019)?`],
      [`Can you split 7<sup>2.5</sup> into 7² × √7?`, `Where does √7 sit? Try 2.6² = 6.76 and 2.65² ≈ 7.02.`, `What is 49 times your estimate of √7?`],
    ],
    'opt-circle-ages': [[`Do rotations matter? Can you fix the youngest person's seat?`, `How many ways can the other five sit around them?`, `How many of those arrangements go up in age clockwise? How many anticlockwise?`]],
    'opt-five-flips': [
      [`Can you use linearity: work out one coin, then multiply?`, `What is one coin worth, and with what probabilities?`, `If +1 and −1 are equally likely, what does each coin average?`],
      [`How do the variances of independent coins combine?`, `One coin is ±1 around a mean of 0. What's its variance?`, `What is the total variance, and its square root?`],
    ],
    'opt-hundred-flips': [
      [`What distribution does the number of heads follow?`, `What is the variance of a binomial, np(1 − p)?`, `What is the square root of that variance?`],
      [`The exact answer is C(100, 50)/2<sup>100</sup>. Too hard by hand, so how could you approximate it?`, `What normal distribution is the binomial close to, with σ from (a)?`, `The chance of one exact value at the mean is about the normal density at its peak. What is 1/(σ√(2π))?`],
    ],
    'opt-doubles-cancelled': [
      [`What is the plain expected total of two dice?`, `How much do the doubles contribute? Each double (1,1), …, (6,6) has probability 1/36.`, `What are the doubles' totals, and what do they add up to?`],
      [`If doubles are rerolled, what are you conditioning on?`, `Can you write E[total | not double] = E[total × 1(not double)] / P(not double)?`, `Using (a) for the top and 30/36 for the bottom, what do you get? Or: what is the average of the doubles?`],
    ],
    'sig-even-bonus': [
      [`What are the six payouts, if odd faces pay their value and even faces pay double?`, `Are the payouts 1, 4, 3, 8, 5 and 12?`, `What is their average?`],
      [`What is a reroll worth?`, `When is a payout worth keeping?`, `Which faces have payouts above the reroll value?`, `What is (sum of the kept payouts)/6 + P(reroll) × (value of a reroll)?`],
    ],
    'sig-wait-six': [[`What's the chance that a roll is a 6?`, `What distribution counts the rolls until the first success?`, `What is the mean of a geometric distribution? Or can you solve E = 1 + (5/6)E?`]],
    'sig-ordered-rolls': [[`What are the three cases for the first roll compared with the second?`, `By symmetry, how do first < second and first > second compare?`, `What's the chance of a tie, and how do you split what's left?`]],
    'sig-revolver': [
      [`You know the click came from an empty chamber. Which one could it be?`, `Is it equally likely to be any of the 4 empty chambers?`, `With the chambers in a circle (B, B, E, E, E, E), for each empty chamber, is the next one empty?`],
      [`What does spinning again do to what you know?`, `How many of the 6 chambers are empty?`, `Comparing with (a), should you spin?`],
    ],
    'sig-match-heads': [
      [`What is the distribution of heads for three coins? (0, 1, 2, 3 with probabilities 1, 3, 3, 1 over 8.)`, `Can you write P(match) = Σ P(you get k) × P(friend gets k)?`, `What do you get when you square each probability and add?`],
      [`You win 2 with probability p from (a) and lose 1 otherwise. What's the expectation?`, `What is 2p − (1 − p)?`, `If the answer is negative, what does that say about the bet?`],
    ],
    'sig-hth': [[`How much of HTH have you built so far: nothing, "H", or "HT"?`, `From "HT", where does a T send you? From "H", where does another H leave you?`, `Can you write E₀ = 1 + ½E₁ + ½E₀, E₁ = 1 + ½E₁ + ½E₂, E₂ = 1 + ½·0 + ½E₀?`, `What do they give for E₀? (Shortcut: HTH overlaps itself. How much does that add to the 8 flips of a non-overlapping pattern?)`]],
    'sig-25-swimmers': [[`What's a natural first step? Could you race everyone once, in five heats?`, `If you race the five heat winners, what does that race's winner tell you?`, `Which swimmers could still be 2nd or 3rd overall? Who can you rule out because three or more are known to be faster?`, `How many candidates are left, and what do you do with them?`]],
    'sig-hawk': [[`What model of hawk arrivals could you assume? A steady rate, independent over time?`, `Then how does "no hawk in an hour" relate to the two half-hours?`, `If P(none in ½ hour)² = P(none in an hour) = 0.2, what is P(none in ½ hour)?`, `What is 1 minus that?`]],
    'sig-sock-drawer': [[`How likely are two reds from each drawer?`, `With replacement, what are P(two reds | X) and P(two reds | Y)?`, `With equal priors, what is 0.4² / (0.4² + 0.7²)?`]],
    'sig-count-50': [[`Could you work backwards from 50?`, `Which totals should you aim to say: ones from which your opponent can't reach 50, but you can whatever they add?`, `From 39, where can any move of 1–10 land, and can you then reach 50? So is 39 a winning total to say?`, `How far apart are the winning totals going down from 50?`]],
    'sig-circle-ages': [[`Can you fix the youngest person's seat?`, `How many ways can the other four sit?`, `How many of those orders go up clockwise, and how many anticlockwise?`]],
    'imc-three-profits': [[`Does the uniform distribution or the €100k matter?`, `Can there be ties? By symmetry, how do the orderings of A, B and C compare?`, `How many orderings are there?`]],
    'imc-options-payoffs': [[`Write each payoff at expiry first: a call pays max(S − K, 0), a put max(K − S, 0).`, `Then subtract the premium you paid (long) or add the premium you received (short).`, `Read off the worst and best cases from your sketch.`, `For the short put, think about who pays whom for taking on risk, and when that's a good deal.`]],
    'imc-swim-atlantic': [[`Break it into distance and speed.`, `Roughly how far is Amsterdam to New York? (Several thousand kilometres.)`, `How fast does a strong swimmer go, and for how many hours a day?`, `Distance ÷ (km per day). Then give a range and say what would change it most.`]],
    'imc-two-child': [
      [`What are the equally likely families?`, `Which families does "at least one boy" rule out?`, `How many of the remaining families are BB?`],
      [`What is the information about now: the family, or one particular child?`, `Is the other child independent of the one you met?`, `Or count: in BB you always meet a boy, but in BG and GB only half the time. How should you weight the families?`],
    ],
    'imc-grid-balls': [[`Is the complement easier: P(no two share a row or column)?`, `If you place the balls one at a time, where can the first go?`, `The second must avoid the first's row and column. How many of the remaining 15 squares are allowed?`, `The third must avoid two rows and two columns. How many of the remaining 14 squares are allowed?`]],
    'imc-weekday': [[`Is the complement easier: all three born on different weekdays?`, `The first can be any day. What's the chance the second differs, and then the third differs from both?`, `What is 1 minus that?`]],
    'cit-every-face': [[`Can you break the wait into stages: the first new face, the second, and so on up to the sixth?`, `With k faces already seen, what's the chance that a roll is new?`, `If each stage is geometric, what is its mean?`, `What is 6(1/6 + 1/5 + 1/4 + 1/3 + 1/2 + 1)?`]],
    'cit-coin-ranges': [[`How many standard deviations from the mean is each range?`, `For 100 flips the mean is 50 and σ = 5. How many σ is 40–60?`, `How much of a normal lies within ±2σ? Does including the endpoints push it up or down?`, `For 1000 flips σ ≈ 15.8, so how many σ is 400–600? Which range is more likely?`]],
    'cit-local-min': [[`Can you use linearity: the chance that one position is a local minimum, times 5?`, `A number and its two neighbours are three different values in random order. What does that make easy?`, `What's the chance that the middle one is the smallest of three?`]],
    'cit-heads-market': [
      [`What are the mean and variance of heads in n fair flips?`, `What is the standard deviation, √(n/4)?`, `What is that for n = 100?`],
      [`Should the width scale with n, or with the standard deviation?`, `How does the standard deviation grow with n?`, `If n goes up by a factor of 100, by what factor does √n grow?`],
    ],
    'cit-exceed-2': [[`Do you know the classic first: the expected number of draws to exceed 1?`, `If m(x) is the expected number of draws to exceed x, what is m(x) for 0 ≤ x ≤ 1?`, `For 1 ≤ x ≤ 2, if you condition on the first draw u, can you get m′(x) = m(x) − m(x − 1) from m(x) = 1 + ∫₀¹ m(x − u) du?`, `Solving that on [1, 2] with m(1) = e, what is m(2)?`]],
    'cit-disk': [
      [`Why is the radius √U? What is P(R ≤ r)?`, `What is P(R ≤ ½) = P(√U ≤ ½) in terms of U?`, `Does that match the area of an inner disk of radius ½?`],
      [`If the radius itself is uniform on [0, 1], what changes?`, `What is P(U ≤ ½)?`, `Comparing with (a), where does this put too many points?`],
      [`For a uniform point on the disk, what is the density of its distance from the centre?`, `Can you write E[R] = ∫₀¹ r · 2r dr?`, `What is the integral of 2r² from 0 to 1?`],
    ],
    'cit-bag-stones': [
      [`Can you use Bayes over the number of black stones, k = 0 to 4?`, `What is P(first two black | k) = C(k, 2)/C(4, 2)? For which k is it zero?`, `Do you get weights of 1, 3 and 6 (out of 6) for k = 2, 3 and 4?`, `Given k, what's the chance that the next stone is black?`],
      [`An even-money $1 bet wins $1 with probability p and loses $1 otherwise. What's the expectation?`, `Can you write it as p − (1 − p) = 2p − 1?`, `What is it with your answer to (a)?`],
      [`If the stones are independent, does seeing two black ones tell you anything about the others?`, `What does independence say about the information in the first two draws?`, `So what is the third stone's probability of being black?`],
    ],
    'cit-meet-10': [[`Can you draw the hour as a unit square of arrival times?`, `When do they meet, in terms of the difference in arrival times (10 minutes = 1/6 hour)?`, `Where do they miss? What's the area of the two corner triangles, each with legs 5/6?`]],
    'cit-normal-cond': [
      [`Is (X, Y) rotationally symmetric? Then how do probabilities relate to angles?`, `What shapes are the regions X > 0 and X + Y > 0?`, `What angle is their intersection, and what angle is the condition alone?`],
      [`If S = X + Y, what is E[X | S], by symmetry between X and Y?`, `Then what is E[X | S > 0] in terms of E[S | S > 0]? What is the distribution of S?`, `For Z ~ N(0, 1), E[Z | Z > 0] = √(2/π). How do you scale it by √2 and halve it?`],
    ],
    'cit-convolution': [
      [`How do you get the density of a sum of independent variables from their densities?`, `For two uniforms, what shape is it, and where is its peak?`, `What is f(s) for 1 ≤ s ≤ 2?`],
      [`Which area under the triangle is P(S > 1.5)?`, `What is the base of that small triangle?`, `What is its height at 1.5, from (a)?`],
    ],
    'cit-vega-gamma': [[`Think about how gamma and vega depend on time to expiry.`, `Short-dated options have most of the gamma; long-dated options have most of the vega.`, `So you want to be short one maturity and long the other, at the same strike.`]],
    'cit-regression': [[`List what ordinary least squares assumes about the relationship and about the errors.`, `For each assumption, name a plot or a test you'd actually run on the residuals.`, `For ridge vs lasso, think about what each penalty does to small coefficients.`]],
    'cit-behavioural-2': [[`Pick one story per prompt and keep it to about two minutes.`, `Use STAR: situation, task, what you did, the result.`, `End with what you learned or would do differently.`]],
    'cit-sqrt-30': [[`Is there a nearby perfect square? What is 5.5²?`, `Can you refine with one Newton step, x − (x² − 30)/(2x)?`, `What is 5.5 − 0.25/11?`]],
    'drw-bottom-card': [[`If you watch the original bottom card, how does it move up?`, `When does it rise? How many cards are below it?`, `With k cards below, what's the chance that a moved card lands below it, (k + 1)/52? How many moves is that on average?`, `What do the waits for k = 0, …, 50 add up to? It's 52 times a harmonic number, and H<sub>n</sub> ≈ ln n + 0.577.`]],
    'drw-cube-colours': [[`Could you count colourings first, then divide by the symmetries?`, `How many ways are there to paint the faces?`, `How many rotations does a cube have? (Which face could be on top, and how many ways to turn it?)`, `Or directly: with colour 1 on the bottom, how many choices for the top, and how many ways to arrange the four sides around a circle?`]],
    'hrt-three-before-six': [[`What about the first roll that is either a 3 or a 6?`, `How long does that take on average? Does knowing it was a 3 change when it happened?`, `Each roll is a 3 or a 6 with probability 1/3. After that first 3, what's left of the game?`, `After the 3, you still need a 6, starting completely fresh. How long does that take?`]],
    'fr-ten-second-estimates': [
      [`If you take logs, what is log₁₀ of the answer?`, `With log₁₀ 2 ≈ 0.301, what number is 10<sup>0.1</sup> close to?`, `Which number between 1.2 and 1.3 has a cube of 2? Try cubing a couple of candidates.`],
      [`Can you write log<sub>1.2</sub> 3 as ln 3 / ln 1.2?`, `With ln 3 ≈ 1.099 and ln 1.2 ≈ 0.182, what's the ratio?`, `Does repeated squaring agree: 1.2² = 1.44, 1.2⁴ ≈ 2.07?`],
      [`How does the number of digits of x relate to log₁₀ x?`, `What does Stirling give: log₁₀ n! ≈ n·log₁₀(n/e) + ½·log₁₀(2πn)?`, `With 50/e ≈ 18.4 and log₁₀ 18.4 ≈ 1.265, what do you get?`],
      [`How long and wide is an Olympic pool?`, `How deep is it, roughly?`, `What is length × width × depth?`],
    ],
    'fr-pizza': [[`How many earlier cuts can each new cut cross?`, `If a cut crosses k earlier cuts, how many pieces does it add?`, `Starting from 1 piece, what is 1 + (1 + 2 + … + 10)?`]],
    'fr-second-die': [[`Can you use linearity: the first die plus the second die when it's rolled?`, `What does the first die average?`, `How likely is the second die to be rolled, and what does it average?`]],
    'fr-traffic': [[`What model of cars could you assume? A steady rate, independent over time?`, `How does "no car in a minute" relate to the two halves?`, `If P(none in 30 s)² = 3/4, what is P(none in 30 s), and what is 1 minus that?`]],
    'fr-ruin-6-4': [[`Is the game fair? If so, what does that say about A's expected wealth?`, `If A's expected money stays at $6 throughout, what must it be at the end?`, `At the end A has $10 (probability p) or $0. What p makes 10p = 6?`]],
    'fr-walk-two': [[`How does each toss change heads − tails, and with what probabilities?`, `What is the average drift per toss?`, `Moves are ±1, so you hit +2 exactly. What does Wald's identity give: target = drift × E[tosses]?`, `Or: getting up by one takes E₁ = 1 + (1/3)·2E₁ tosses. What is E₁, and how many times do you need it?`]],
    'akuna-told-heads': [
      [`Which reading of "one of them is heads" is meant?`, `Which of the 8 outcomes have no heads?`, `7 outcomes remain, all equally likely. How many are HHH?`],
      [`Are you working with the same 7 outcomes as (a)?`, `How many of them have exactly two heads?`, `Exactly two heads means one tail. Which coins could it be?`],
      [`What have you learned now: something about the set, or about one specific coin?`, `Are the other two coins independent of it?`, `What do both of the others need to be?`],
    ],
    'akuna-max-dice': [
      [`What is P(max ≤ m) for two dice?`, `How do you get P(max = m) from it?`, `What is Σ m(2m − 1)/36?`],
      [`For a positive integer variable, do you know E[X] = Σ P(X ≥ m)?`, `What is P(max ≥ m) = 1 − ((m − 1)/6)³?`, `What does the sum over m = 1…6 give: 6 − (0³ + 1³ + … + 5³)/216?`],
    ],
    'akuna-look-say': [[`What happens if you read each term out loud?`, `How does "12" become 1112?`, `Can you read 132112 the same way, group by group: 1, 3, 2, 11, 2?`]],
    'akuna-planets': [[`It's not numeric. Think of a well-known ordered list.`, `M, V, E, M, J: something in order from the Sun.`, `What comes after Jupiter?`]],
    'jump-triple': [[`What do you get when you substitute c = 40 − a − b into a² + b² = c²?`, `If you expand, do you get 0 = 1600 − 80(a + b) + 2ab?`, `Can you rearrange it to (40 − a)(40 − b) = 800?`, `Which factor pair of 800 has both factors under 40? (Or which Pythagorean triples have a perimeter of 40?)`]],
    'jump-normal': [[`Can you rewrite the event as X − 5Y > 0?`, `What distribution does X − 5Y have, as a combination of independent normals?`, `What is its mean? Is it symmetric about 0?`]],
    'mav-pens': [
      [`What does each sale do to your position?`, `How many times did you sell?`, `What sign does a short position have?`],
      [`How much did you receive in total?`, `What are the four pens worth at 22 each?`, `What is 13 + 16 + 19 + 22, compared with that?`],
      [`For a profit, how must the cost of buying 4 pens compare with what you received?`, `What's the largest whole number p with 4p < 70?`, `Since it's whole numbers and strictly less, have you checked the boundary?`],
    ],
    'mav-chessboard': [[`What fixes a rectangle on the board?`, `How many vertical and horizontal lines does an 8 × 8 board have?`, `How many ways can you choose 2 of the 9 vertical lines and 2 of the 9 horizontal lines?`]],
    'mav-weighings': [
      [`How many outcomes does each weighing have?`, `How many cases can k weighings tell apart? How many cases are there?`, `What happens if you weigh 3 against 3 first?`],
      [`How many cases are there: 12 balls × (heavier or lighter)?`, `How does that compare with 3<sup>k</sup> for k = 2 and 3?`, `What if you start with 4 against 4? What rearrangement does the second weighing need?`],
    ],
    'mav-17-7': [[`Can you split it as 17/7 = 2 + 3/7?`, `What pattern do the decimals of sevenths follow?`, `1/7 = 0.142857…, so where does 3/7 start in that cycle? How many digits do you need before rounding?`]],
    'mav-cycles': [[`Could you build the permutation one person at a time?`, `When the k-th person is placed, what's the chance they close a new cycle?`, `By linearity, what is E[cycles] = 1 + 1/2 + … + 1/n for n = 4?`]],
    'mav-tower': [[`How many ways are there to draw 5 of the 18 blocks?`, `How many ways can you choose which two colours appear?`, `From those 12 blocks, how many draws of 5 are there, and how many of them use only one colour?`, `What is 3 × (C(12, 5) − 2·C(6, 5)) / C(18, 5)?`]],
    'mav-numerical-test': [
      [`What happens if you halve one and double the other?`, `Is 70 × 13 easier than 35 × 26?`, `Can you go one step further: 7 × 130?`],
      [`Does the same trick work: 15 × 76 = 30 × 38?`, `What is 3 × 380?`, `Or: what is 10 × 76 + 5 × 76?`],
    ],
    'flow-etf-weight': [[`How is an ETF's value related to its holdings?`, `How many holdings move?`, `What is weight × stock move = 0.08 × 5%?`]],
    'flow-maths-test': [
      [`Can you split one number into a round part and a small part?`, `What are 23 × 50 and 23 × 2?`, `What do the two products add to?`],
      [`Since only the nearest million is needed, how much can you round?`, `Can you split it as 9234 × 2400 + 9234 × 35?`, `If 9234 × 24 ≈ 221,600, what is 9234 × 2400 in millions, and what does the 35 add?`],
    ],
    'flow-watermelon': [[`What doesn't change when the water evaporates?`, `Before, how much of the 100 pounds is not water?`, `After, that same amount is 2% of the new weight. What is the new weight?`]],
    'dv-ten-cards': [
      [`What is the variance of one card?`, `Do you know the variance of a uniform value on 1…n, (n² − 1)/12?`, `How do the variances of independent cards combine, and what is the square root at the end?`],
      [`What does the total of 10 cards look like, and where is it centred?`, `For a normal, E|X − μ| = σ√(2/π) ≈ 0.8σ. What σ applies here?`, `What do you get with σ from (a)?`],
    ],
    'dv-three-cards': [
      [`Can you use linearity of expectation?`, `What does each card average: (1 + … + 13)/13?`, `Does replacement matter for the mean?`],
      [`With replacement, how would the variances combine?`, `What is one card's variance, (13² − 1)/12?`, `Without replacement, the variance is multiplied by (N − n)/(N − 1) = 49/51. What is the square root of the result?`],
    ],
    'ec-option-strategies': [[`Draw each payoff at expiry before naming any Greeks.`, `Straddle and strangle profit from big moves. Butterfly and condor profit from small ones.`, `A calendar spread mixes two expiries at the same strike.`, `Long big-move strategies are long gamma and vega; short ones are the opposite. Think about which option decays faster in a calendar.`]],
    'ec-vix-hibor': [[`VIX: think "fear gauge". What market does it measure, and from what prices?`, `HIBOR: break the acronym down: Hong Kong, Interbank, Offered Rate.`, `For US rates, which Fed committee meets about eight times a year?`]],
    'om-abs-diff': [[`What are the possible differences?`, `In how many of the 36 rolls does a difference of d (d ≥ 1) happen?`, `What is Σ d × 2(6 − d) / 36?`]],
    'bel-local-max': [[`Can you use linearity: the chance that one person is taller than both neighbours, times 18?`, `A person and their two neighbours are three different heights in random order. What does that make easy?`, `How likely is the middle one to be the tallest of three?`]],
    'sq-meeting': [[`Can you draw the arrival times as a point (x, y) in a unit square?`, `When do they meet, in terms of |x − y|?`, `What's the area of the two corner triangles where they miss, and what is 1 minus that?`]],
    'sq-biased-coin': [[`What are the two hypotheses?`, `How likely are both results under each hypothesis?`, `If coin 1 is biased, what is P(2 of 3 heads at 2/3) × P(1 of 3 heads at 1/2)? And if coin 2 is biased?`, `With equal priors, what is L₁/(L₁ + L₂)?`]],
    'val-two-fives': [[`How much progress can you have: no 5 yet, or "just rolled a 5"?`, `From "just rolled a 5", what does another 5 do, and what does anything else do?`, `Can you write E₀ = 1 + (1/6)E₁ + (5/6)E₀ and E₁ = 1 + (5/6)E₀?`, `What do they give? (Is there a shortcut for two in a row with probability p: 1/p + 1/p²?)`]],
    'opt-swe-hft': [[`Follow one price update from the exchange to your order going out, and name each stage it passes through.`, `For each stage, say how the data arrives and leaves (which protocol, which thread) and what could fail.`, `Then the hardware: where the servers are, what the network cards do, and what you measure to find where the time goes.`]],
    'opt-swe-tickets': [[`Start with the requirements: what must never happen, and what happens in the first minute of a big sale?`, `The hard part is two buyers clicking the same seat at the same moment. What single operation can only succeed for one of them?`, `Then the spike: how do you stop a million buyers reaching the database at once, and what can safely be cached?`]],
    'opt-swe-queue': [[`Start with the simplest version that works, and say what each operation costs.`, `On an array, what do you need to remember so that nothing ever has to shift?`, `For two threads: which index does each thread write, and what stops the two cores fighting over the same cache line?`]],
    'opt-swe-tcp-udp': [[`Compare them on reliability, ordering, connection setup and overhead.`, `For market data: if a packet is lost, is the price in it still useful by the time it is resent?`, `For orders: what goes wrong if an order or a cancel arrives twice, or never?`]],
    'opt-swe-languages': [[`Compare how each one runs (compiled, JIT, interpreted) and how it manages memory.`, `What makes a program's speed unpredictable, rather than just slow?`, `Match each language to the job where its strengths matter most.`]],
    'opt-swe-behavioural': [[`Prepare specific stories before the interview: a project, a failure, a real weakness.`, `For "why Optiver", say why engineering at a market maker differs from a tech company.`, `For the market maker question, cover quoting both sides, earning the spread and managing the risk.`]],
    'opt-behavioural': [[`Pick specific stories before the interview: one achievement, one team conflict.`, `For "why Optiver", name something concrete about how the firm trades or trains.`, `Keep each answer to about two minutes: situation, what you did, result, lesson.`]],
    'sig-behavioural': [[`Split it: why trading, then why SIG.`, `Give a specific moment you got hooked on trading-style decisions.`, `For SIG, mention something concrete, such as its focus on decision-making under uncertainty and games.`]],
    'imc-behavioural': [[`Prepare one example for each question; don't improvise all four.`, `For risk: show you size decisions to your edge and know when to stop.`, `For the personality test: agree or disagree with specifics, and show self-awareness.`]],
    'cit-behavioural': [[`Avoid answers about money or prestige.`, `Describe a moment that made you want to trade (a game, a market you followed).`, `End with evidence you already think in probabilities.`]],
    'hrt-behavioural': [[`Pick a project you can defend line by line.`, `Be clear about what you did versus your team.`, `Prepare for "why that method?" and "how would you know if it was wrong?"`]],
    'fr-behavioural': [[`Why trading, why Five Rings, why you: about a minute each.`, `Name something concrete about the firm.`, `Show you enjoy probability and games, with an example.`]],
    'jump-behavioural': [[`Be honest about your level.`, `If you have no professional experience, talk about the games you've practised.`, `Mention quote widths, how you adjusted after being hit, and inventory you carried.`]],
    'mav-behavioural': [[`Prepare four short stories: a setback, a trading mistake, an achievement, and what you do for fun.`, `For the mistake: own it quickly, explain your thinking at the time, then what you'd do now.`, `Keep each answer specific and under two minutes.`]],
    'flow-behavioural': [[`Market makers earn the spread and get paid for providing liquidity.`, `For Flow Traders specifically: think ETFs, and creating or redeeming units.`, `Arbitrage: a riskless profit from a price difference. Give an example, like an ETF priced above its holdings.`]],
    'dv-behavioural': [[`For "why Da Vinci", tie your past experience to options trading.`, `For the first-year question, name a real weakness and your plan to fix it.`, `Avoid "I'm a perfectionist".`]],
    'virtu-behavioural': [[`How does an electronic market maker earn money? Spreads, at huge volume.`, `For HFT, think technology, latency, risk limits and costs, not just prediction.`, `For skills, pick two concrete ones and an example of each.`]],
    // ---------------------------------------------------------------- bank-classics.js
    'virtu-clock': [
      [`How fast does each hand turn, in degrees per hour?`, `If the minute hand does 360°/h and the hour hand 30°/h, how much does the minute hand gain each hour?`, `How often does it gain a full 360° and catch the hour hand?`, `How many of those intervals fit into 24 hours? (Is it 24? What happens around 12?)`],
      [`At 3:15, where does the minute hand point, in degrees?`, `Is the hour hand exactly on the 3? How far towards the 4 has it moved?`, `Each hour mark is 30°. How far past 90° is the hour hand, and where is the minute hand?`],
    ],
    'virtu-doors': [[`Who toggles door d?`, `How many toggles leave a door open?`, `Divisors come in pairs (k and d/k). When does a number have an unpaired divisor?`, `Which numbers have an odd number of divisors, and how many are there up to 100?`]],
    'tib-pirates': [
      [`Could you work up from small numbers of pirates?`, `With two pirates, the proposer's own vote is half, so the proposal passes. What does the proposer keep?`, `With three pirates, the proposer needs one more vote. Whose vote is cheapest, and what does it cost?`, `Going to four and then five, whose votes can be bought for 1 coin each: who would get 0 in the next round down?`],
      [`Can you continue the pattern from (a) to six pirates?`, `With seven pirates, how many extra votes does the proposer need, ⌈7/2⌉ − 1?`, `What does each of those votes cost, and whose votes are cheapest in the six-pirate split?`],
    ],
    'akuna-st-petersburg': [
      [`Can you write the expected value as a sum over k, the number of tosses?`, `If P(first head on toss k) = 2<sup>−k</sup> and the prize is 2<sup>k</sup>, what does each k ≤ 20 contribute?`, `If each k up to 20 contributes $1, how much is that in total?`, `Every longer game pays the cap 2<sup>20</sup>. What is P(no head in the first 20 tosses), and what does that tail add?`],
      [`Does the same reasoning as (a) work, with the cap at 2<sup>30</sup>?`, `If each k ≤ 30 contributes $1 and the tail contributes one more, what's the total?`, `How much does a thousand-times bigger bank add?`],
    ],
    'cl-die-square': [
      [`Do you need the average of X², or the square of the average?`, `What are the squares of the six faces?`, `What do they add up to, divided by 6?`],
      [`Does the gap between E[X²] and E[X]² have a name?`, `Do you know Var(X) = E[X²] − E[X]²?`, `With your answer to (a) and E[X] = 3.5, what is it?`],
    ],
    'cl-two-sixes': [
      [`What happens just after your first 6?`, `How long does reaching a 6 take on average?`, `After that 6, one more roll either finishes or sends you back to the start. Can you solve E = 6 + 1 + (5/6)E?`],
      [`Does a failed attempt send you all the way back this time?`, `After a 6, what does another 6 do, compared with (a)?`, `With E₀ from scratch and E₁ after a 6, can you solve E₀ = 6 + E₁ and E₁ = 1 + (1/6)E₁ + (4/6)E₀?`],
    ],
    'cl-monty-hall': [
      [`What's the chance your first pick is right? Does the host's action change that?`, `Can the host always open a goat door? Then does his reveal tell you anything new about your own door?`, `If your door keeps its 1/3, where does the rest of the probability go?`, `When exactly does switching win?`],
      [`Does the same idea work with 100 doors?`, `How often is your first pick right?`, `The host leaves exactly one other door closed. When does switching to it win?`],
    ],
    'cl-birthday': [
      [`Is the complement easier: everyone has a different birthday?`, `For n people, what is P(all different) = (365/365)(364/365)(363/365)…?`, `Roughly: with C(n, 2) pairs, each matching with probability 1/365, is P(no match) ≈ e<sup>−n(n − 1)/730</sup>?`, `For which n does that drop below ½, i.e. n(n − 1)/730 ≈ ln 2?`],
      [`Can you compute 1 − Π (365 − k)/365 for k = 0 to 22?`, `Or use the approximation 1 − e<sup>−253/365</sup>, since C(23, 2) = 253?`, `Where does the approximation come from? (ln(1 − x) ≈ −x for small x.)`],
    ],
    'cl-secretary': [
      [`With 3 candidates, what about this strategy: reject the first, then hire the first one better than everyone so far?`, `What are the 6 orders of ranks (worst = 1, best = 3)?`, `For each order, who gets hired under that strategy? In how many orders is it the best?`],
      [`If you reject the first r candidates, then take the next one who beats all of them, how likely are you to win?`, `For large n, is P(win) ≈ (r/n)·ln(n/r)?`, `With x = r/n, what maximises x·ln(1/x)?`],
    ],
    'cl-buffon': [
      [`What are the two random things here?`, `With length = spacing = 1, how are the centre's distance x and the angle θ distributed?`, `When does the needle cross a line, in terms of x and θ?`, `If you average that probability over θ, what is (2/π)·∫ sin θ dθ over [0, π/2]?`],
    ],
    'cl-derangements': [
      [`Could inclusion–exclusion on "person i gets their own hat" help?`, `Can you write P(at least one match) = Σ P(one fixed) − Σ P(two fixed) + …?`, `What is 1 − 1/1! + 1/2! − 1/3! + 1/4!?`],
      [`Can you use linearity? With what probability does each person get their own hat?`, `Is each person's hat equally likely to be any of the 4 hats?`, `What do the four probabilities add to?`],
    ],
    'cl-ballot': [
      [`For A to be ahead throughout, which vote must come first?`, `How could you count the "bad" orders, where B catches up at some point?`, `If you flip every vote before the first tie, what do the bad orders that start with A turn into?`, `What is P(A first) − P(B first) = a/(a + b) − b/(a + b)?`],
    ],
    'cl-100-prisoners': [
      [`Random searching gives (½)<sup>100</sup>. How could the prisoners make their successes depend on each other?`, `What if each prisoner opens the box with their own number, then the box numbered by what they find, and so on?`, `That follows the cycle of the shuffle containing their number. When do they all succeed?`, `P(some cycle has length k > 50) = 1/k, and two such cycles can't both exist. What is 1 minus the sum of 1/k for k = 51…100?`],
    ],
    'cl-first-ace': [
      [`Can you use symmetry: where do the 4 aces fall among the other 48 cards?`, `How many gaps do the aces split the 48 non-aces into?`, `By symmetry, how many cards does each gap hold on average?`, `How many cards do you turn over: the first gap, plus what?`],
    ],
    'cl-semicircle': [
      [`When does the triangle miss the centre?`, `Is it exactly when all three points lie in some semicircle?`, `For each point, what's the chance that the other two lie in the semicircle clockwise from it?`, `Can those three events happen together? So what is P(semicircle), and its complement?`],
    ],
    'cl-polya': [
      [`What's the probability of one specific sequence, say 5 reds then 5 blues?`, `Reds come out with probabilities 1/2, 2/3, 3/4, …, and the blues similarly. What is the product?`, `Does any order with k reds out of n give the same product, k!(n − k)!/(n + 1)!?`, `If you multiply by the number of such orders, C(n, k), what do you notice?`],
    ],
    'cl-newton-pepys': [
      [`Is the complement easier: no sixes at all?`, `What's the chance of no six on one die, and are the six dice independent?`, `What is (5/6)⁶? (Square 5/6 three times, or note (5/6)³ ≈ 0.579.)`],
      [`Is the complement easier: zero sixes or exactly one six?`, `What are P(0) = (5/6)<sup>12</sup> and P(1) = 12 × (1/6) × (5/6)<sup>11</sup>?`, `What is 1 minus both, and how does it compare with (a)?`],
    ],
    'cl-base-rate': [
      [`What if you imagine 10,000 people and count?`, `How many have the condition, and how many of those test positive?`, `How many don't have it, and how many of those test positive anyway?`, `What fraction of all the positives are true positives?`],
    ],
    'cl-trailing-zeros': [
      [`Where does each trailing zero come from?`, `Are there more 2s or 5s? Which should you count?`, `How many multiples of 5 are there up to 100, and how many multiples of 25 give an extra one?`],
    ],
    'cl-uniform-sum': [
      [`Can you use E[N] = Σ P(N > n) for n = 0, 1, 2, …?`, `What does N > n mean about the first n numbers?`, `What is the volume of that simplex, 1/n!?`, `What is the sum of 1/n! from n = 0? Which constant is that?`],
    ],
    'cl-egg-drop': [
      [`With one egg, you can only climb one floor at a time. So what does the first egg buy you?`, `If you drop the first egg at floor d and it breaks, how many drops does checking floors 1 to d − 1 take in total?`, `If it survives, you have one drop fewer. How far up should you go next?`, `With d drops, you cover d + (d − 1) + … + 1 = d(d + 1)/2 floors. What's the smallest d with that ≥ 100?`],
    ],
    'cl-two-envelopes': [
      [`The argument treats "the other envelope is double" and "half" as equally likely, whatever you see. Can that be true for every amount?`, `Try writing down a prior over amounts that would make it true. What goes wrong?`, `Before opening, call the amounts A and 2A, rather than X and 2X-or-X/2.`, `Switching then gains A or loses A with equal chance.`],
    ],
    // ---------------------------------------------------------------- bank-web.js
    'jump-red-card': [[`Can you try a few strategies: stop immediately, or wait until more black cards than red have gone?`, `Whatever you do, what if you bet on the very last card of the deck instead of the next one? Is it any different?`, `At any moment, given what you've seen, how do the next card and the last card compare?`, `If every strategy has the same chance as "always bet on the last card", what's that chance?`]],
    'jump-bubble-pass': [
      [`One pass moves the largest number all the way to the end. What else does it do?`, `How far left can each element move in a single pass?`, `So when does the list end up sorted? How many orderings of 4 numbers have no number more than one place to the right of where it belongs?`, `If each of the first n − 1 positions has two options, how many orderings is that, divided by 4!?`],
      [`Does the same count as (a) work with 5 numbers?`, `How many orderings can one pass fix, 2<sup>n − 1</sup>?`, `What is that divided by 5!?`],
    ],
    'jump-corr-sum': [[`With unit variances and S = x₁ + x₂ + x₃, can you write the sum as one covariance?`, `Is Σ corr(xᵢ, x₄) = Cov(S, x₄) for a unit-variance x₄?`, `What does Cauchy–Schwarz say: Cov(S, x₄) ≤ sd(S) × sd(x₄)? When is it equal?`, `With Var(S) = 3 + 2 × (sum of the three correlations), what is the largest value consistent with that?`]],
    'jump-exp-rate': [[`What is the likelihood of the two gaps you saw?`, `The gaps are 3 and 5 minutes. For an exponential, what is each one's density?`, `If the likelihood is λ² e<sup>−λ(3 + 5)</sup>, what happens when you take logs and differentiate?`, `Is the MLE (number of events) / (total time)?`]],
    'hrt-edge-distance': [[`For a point (x, y), what is its distance to the nearest edge?`, `What is P(distance > t)? Where must the point lie?`, `Is P(D > t) = (1 − 2t)² for t between 0 and ½?`, `What is ∫ P(D > t) dt over [0, ½]?`]],
    'drw-rook': [[`Can you group squares by how they relate to the target corner: on its row or column, or neither?`, `From "neither", how many of the 14 moves land in line with the target?`, `From "in line" (say the same column), how many moves hit the target, how many stay in that column, and how many leave it?`, `Can you solve N = 1 + (1/7)A + (6/7)N and A = 1 + (6/14)A + (7/14)N?`]],
    'drw-chords': [[`Can you use linearity: count pairs of chords that cross?`, `How many pairs are there? What's the chance that two random chords cross?`, `Two chords use 4 random points. Of the 3 ways to pair 4 points into 2 chords, how many cross?`]],
    'drw-mental': [[`The numbers are close together. Could the square of their midpoint help?`, `Is 73 × 74 = 73.5² − 0.5²?`, `Or 73 × 74 = 73² + 73, with 73² = 5329?`]],
    'om-chess': [[`What do you need to track: who holds the current streak and how long it is? What does a draw do?`, `Per game, how likely is each result: I win 1/3, you win 1/6, draw 1/2?`, `With P₀ from no streak, M₁ and M₂ with my streak of 1 or 2, and Y₁ and Y₂ with yours, can you write one equation for each?`, `For example M₂ = 1/3 + (1/6)Y₁ + (1/2)P₀ and Y₂ = (1/3)M₁ + (1/2)P₀. What does the system give for P₀?`]],
    'om-sphere-tetra': [[`Do you know the 2D version: three points on a circle contain the centre with probability 1/4?`, `For each point, use the pair {point, its antipode}. How many equally likely configurations does choosing one from each pair give?`, `Among those 16 tetrahedra, how do the ones containing the centre pair up (T and −T)?`, `For points in general position there is exactly one such pair. What fraction of the 16 is that?`]],
    'om-intern-quickfire': [
      [`Do you know the variance of a uniform on [a, b], (b − a)²/12?`, `What is b − a here?`],
      [`A reroll costs $1. What is it worth?`, `Which rolls are worth keeping, compared with 2.5?`, `What is (sum of the kept faces)/6 + P(reroll) × 2.5?`],
      [`Could stars and bars help: 10 stars in a row, cut into 3 non-empty groups?`, `How many gaps are there between the stars, and how many do you choose?`, `What is C(9, 2)?`],
    ],
    'om-cards': [
      [`How would you count the hands: the rank of the four, then the fifth card?`, `How many ranks for the four, and how many choices for the fifth card?`, `What is that divided by C(52, 5) = 2,598,960?`],
      [`Is 56 × 70 − 56 × 3 easier?`, `What are 56 × 70 and 56 × 3?`],
      [`What's the chance that the first card is black, and then that the next is red?`, `What is the product? For the double deck, 52/104 then 52/103: which is bigger?`],
    ],
    'bel-dice': [[`Can you list all 9 pairs of faces (red, green) and count red's wins?`, `Which of green's faces does each red face beat?`, `What do red's wins add up to, out of 9? And do the other pairs form a cycle?`]],
    'bel-drunk-passenger': [[`Which two seats matter?`, `When someone displaced picks at random, what happens the moment someone picks either of those two seats?`, `By symmetry, which of the two is taken first?`]],
    'bel-mental': [
      [`Do you know 1/32 as a decimal?`, `What is 3 times that?`],
      [`How far is each from 40?`, `Can you use (40 − 2)(40 + 2) = 40² − 2²?`],
      [`Can you split one factor: 62 × 74 = 62 × 70 + 62 × 4?`, `What are 62 × 70 and 62 × 4?`],
    ],
    'virtu-quick': [
      [`What progress can you have: no heads (E₀) or one head (E₁)?`, `Can you write E₁ = 1 + ½·0 + ½E₀ and E₀ = 1 + ½E₁ + ½E₀?`, `What do they give? (Shortcut: 2 + 2².)`],
      [`How does volume depend on the edge length?`, `What is (2a)³ as a multiple of a³?`],
    ],
    'virtu-uncorrelated': [[`Correlation only measures linear relationships.`, `Look for Y = f(X) where the relationship isn't linear.`, `Try a symmetric X and an even function f, like squaring.`]],
    'dv-running-sum': [
      [`Let p(n) = P(the running total ever equals n). What if you condition on the last roll before reaching n?`, `Can you write p(n) = (1/6)(p(n − 1) + … + p(n − 6)), with p(0) = 1 and p(negative) = 0?`, `With p(1) = 1/6 and p(2) = 7/36, what is p(3)?`],
      [`Can you continue the recursion from p(3) = 49/216?`, `What is p(4) = (p(0) + p(1) + p(2) + p(3))/6?`, `Do you see the pattern (7/6)<sup>n − 1</sup>/6 for small n?`],
      [`For n ≤ 6, which earlier totals feed p(n)? What does that do to p?`, `For n = 7, what happens to the start, p(0) = 1, in the sum?`, `How does p(6) compare with p(7) and later values?`],
    ],
    'dv-vol-delta': [[`What is the delta of a call in Black–Scholes?`, `At the money, d₁ = (r/σ + σ/2)√T. What happens as σ grows?`, `If d₁ → ∞, what is N(∞)?`, `Intuitively: with huge volatility, what does the call behave like?`]],
    'dv-quick-division': [[`How many whole 13s go into 47, and what's left over?`, `What is 8/13 roughly? (What is 13 × 0.6?)`]],
    'mav-mississippi': [[`How many arrangements do 11 letters have, and how do you divide out the repeats?`, `How many times does each letter appear?`, `What is 11! / (4! × 4! × 2!)?`]],
    'mav-40-factorial': [[`Could you compare log₁₀ of each side?`, `Stirling gives log₁₀ 40! ≈ 47.9, so 40! is far bigger. Where does n! cross 10<sup>40</sup>?`, `Starting from 30! ≈ 2.65 × 10³², what does each further step multiply by?`, `If you multiply up from 30!, through 31!, 32!, …, where do you pass 10<sup>40</sup>?`]],
    'sq-sd-unbiased': [[`Unbiasedness is about expectations. Is E[√V] equal to √E[V]?`, `The square root is concave.`, `Jensen's inequality for a concave function: E[f(V)] ≤ f(E[V]).`]],
    'akuna-risk-ten': [[`What is P(total = 10)?`, `How many of the 36 rolls make 10?`, `A fair bet risks stake s against $100 with s × P(lose) = 100 × P(win). What s is that?`]],
    'imc-alex-blake': [[`If A and B are the flips each needs, what distribution do they have?`, `What is P(A = k and B > k)?`, `Can you write P(A < B) = Σ (¼)<sup>k</sup>, then E[A | A < B] = Σ k(¼)<sup>k</sup> / P(A < B)?`, `Do you know Σ k xᵏ = x/(1 − x)²? What does it give with x = ¼?`]],
    'imc-spaghetti': [[`What if you tie one strand at a time: pick any free end and tie it to a random other free end?`, `With n strands left (2n ends), when do you close a loop?`, `How likely is that, 1/(2n − 1)? What does linearity over n = 100, 99, …, 1 give?`, `Can you approximate the sum of 1/(odd numbers) as H₂ₙ − ½Hₙ, with H<sub>n</sub> ≈ ln n + 0.577?`]],
    'tower-corr-range': [
      [`What property must the 3 × 3 correlation matrix have?`, `With a = corr(X, Y) and b = corr(Y, Z), the possible c = corr(X, Z) lie in ab ± √((1 − a²)(1 − b²)). What are the ends here?`, `With ab = 0.1, 1 − a² = 0.96 and 1 − b² = 0.75, what is the upper end?`],
      [`Which end of the same interval as (a) do you want?`, `What is ab − √((1 − a²)(1 − b²))?`, `Can it be negative, even though both given correlations are positive?`],
    ],
    'tower-stairs': [[`What was the last step: a 1 or a 2?`, `Can you write ways(n) = ways(n − 1) + ways(n − 2), with ways(1) = 1 and ways(2) = 2?`, `Which sequence is that? What is its value at n = 10?`]],
    'deshaw-biased-coin': [
      [`Why are HT and TH fair: what are their probabilities?`, `What's the chance that a pair decides?`, `How many pairs do you need on average, and how many flips is that?`],
      [`How much randomness can each biased flip carry, at most?`, `Do you know the entropy H(p) = −p log₂ p − (1 − p) log₂(1 − p)?`, `A fair flip is exactly 1 bit. What is H(1/3)?`],
    ],
    'fr-max-normals': [[`Can you write max(X, Y) = (X + Y)/2 + |X − Y|/2?`, `What is E[(X + Y)/2]? What distribution does X − Y have?`, `For Z normal with standard deviation σ, E|Z| = σ√(2/π). What is it here?`]],
    'fr-arc-length': [[`What is the arc-length integral, with dy/dx = 2x?`, `For large x, √(1 + 4x²) is just over 2x. What does ∫₀⁹ 2x dx give?`, `How do you correct for the difference, √(1 + 4x²) ≈ 2x + 1/(4x) for large x? And what about 0 ≤ x ≤ 1?`, `On 0–1, does Simpson's rule with x = 0, ½, 1 do it quickly?`]],
    'fr-quick-estimates': [
      [`Can you split 3<sup>3.4</sup> into 3³ × 3<sup>0.4</sup>?`, `What is 3<sup>0.4</sup> = e<sup>0.4 ln 3</sup>, roughly?`, `What is e<sup>0.44</sup>?`],
      [`Are points near the edge more or less common? How does area grow with radius?`, `If P(distance ≤ r) = r², what is the density?`, `What is ∫₀¹ r × 2r dr?`],
    ],
    'mako-mental': [
      [`Is 76 × 50 − 76 easier?`, `What is 76 × 50?`],
      [`Can you subtract in two steps: 5302 − 1400, then − 34?`, `What is 5302 − 1400?`],
    ],
    'mako-calendar-straddle': [[`Compare front and back months option by option: which has more gamma, more vega, more theta?`, `Near-dated options have more gamma and theta; longer-dated ones more vega.`, `You're long the front and short the back. Combine the signs.`, `For the rally: how does gamma change as the stock moves away from the strike, and which month loses it faster?`]],
    'js-meet-20': [[`Can you draw the arrival times as a point in the unit square?`, `When do they meet, in terms of the difference in times?`, `What's the area of the two corner triangles with legs 2/3, and what is 1 minus that?`]],
  };

  for (const b of QT.bank) {
    // Question-library entries carry their hints inline (bank-library.js).
    if (b.firm === 'library' && !HINTS[b.id]) HINTS[b.id] = b.parts ? b.parts.map((p) => p.h || []) : [b.open.h || []];
    const h = HINTS[b.id] || [];
    (b.parts || []).forEach((p, i) => { p.hints = h[i] || []; });
    if (b.open) b.open.hints = h[0] || [];
  }
  QT.bankHints = HINTS;
})();
