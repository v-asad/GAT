# Changelog

All notable changes to this project are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [0.10.1] — Mobile polish

### Changed

- Phone layout reworked on every screen: a compact top bar, 44px tap targets, and quiz, lesson and exam buttons that stay in reach above the tab bar (#136).
- Phones held sideways get the tab bar and two-column answers (#136).

### Fixed

- Pop-up messages and the duck no longer cover the Next button or the tab bar (#136).
- New questions, the mock exam and its results open at the top of the page (#136).
- Progress labels such as "1 / 10" are no longer cut off (#136).
- Home says "Exam tomorrow", not "Exam day", in the last hour before midnight (#136).

## [0.10.0] — NAT mode

One app for two exams: GAT General and NAT-IE (pre-engineering).

### Added

- Exam profiles. Plans, readiness, quests, the deploy gate and mocks follow the chosen exam, and existing data loads as GAT (#128).
- Exam picker in onboarding and Settings, with section weights saved per exam (#129).
- NAT-IE mocks: 90 questions in 120 minutes, and a 45-question canary (#128).
- Physics (#130), Chemistry (#131) and Maths (#132): 5 lessons and 40 questions each.
- The NAT study plan rotates through sections, so every subject gets early study time (#133).

### Changed

- Every question was re-solved blind against its answer key. No answers changed; a few questions are worded more tightly (#130).

## [0.9.0] — AI & ship

The complete product: optional Claude features, offline support, end-to-end tests and an accessibility pass.

### Added

- Bring your own Claude API key. It is stored only in the browser, never exported, and sent only to `api.anthropic.com` (#112).
- AI Lab question generator. Each draft is re-solved blind, and only questions where both answers agree are kept (#113).
- Ask the duck: a step-by-step tutor inside any question (#114).
- Report a question. Reported questions leave your pool and are listed in Settings (#115).
- Offline PWA that installs on desktop and mobile, with an update notice (#116).
- Playwright end-to-end tests for learn, test, mock and settings flows on desktop and mobile (#117).
- README with screenshots, a contributing guide and this changelog (#120).

### Fixed

- CI format check on the web manifest. `npm run check` now runs the format check too (#118).
- Accessibility and mobile: a skip link, a focusable main region, better contrast on progress-bar labels in dark mode, and automated axe checks on every screen (#119).
- Status chips no longer overflow module cards with long titles (#120).

## [0.8.0] — Home & planning

### Added

- Settings with theme, sound, exam date, export, import and reset (#105).
- Readiness projection with a confidence range (#106).
- Onboarding with a diagnostic that sets each module's starting difficulty (#107).
- Study plan built from your exam date, with an exam-morning routine (#108).
- Sprint timer with break recaps (#109).
- Home with today's queue and the exam countdown (#110).

## [0.7.0] — Engagement loop

### Added

- Verbal section: 5 lessons and 40 questions (#98).
- Duck reactions to answers, streaks and milestones (#99).
- Uptime streak (#100).
- Daily quests weighted toward weak areas (#101).
- 16 pixel stickers on a laptop-lid board (#102).
- Chiptune sound effects, off by default (#103).

## [0.6.0] — Deploy to prod

### Added

- Mock exam engine with full (100 questions, 120 min) and canary (50 questions, 60 min) mocks, and a timer that survives reloads (#92).
- Exam UI with a question palette and flagging (#93).
- Boss fight with The Proctor (#94).
- Mock postmortem with section scores and a time-per-question chart (#95).
- Mock misses flow back as bugs, and a deploy gate that opens at 12 passing modules or on the eve of the exam (#96).

## [0.5.0] — Bugs & adaptive

### Added

- Bug backlog: every miss becomes a bug (#85).
- Leitner spaced-repetition scheduler (#86).
- Adaptive question picker and a difficulty ladder per module (#87).
- Analytical section: 5 lessons and 42 questions (#88).
- Integration tests that mix every passing module (#89).
- Bug backlog screen and squash runs (#90).

## [0.4.0] — XP & levels

### Added

- XP engine with 100% test coverage (#79).
- Combo meter and multipliers (#80).
- Levels v0.1 to v1.0, with a mock-score gate on the final release (#81).
- XP floats, a level-up modal and pixel confetti (#82).
- Anti-farming rules for repeated questions (#83).

## [0.3.0] — Unit tests

### Added

- Question engine (#73).
- Quant question bank with 82 questions (#74).
- Unit-test run screen (#75).
- Module build status: untested, failing, flaky, passing and LTS (#76).
- Run summary in the style of a test runner (#77).

## [0.2.0] — Read the docs

### Added

- Content schema and validation (#66).
- Quant lessons for 10 modules (#67).
- Module map screen (#68).
- Lesson player (#69).
- Quick checks at the end of each lesson (#70).
- Lesson progress and unit-test unlock (#71).

## [0.1.0] — Foundation

### Added

- Vite, React 19 and strict TypeScript, with oxlint, Prettier and Vitest (#57).
- CI on every PR (#58), and GitHub Pages deploys from `main` (#59).
- Ship It design tokens: pixel and body fonts, ink outlines, hard shadows, light and dark themes (#60).
- Pixel sprite engine and Quack the duck in 6 moods (#61).
- Core UI kit: Button, Card, Chip, ProgressBar, Toast and Modal (#62).
- App shell with a hash router, top bar and mobile tab bar (#63).
- Versioned local storage with migrations, corrupt-data recovery and JSON export and import (#64).

[0.10.1]: https://github.com/v-asad/GAT/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/v-asad/GAT/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/v-asad/GAT/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/v-asad/GAT/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/v-asad/GAT/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/v-asad/GAT/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/v-asad/GAT/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/v-asad/GAT/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/v-asad/GAT/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/v-asad/GAT/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/v-asad/GAT/releases/tag/v0.1.0
