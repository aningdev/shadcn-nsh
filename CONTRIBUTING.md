# Contributing

Start by reading [`AGENTS.md`](AGENTS.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/component-authoring.md`](docs/component-authoring.md), and [`docs/theme.md`](docs/theme.md).

## Setup

Requires [Bun](https://bun.sh) and the [NSH CLI](https://nsh.dev/) matching `engines.nsh` in the root [`package.json`](package.json). The CLI type-checks, runs demos, and executes tests; never compile NSH from source.

```sh
bun install
bun run prepare:types
```

## Commands

| Command                                                 | Purpose                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `bun run dev:docs`                                      | Run the docs website locally                                                                                                                                                                                                                                                                           |
| `bun run dev:gallery`                                   | Run the native Gallery smoke app                                                                                                                                                                                                                                                                       |
| `bun run dev:showcase`                                  | Run the Showcase app                                                                                                                                                                                                                                                                                   |
| `bun run dev:template`                                  | Install the components into the app template (`templates/app`) and run it                                                                                                                                                                                                                              |
| `nsh run apps/website/demos/<id>.tsx`                   | Run a single component demo                                                                                                                                                                                                                                                                            |
| `bun run new:component <id> --base <Symbol> [--family]` | Scaffold a component wrapping `nsh/base`                                                                                                                                                                                                                                                               |
| `bun run new:component <id> --view [--family]`          | Scaffold a layout/style component on `View`/`Text`                                                                                                                                                                                                                                                     |
| `bun run docs:api`                                      | Regenerate component API prop tables from `packages/ui` types                                                                                                                                                                                                                                          |
| `bun run check:api`                                     | Fail when a component API prop table is stale                                                                                                                                                                                                                                                          |
| `bun run check:markdown`                                | Fail when a doc command, version, README, relative link or credit line disagrees with the code                                                                                                                                                                                                         |
| `bun run docs:demos`                                    | Package every demo into `apps/website/public/demos`                                                                                                                                                                                                                                                    |
| `bun run check:palette`                                 | Check that a packaged demo's first frame is drawn in the chosen theme                                                                                                                                                                                                                                  |
| `bun run check:first-frame`                             | Check that every packaged demo paints within its first-frame budget (CI job `frames`)                                                                                                                                                                                                                  |
| `bun run check`                                         | Read-only gate: type-check demos/gallery/showcase/app template, build and type-check the CLI, format + lint check, unit tests, catalog, theme, UI rules, registry, demos, docs, markdown. CI's `check` job runs these same steps, plus the scope jobs below (`gallery`, `install`, `narrow`, `frames`) |
| `bun run check:fix`                                     | Rewrite files in place (`vp check --fix`) to format and auto-fix; run it before `bun run check` when the gate fails on formatting                                                                                                                                                                      |
| `bun run check:demos`                                   | Verify demos cover every declared axis value                                                                                                                                                                                                                                                           |
| `bun run check:narrow`                                  | Verify 320pt narrow viewport layout (CI job `narrow`)                                                                                                                                                                                                                                                  |
| `bun run registry:build`                                | Rebuild `public/r/*.json` from `registry.json`                                                                                                                                                                                                                                                         |
| `bun run test:unit`                                     | Run unit tests across CLI, theme, and scripts                                                                                                                                                                                                                                                          |
| `bun run test:gallery`                                  | Run native Gallery behavioral tests                                                                                                                                                                                                                                                                    |
| `bun run test:install`                                  | Run end-to-end `init` / `add` and `nshm` install verification                                                                                                                                                                                                                                          |
| `bun run test:template`                                 | Install the components into the app template and run its tests                                                                                                                                                                                                                                         |

## Pull Requests

`main` is protected. Every change lands via a squash-merged PR targeting `main`:

- Branch names: `<type>/<short-description>` (for example `fix/field-label-wrap`, `feat/combobox-chips`).
- PR titles must follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat`, `fix`, `docs`, `refactor`, `perf`, `chore`, `test`, `ci`); `pr-title.yml` checks them. Mark a breaking change with `!` after the type (`feat(ui)!: …`) and put the migration in the PR body.
- Keep one concern per PR (one component family, or one bug/fix with `Closes #N`).
- There is no hand-written changelog: the PR title is the release-notes line, so write it for the people who use the library. At release, [`cliff.toml`](cliff.toml) groups the titles merged since the previous tag (breaking first, then `feat` → Added, `fix` → Fixed, `refactor`/`perf` → Changed, `docs` → Docs; `chore`, `test`, `ci` and agent docs are left out). `bun run release:notes` prints what the next tag would publish.

Open an issue first only for work that needs discussion, is waiting on upstream, or spans several PRs (link it with `Closes #N` from the PR); otherwise open the PR directly with the problem and acceptance criteria in its body.

Before opening a PR, run `bun run check` and supplement based on scope:

- Demo layout changed → `bun run check:narrow`
- Theme switch or first paint changed → `bun run docs:demos`, then `bun run check:palette` and `bun run check:first-frame`
- Theme data changed → `bun run theme:build`, then `bun run theme:diff`
- Component behaviour changed → `bun run test:gallery`; Showcase changed → `nsh test apps/showcase`
- Registry items or CLI changed → `bun run test:install`
- `registry.json` or component files (`packages/ui` / `packages/theme`) changed → `bun run registry:build` and commit `public/r`; `bun run check` runs `registry:build --check`, which fails when the build is stale

## Adding a Component

1. Run `bun run new:component <id> --base <Symbol>` (or `--view`), adding `--family` for multi-part components.
2. Derive all colors and finishes from theme tokens (`docs/theme.md`); document intentional look decisions in the component's docs page.
3. Add `@default` / `@note` JSDoc tags to the shell's exported `<Part>Props` so the API table can show them; see [`docs/component-authoring.md`](docs/component-authoring.md#文档页).
4. Fill the gallery fixture and test the scaffold wrote (`apps/gallery/tests/<id>.fixture.tsx` and `.test.tsx`), add phone and desktop scenarios in `apps/website/demos/<id>.tsx`, and register official parity in `apps/website/src/lib/official.ts` where it applies.
5. Run `bun run docs:api`, then `bun run catalog --check` (it requires a gallery reference for every component), `bun run check:demos`, `bun run registry:build`, and `bun run check`.

## App Template

The app template lives in `templates/app/`. Commit only the template's own files; `components/ui/`, `lib/ui/`, `themes/` and the like are installed from `public/r` by `bun run template:prepare` and are ignored.

The template's file list and dependency record live in the `template-app` item in `registry.json` (`registry:template`, read by `shadcn-nsh create`): after adding or removing a template file, or changing a component it imports, update that item and run `bun run registry:build`. Run `bun run test:template` after changing the template.

## Releasing

`shadcn-nsh` on npm and the static docs root (`/`) are published from `v*` git tags matching `packages/cli/package.json`.

- **Versioning**: Before `1.0`, bump `minor` for breaking component/registry/theme changes or new components/themes; bump `patch` for fixes, look refinements, and docs.
- **Prepare release PR** (`chore/release-vX.Y.Z`, commit `chore(release): vX.Y.Z`):
  1. Run `bun run release:notes` and read what the tag will publish.
  2. Update `version` in `packages/cli/package.json` to `X.Y.Z`, then run `bun install` so `bun.lock` records it.
  3. Run `bun run catalog` so the root `nsh.json` version matches the CLI.
  4. Update the compatibility line in `README.md` and `README.zh.md` to the new minor and its NSH CLI version (only the latest release is listed).
  5. Run `bun run registry:build`, and verify `bun run check` and `bun run test:install`. CI runs the gallery and install jobs on every `chore/release-*` pull request, so the tag gate does not run them for the first time.
- **Tag & publish**: After merging to `main`, push `git tag vX.Y.Z`. `publish-cli.yml` publishes npm and creates the GitHub release with the notes `cliff.toml` builds from the PR titles since the previous tag; `deploy-docs.yml` deploys the tag's docs root at `/`. Every docs run (a tag, a push to `main`, or a dispatch) builds both sites from source — `/` from the latest `v*` tag, `/dev/` from `main` with `DOCS_BASE=/dev/` and `sitePath()` — and deploys them as one Pages artifact. No build output is kept in git.
- **Verify**: Run `bun run release:verify vX.Y.Z`. It waits (up to 20 minutes; `--wait <minutes>` changes that) until the tag's workflow runs succeeded, npm has the version, the GitHub release exists, the docs root shows `vX.Y.Z` and `/dev/` answers, and it names whatever is still missing. Prefer it to polling `gh run view` by hand.
- **One deployment per release commit.** Pages serves one deployment per commit: the `main` run of a release commit (one that changes `packages/cli/package.json`'s version) deploys nothing, and the tag run deploys both sites. Until the tag is pushed, live `/dev/` still shows the commit before the release; a run fails if the live root does not show the latest tag within five minutes of deploying.
- **`github-pages` environment**: the deployment branch policy must allow both `branch: main` and `tag: v*` (each run deploys both sites), otherwise the tag run fails with `Tag "vX.Y.Z" is not allowed to deploy to github-pages due to environment protection rules`. Check with `gh api repos/{owner}/{repo}/environments/github-pages/deployment-branch-policies`; add the tag rule with `gh api -X POST repos/{owner}/{repo}/environments/github-pages/deployment-branch-policies -f name='v*' -f type='tag'`, then `gh run rerun <run-id> --failed`.
