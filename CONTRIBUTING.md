# Contributing

Thanks for helping. This guide covers the workflow, the checks a change must pass, and how to add content.

## Workflow

| Branch / artifact   | Purpose                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| `dev`               | Default branch. Every task lands here through a PR.                           |
| `main`              | Releases only, through a PR titled `Release vX.Y.Z`. Deploys to GitHub Pages. |
| Tags `vX.Y.Z`       | One per release on `main`, with a GitHub release.                             |
| Issues + milestones | One issue per task, one milestone per release.                                |

1. Open (or pick) an issue and add it to the release milestone it belongs to.
2. Branch from `dev` as `<type>/<issue>-<short-name>`, for example `feat/87-adaptive-picker`.
3. Commit with [Conventional Commits](https://www.conventionalcommits.org/): `feat(core): ...`, `fix(app): ...`, `docs: ...`, `test(e2e): ...`.
4. Open a PR into `dev` that says `Closes #<issue>`. PRs are squash-merged.
5. Releases go from `dev` to `main` in a PR titled `Release vX.Y.Z`, merged with a merge commit, then tagged.

Versioning follows SemVer. Before 1.0, each feature release bumps the minor version (`v0.3.0`) and fixes bump the patch (`v0.3.1`).

`scripts/ship.sh` and `scripts/release.sh` automate steps 3 to 5 for maintainers.

## Checks

Run these before you push. CI runs the same ones on every PR.

```sh
npm run check      # lint, typecheck, format check, unit tests and build
npm run e2e        # Playwright end-to-end and accessibility tests
```

- `oxlint` runs with `--deny-warnings`, so warnings fail the build.
- `src/core/xp.ts` must keep 100% test coverage (`npm run test:coverage`).
- Run `npm run format` to fix formatting.
- New screens need an entry in `e2e/a11y.spec.ts`, and must pass axe in light mode, dark mode and on mobile.

## Code guidelines

- Game logic goes in `src/core/` as pure functions that take state and return new state. Keep React out of it so it stays easy to test.
- Read state with `useStore(selector)`. The selector must return a stable value (a field, a number or a string). Returning a new object on every call causes an infinite render loop.
- Don't call `Date.now()` during render. Use the `useNow()` hook.
- Component files export components only. Put helpers in a separate module.
- Nothing leaves the browser except optional Claude API calls, which go only to `api.anthropic.com` with the user's own key. Don't add analytics, trackers or other network calls.

## Adding content

Lessons and questions live in `src/content/` (`quant.ts`, `bank-quant.ts`, `analytical.ts`, `verbal.ts`, and `nat-physics.ts`, `nat-chemistry.ts`, `nat-maths.ts` for NAT-IE). Exams are defined in `src/core/exam.ts`: section order, question counts and mock lengths.

- Every question needs four options, exactly one correct answer, a difficulty from 1 to 3 and an explanation that shows the working. Add a hint where one helps.
- Question ids are `<module>-q<n>` and must stay stable once released, because progress and bugs refer to them.
- `npm run content:check` validates the schema, unique ids, option counts and explanations.
- Solve each new question yourself before adding it. A wrong answer key does more harm than a missing question.
