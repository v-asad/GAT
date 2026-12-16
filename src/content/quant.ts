import { mk } from './make'
import type { Module } from './types'

const pct = mk('percent')
const rat = mk('ratio')
const alg = mk('algebra')
const wrk = mk('work')
const spd = mk('speed')
const geo = mk('geometry')
const num = mk('numbers')
const sta = mk('stats')
const pro = mk('probability')
const dat = mk('data')

export const QUANT: Module[] = [
  {
    id: 'percent',
    section: 'quant',
    title: 'Percentages',
    blurb: 'Percent change, successive changes, profit and loss.',
    cards: [
      {
        kind: 'concept',
        title: 'Percent means "out of 100"',
        body: 'x% of N = x/100 × N.\n\nPercent change = (new − old) / old × 100. Always divide by the OLD value.\n\n- Increase by r%: multiply by (1 + r/100)\n- Decrease by r%: multiply by (1 − r/100)',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'A shirt costs Rs 800 and is discounted by 15%. New price?\n\n800 × 0.85 = 680. One multiplication, no separate "find 15% then subtract" step.',
      },
      {
        kind: 'shortcut',
        title: 'Successive changes',
        body: 'Two changes a% then b% give a net change of a + b + ab/100.\n\n- +20% then −20%: 20 − 20 − 400/100 = −4%\n- +10% then +10%: 10 + 10 + 1 = +21%\n\nUse negative numbers for decreases.',
      },
      {
        kind: 'trap',
        title: 'The base changes',
        body: 'A rises 25% above B does NOT mean B is 25% below A.\n\nIf A = 125 and B = 100, B is 25/125 = 20% below A.\n\nRule: the base of a percentage is whatever comes after "than" or "of".',
      },
    ],
    checks: [
      pct(
        'c1',
        1,
        'A price of Rs 500 rises by 20%. What is the new price?',
        ['Rs 520', 'Rs 580', 'Rs 600', 'Rs 620'],
        2,
        '500 × 1.2 = 600.',
      ),
      pct(
        'c2',
        2,
        'A value is increased by 20% and then decreased by 20%. What is the net change?',
        ['No change', '4% decrease', '4% increase', '2% decrease'],
        1,
        'Net = 20 − 20 + (20 × −20)/100 = −4%. A 4% decrease.',
      ),
      pct(
        'c3',
        2,
        "A's salary is 25% more than B's. By what percent is B's salary less than A's?",
        ['15%', '20%', '25%', '30%'],
        1,
        'Let B = 100, A = 125. B is 25 less than A, and 25/125 = 20%.',
      ),
    ],
  },
  {
    id: 'ratio',
    section: 'quant',
    title: 'Ratio and proportion',
    blurb: 'Splitting amounts, combining ratios, direct and inverse proportion.',
    cards: [
      {
        kind: 'concept',
        title: 'Ratios are parts',
        body: 'a : b means a parts to b parts, out of a + b parts in total.\n\nTo split N in the ratio a : b, each part is N / (a + b).\n\n- Direct proportion: y = kx (double x, double y)\n- Inverse proportion: xy = k (double x, halve y)',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'Split Rs 1,200 between A and B in the ratio 3 : 5.\n\nTotal parts = 8, so one part = 150. A gets 3 × 150 = 450 and B gets 5 × 150 = 750.',
      },
      {
        kind: 'shortcut',
        title: 'Chaining ratios',
        body: 'Given A : B = 2 : 3 and B : C = 4 : 5, make B the same in both.\n\nMultiply the first by 4 and the second by 3: A : B : C = 8 : 12 : 15.',
      },
      {
        kind: 'trap',
        title: 'Adding to both terms',
        body: 'Adding the same number to both terms changes a ratio. 2 : 3 becomes 4 : 5 after adding 2, not 2 : 3.\n\nWhen a question says "after x years" both ages grow by x: set up (a + x) : (b + x) and solve.',
      },
    ],
    checks: [
      rat(
        'c1',
        1,
        'Rs 900 is divided between A and B in the ratio 4 : 5. How much does B get?',
        ['Rs 400', 'Rs 450', 'Rs 500', 'Rs 540'],
        2,
        'One part = 900 / 9 = 100. B gets 5 × 100 = 500.',
      ),
      rat(
        'c2',
        2,
        'If A : B = 2 : 3 and B : C = 4 : 5, what is A : C?',
        ['8 : 15', '2 : 5', '8 : 12', '4 : 5'],
        0,
        'Make B equal: A : B : C = 8 : 12 : 15, so A : C = 8 : 15.',
      ),
    ],
  },
  {
    id: 'algebra',
    section: 'quant',
    title: 'Algebra and equations',
    blurb: 'Linear equations, simultaneous equations, quadratics and identities.',
    cards: [
      {
        kind: 'concept',
        title: 'Keep the balance',
        body: 'Whatever you do to one side, do to the other.\n\n- Simultaneous equations: add or subtract to eliminate one variable\n- Quadratic ax² + bx + c = 0: the roots add to −b/a and multiply to c/a',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'x + y = 10 and x − y = 4.\n\nAdd them: 2x = 14, so x = 7 and y = 3.',
      },
      {
        kind: 'shortcut',
        title: 'Plug in the options',
        body: 'In multiple choice, substituting the options is often faster than solving.\n\nStart with the middle value. If it is too big, the answer is smaller, and vice versa.\n\nKey identities: (a + b)² = a² + 2ab + b², a² − b² = (a + b)(a − b).',
      },
      {
        kind: 'trap',
        title: 'Dividing by a variable',
        body: 'From x² = 3x you cannot divide by x and conclude x = 3. You lose x = 0.\n\nWrite x² − 3x = 0, so x(x − 3) = 0, and x = 0 or x = 3.',
      },
    ],
    checks: [
      alg('c1', 1, 'If 3x − 7 = 11, what is x?', ['4', '5', '6', '7'], 2, '3x = 18, so x = 6.'),
      alg(
        'c2',
        2,
        'What is the sum of the roots of x² − 7x + 10 = 0?',
        ['−7', '7', '10', '3'],
        1,
        'Sum of roots = −b/a = 7. (The roots are 2 and 5.)',
      ),
      alg(
        'c3',
        2,
        'If a + b = 9 and ab = 20, what is a² + b²?',
        ['41', '61', '81', '101'],
        0,
        'a² + b² = (a + b)² − 2ab = 81 − 40 = 41.',
      ),
    ],
  },
  {
    id: 'work',
    section: 'quant',
    title: 'Work and time',
    blurb: 'Combined work rates, pipes and cisterns.',
    cards: [
      {
        kind: 'concept',
        title: 'Think in rates',
        body: 'If A finishes a job in a days, A does 1/a of it per day.\n\nWorking together, rates add: 1/a + 1/b per day. Time = 1 / (combined rate).\n\nA pipe that empties a tank has a negative rate.',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'A takes 10 days and B takes 15 days.\n\nTogether: 1/10 + 1/15 = 3/30 + 2/30 = 5/30 = 1/6. They finish in 6 days.',
      },
      {
        kind: 'shortcut',
        title: 'Two workers: product over sum',
        body: 'Together time = ab / (a + b).\n\n10 and 15 days: 150 / 25 = 6 days.\n\nOr use the LCM as the total work: with 30 units, A does 3 a day and B does 2, so 30 / 5 = 6.',
      },
      {
        kind: 'trap',
        title: 'Do not add the days',
        body: 'Together is always faster than the faster person alone. If your answer is more than the smaller time, you added days instead of rates.',
      },
    ],
    checks: [
      wrk(
        'c1',
        1,
        'A can finish a job in 12 days and B in 6 days. Working together, how long will they take?',
        ['3 days', '4 days', '6 days', '9 days'],
        1,
        '12 × 6 / (12 + 6) = 72 / 18 = 4 days.',
      ),
      wrk(
        'c2',
        2,
        'Pipe A fills a tank in 4 hours and pipe B empties it in 6 hours. With both open, how long does it take to fill the empty tank?',
        ['10 hours', '12 hours', '2.4 hours', '8 hours'],
        1,
        'Net rate = 1/4 − 1/6 = 3/12 − 2/12 = 1/12. It fills in 12 hours.',
      ),
    ],
  },
  {
    id: 'speed',
    section: 'quant',
    title: 'Speed, distance and time',
    blurb: 'Average speed, relative speed, trains and boats.',
    cards: [
      {
        kind: 'concept',
        title: 'D = S × T',
        body: 'Distance = speed × time.\n\n- km/h to m/s: multiply by 5/18\n- m/s to km/h: multiply by 18/5\n- Same direction: relative speed = difference\n- Opposite directions: relative speed = sum',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'A 150 m train at 54 km/h passes a pole. How long does it take?\n\n54 km/h = 54 × 5/18 = 15 m/s. Time = 150 / 15 = 10 s.\n\nTo pass a platform, add the platform length to the distance.',
      },
      {
        kind: 'shortcut',
        title: 'Average speed for equal distances',
        body: 'Going at x and returning at y over the same distance: average speed = 2xy / (x + y).\n\n60 and 40 km/h: 4800 / 100 = 48 km/h, not 50.',
      },
      {
        kind: 'trap',
        title: 'Average of speeds',
        body: 'Average speed is total distance / total time, never (x + y) / 2 unless the TIMES are equal.\n\nAlso watch units: minutes must become hours when the speed is in km/h.',
      },
    ],
    checks: [
      spd(
        'c1',
        1,
        'A car covers 180 km in 3 hours. What is its speed in m/s?',
        ['15 m/s', '16.67 m/s', '18 m/s', '20 m/s'],
        1,
        '180 / 3 = 60 km/h, and 60 × 5/18 = 16.67 m/s.',
      ),
      spd(
        'c2',
        2,
        'A person drives to a town at 30 km/h and returns along the same road at 60 km/h. What is the average speed for the whole trip?',
        ['40 km/h', '42 km/h', '45 km/h', '48 km/h'],
        0,
        '2 × 30 × 60 / (30 + 60) = 3600 / 90 = 40 km/h.',
      ),
      spd(
        'c3',
        2,
        'Two trains 200 km apart move towards each other at 40 km/h and 60 km/h. When do they meet?',
        ['1.5 hours', '2 hours', '2.5 hours', '5 hours'],
        1,
        'Closing speed = 40 + 60 = 100 km/h. Time = 200 / 100 = 2 hours.',
      ),
    ],
  },
  {
    id: 'geometry',
    section: 'quant',
    title: 'Geometry and mensuration',
    blurb: 'Angles, triangles, circles, areas and volumes.',
    cards: [
      {
        kind: 'concept',
        title: 'The formulas to know cold',
        body: '- Triangle angles sum to 180°; polygon interior angles sum to (n − 2) × 180°\n- Pythagoras: a² + b² = c²\n- Circle: area πr², circumference 2πr\n- Triangle area ½ × base × height\n- Cuboid volume l × w × h; cylinder πr²h',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'A rectangle is 8 by 6. How long is its diagonal?\n\nThe diagonal makes a right triangle: √(64 + 36) = √100 = 10.',
      },
      {
        kind: 'shortcut',
        title: 'Pythagorean triples',
        body: 'Spot these and skip the square roots:\n\n- 3, 4, 5 (and 6, 8, 10 or 9, 12, 15)\n- 5, 12, 13\n- 8, 15, 17\n- 7, 24, 25',
      },
      {
        kind: 'trap',
        title: 'Scaling areas and volumes',
        body: 'Scale lengths by k and areas scale by k², volumes by k³.\n\nDouble the radius of a circle and its area becomes 4 times larger, not 2 times.',
      },
    ],
    checks: [
      geo(
        'c1',
        1,
        'Two angles of a triangle are 50° and 60°. What is the third angle?',
        ['60°', '70°', '80°', '90°'],
        1,
        '180 − 50 − 60 = 70°.',
      ),
      geo(
        'c2',
        2,
        'If the radius of a circle is tripled, its area becomes how many times the original area?',
        ['3', '6', '9', '27'],
        2,
        'Area scales with r², so 3² = 9 times.',
      ),
    ],
  },
  {
    id: 'numbers',
    section: 'quant',
    title: 'Number properties',
    blurb: 'Divisibility, primes, HCF and LCM, remainders, odd and even.',
    cards: [
      {
        kind: 'concept',
        title: 'Building blocks',
        body: '- Primes: exactly two factors. 1 is not prime; 2 is the only even prime\n- HCF × LCM = product of the two numbers\n- Even ± even = even, odd ± odd = even, odd × anything even = even',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'HCF of 12 and 18 is 6. Their LCM = 12 × 18 / 6 = 36.',
      },
      {
        kind: 'shortcut',
        title: 'Divisibility tests',
        body: '- 3 or 9: digit sum divisible by 3 or 9\n- 4: last two digits divisible by 4\n- 8: last three digits divisible by 8\n- 11: alternating digit sum divisible by 11\n- 6: divisible by both 2 and 3',
      },
      {
        kind: 'trap',
        title: 'Zero and negatives',
        body: '0 is even. 0 is a multiple of every number. Integers include negatives.\n\nWhen a question says "integer", test negative values and zero before you commit.',
      },
    ],
    checks: [
      num(
        'c1',
        1,
        'Which of these is a prime number?',
        ['21', '27', '29', '33'],
        2,
        '29 has no factors other than 1 and itself. 21 = 3 × 7, 27 = 3 × 9, 33 = 3 × 11.',
      ),
      num(
        'c2',
        2,
        'The HCF of two numbers is 4 and their LCM is 48. One number is 12. What is the other?',
        ['8', '16', '24', '36'],
        1,
        'HCF × LCM = product. 4 × 48 = 192, and 192 / 12 = 16.',
      ),
    ],
  },
  {
    id: 'stats',
    section: 'quant',
    title: 'Averages and statistics',
    blurb: 'Mean, median, mode, and how averages change.',
    cards: [
      {
        kind: 'concept',
        title: 'Centre of the data',
        body: '- Mean = sum / count\n- Median = middle value once sorted (average the two middle values for an even count)\n- Mode = most frequent value\n- Range = max − min',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'The average of 5 numbers is 20. A sixth number makes the average 22. What is it?\n\nOld sum = 100, new sum = 132. The sixth number is 32.',
      },
      {
        kind: 'shortcut',
        title: 'Work with sums',
        body: 'Convert every average into a total (average × count), do the arithmetic on totals, and convert back at the end.\n\nAdding a constant k to every value adds k to the mean; multiplying every value by k multiplies the mean by k.',
      },
      {
        kind: 'trap',
        title: 'Unsorted medians',
        body: 'The median is the middle of the SORTED list. For 7, 2, 9, 4, 5 the median is 5, not 9.',
      },
    ],
    checks: [
      sta(
        'c1',
        1,
        'What is the median of 3, 9, 1, 7, 5?',
        ['1', '5', '7', '9'],
        1,
        'Sorted: 1, 3, 5, 7, 9. The middle value is 5.',
      ),
      sta(
        'c2',
        2,
        'The average of 4 numbers is 15. If one number, 21, is removed, what is the average of the rest?',
        ['12', '13', '14', '15'],
        1,
        'Sum = 60. Remove 21: 39 / 3 = 13.',
      ),
    ],
  },
  {
    id: 'probability',
    section: 'quant',
    title: 'Probability and counting',
    blurb: 'Basic probability, permutations and combinations.',
    cards: [
      {
        kind: 'concept',
        title: 'Favourable over total',
        body: 'P(event) = favourable outcomes / total outcomes, between 0 and 1.\n\n- P(not A) = 1 − P(A)\n- Independent events: P(A and B) = P(A) × P(B)\n- Arrangements of n items: n!\n- Choose r from n (order does not matter): nCr = n! / (r! (n − r)!)',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'Two coins are tossed. P(at least one head)?\n\nUse the complement: P(no heads) = 1/4, so the answer is 1 − 1/4 = 3/4.',
      },
      {
        kind: 'shortcut',
        title: '"At least one" means complement',
        body: 'Whenever you see "at least one", compute 1 − P(none). It is almost always shorter.\n\nTwo dice have 36 outcomes. A sum of 7 has the most ways: 6.',
      },
      {
        kind: 'trap',
        title: 'With or without replacement',
        body: 'Drawing without replacement changes the second probability.\n\n2 red and 3 blue balls, draw 2 without replacement: P(both red) = 2/5 × 1/4 = 1/10, not 2/5 × 2/5.',
      },
    ],
    checks: [
      pro(
        'c1',
        1,
        'A fair die is rolled. What is the probability of getting a number greater than 4?',
        ['1/6', '1/3', '1/2', '2/3'],
        1,
        'Favourable: 5 and 6, so 2/6 = 1/3.',
      ),
      pro(
        'c2',
        2,
        'In how many ways can a committee of 2 be chosen from 5 people?',
        ['10', '20', '25', '60'],
        0,
        '5C2 = 5 × 4 / 2 = 10.',
      ),
    ],
  },
  {
    id: 'data',
    section: 'quant',
    title: 'Data interpretation',
    blurb: 'Reading tables and charts quickly and accurately.',
    cards: [
      {
        kind: 'concept',
        title: 'Read the axes first',
        body: 'Before any number, check the units, the scale and whether values are totals or percentages.\n\nMost DI questions ask for one of three things: a percent change, a share of a total, or a comparison.',
      },
      {
        kind: 'example',
        title: 'Worked example',
        body: 'Sales were 40 in 2023 and 50 in 2024 (thousands). Percent growth?\n\n(50 − 40) / 40 = 25%.',
      },
      {
        kind: 'shortcut',
        title: 'Estimate, then compare options',
        body: 'Round to friendly numbers and eliminate options that are clearly off. 0.333 ≈ 1/3, 0.125 = 1/8, 0.167 ≈ 1/6.\n\nOnly calculate exactly when two options are close.',
      },
      {
        kind: 'trap',
        title: 'Percentage points vs percent',
        body: 'A rate going from 10% to 15% rose by 5 percentage points, which is a 50% increase.\n\nRead the question for which one it wants.',
      },
    ],
    checks: [
      dat(
        'c1',
        1,
        'A company made 120 units in January and 150 in February. What is the percent increase?',
        ['20%', '25%', '30%', '35%'],
        1,
        '(150 − 120) / 120 = 30 / 120 = 25%.',
        'Monthly production: January 120, February 150, March 135.',
      ),
      dat(
        'c2',
        2,
        'Unemployment fell from 8% to 6%. By what percent did the unemployment rate fall?',
        ['2%', '20%', '25%', '33%'],
        2,
        'It fell by 2 percentage points. As a percent of the old rate: 2 / 8 = 25%.',
      ),
    ],
  },
]
