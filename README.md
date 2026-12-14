# GAT — Ship It

A gamified, pixel-art trainer for the NTS GAT-General (Type A) test. You learn each module (**Read the docs**), prove it with quizzes (**Unit tests**), then face the mock exam boss fight (**Deploy to prod**). Every answer earns XP, and every mistake becomes a bug you squash.

- No account, no subscription, no backend. All your data stays in your browser's local storage.
- Live app: https://v-asad.github.io/GAT/ (from v0.1.0)

## Workflow

| Branch / artifact   | Purpose                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| `dev`               | Default branch. Every task lands here through a PR.                           |
| `main`              | Releases only, through a PR titled `Release vX.Y.Z`. Deploys to GitHub Pages. |
| Tags `vX.Y.Z`       | One per release on `main`, with a GitHub release.                             |
| Issues + milestones | One issue per task, one milestone per release (see `docs/roadmap.json`).      |

Versioning follows SemVer. Before 1.0, each feature release bumps the minor version (`v0.3.0`) and fixes bump the patch (`v0.3.1`).

## Roadmap

`docs/roadmap.json` is the source of truth for releases v0.1.0 to v0.9.0 and their 55 tasks.
