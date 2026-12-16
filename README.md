# GAT — Ship It

A gamified, pixel-art trainer for two NTS tests, **GAT General** and **NAT-IE** (pre-engineering), built like a software release. You learn each module (**Read the docs**), prove it with quizzes (**Unit tests**), then face the mock exam boss fight (**Deploy to prod**). Every answer earns XP, and every mistake becomes a bug you squash.

**Live app: https://v-asad.github.io/GAT/**

- No account, no subscription, no backend. Your progress stays in your browser's local storage.
- Works offline once loaded, and installs as an app on desktop and mobile.
- Export your progress to a JSON file at any time and import it on another device.

![Home: countdown, today's queue and the sprint button](docs/screenshots/home.png)

## Pick your exam

Choose the exam on first run, or later in Settings. Switching keeps your XP and progress.

| Exam        | For                              | Full mock              | Sections                                                                      |
| ----------- | -------------------------------- | ---------------------- | ----------------------------------------------------------------------------- |
| GAT General | MS, MPhil and PhD admission      | 100 questions, 120 min | Verbal 40, Quantitative 40, Analytical 20                                     |
| NAT-IE      | Bachelor's admission (pre-engg.) | 90 questions, 120 min  | Verbal 20, Analytical 20, Quantitative 20, Physics 10, Chemistry 10, Maths 10 |

The section counts are defaults taken from published patterns, not an official NTS feed. Check them against your own test notice and adjust them in Settings if they differ.

![NAT-IE module map](docs/screenshots/nat-learn.png)

## How it works

### 1. Read the docs (learn)

Twenty shared modules across Quantitative (10), Analytical (5) and Verbal (5). NAT-IE adds 15 more: 5 each in Physics, Chemistry and Maths. Each one is a short card-by-card lesson that ends with quick checks. Finishing a lesson unlocks that module's unit tests.

![Module map with build status per module](docs/screenshots/learn.png)

### 2. Unit tests (quiz)

- 10-question runs per module, picked adaptively from a bank of 284 questions (164 shared, 120 for the NAT-IE subjects), each re-solved blind against its answer key. A difficulty ladder per module climbs as you get answers right.
- Each module carries a CI-style build status: `untested`, `failing`, `flaky`, `passing` or `LTS`.
- Integration tests mix every module you have passing.
- Hints cost half the XP. You can skip, or report a question you think is wrong, and it leaves your pool.

![A unit-test run with combo multiplier](docs/screenshots/unit-test.png)

### 3. Deploy to prod (mock exam)

- A full mock and a half-length canary, with the exam's section mix and a timer that survives reloads.
- A question palette, flagging, and The Proctor boss, whose HP drops with each correct answer at the reveal.
- A postmortem with per-section scores and a time-per-question chart. Every miss flows back into the bug backlog.

### Bugs and spaced repetition

Every wrong answer opens a bug. Bugs come back on a Leitner schedule (10 minutes, 1 hour, next session, then 1 day), and two clean answers in a row squash one for a 25 XP bounty.

![Bug backlog](docs/screenshots/bugs.png)

### XP, levels and the rest of the loop

- XP for every answer, with combo multipliers and anti-farming rules for repeated questions.
- Levels run from v0.1 to v1.0. The final release needs a passing mock score, not just XP.
- Daily quests weighted toward weak areas, an uptime streak, and 16 pixel stickers for your laptop lid.
- Quack the duck reacts to your answers. Chiptune sound effects are off by default.
- Home builds today's queue and a study plan from your exam date, including an exam-morning routine. The sprint timer gives you focused blocks with break recaps.
- A readiness projection estimates your score with a confidence range.

![Sticker board](docs/screenshots/stickers.png)

### Optional: Claude AI features

You can add your own Claude API key in Settings to unlock two features:

- **Ask the duck:** a tutor that explains any question step by step.
- **AI Lab:** generates extra practice questions. Each one is re-solved blind by a second call, and only questions where both answers agree are kept.

The key stays in your browser's local storage under its own entry. It is never included in exports and is only ever sent to `api.anthropic.com`. Everything else in the app works without a key.

## Mobile

Phones get a bottom tab bar and quiz buttons that stay within thumb reach, in portrait from 320px wide and sideways, and every screen passes automated accessibility checks (axe) on desktop and mobile.

<img src="docs/screenshots/mobile-home.png" alt="Home on a phone" width="300">

## Development

Requires Node 22 or later.

```sh
npm install
npm run dev        # start the dev server
npm run check      # lint, typecheck, format check, unit tests and build
npm run e2e        # Playwright end-to-end and accessibility tests
npm run test:coverage
```

| Path           | What lives there                                                          |
| -------------- | ------------------------------------------------------------------------- |
| `src/content/` | Lessons and question banks, with a validator that runs in the test suite. |
| `src/core/`    | Pure game logic: XP, levels, bugs, scheduling, mocks, readiness, plans.   |
| `src/screens/` | One folder per screen (learn, test, deploy, bugs, home, stickers).        |
| `src/quiz/`    | The shared question runner.                                               |
| `src/fx/`      | XP floats, confetti, the duck buddy, sounds and the sprint timer.         |
| `src/ai/`      | The optional Claude features.                                             |
| `e2e/`         | Playwright specs, including the accessibility suite.                      |
| `scripts/`     | Helper scripts for shipping tasks, releases, icons and screenshots.       |

See [CONTRIBUTING.md](CONTRIBUTING.md) for the branch and release workflow, and [CHANGELOG.md](CHANGELOG.md) for what shipped in each release.

## Roadmap

`docs/roadmap.json` is the source of truth for releases v0.1.0 to v0.10.0 and their 61 tasks.

## License

[MIT](LICENSE)
