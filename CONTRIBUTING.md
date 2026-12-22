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
| `bun run dev:ios [app]`                                 | Run an app (default Showcase) on a connected iPhone or iPad, signed with this Mac's Apple Development identity and a profile listing the device; `NSH_IOS_SIGN` / `NSH_IOS_PROFILE` override                                                                                                           |
| `bun run dev:template`                                  | Install the components into the app template (`templates/app`) and run it                                                                                                                                                                                                                              |
| `nsh run apps/website/demos/<id>.tsx`                   | Run a single component demo                                                                                                                                                                                                                                                                            |
| `bun run new:component <id> --base <Symbol> [--family]` | Scaffold a component wrapping `nsh/base`                                                                                                                                                                                                                                                               |
| `bun run new:component <id> --view [--family]`          | Scaffold a layout/style component on `View`/`Text`                                                                                                                                                                                                                                                     |
| `bun run docs:player`                                   | Package the shared demo player into `apps/website/public/player`                                                                                                                                                                                                                                       |
| `bun run docs:share`                                    | Share the runtime of the packaged apps and player under `apps/website/public/_nsh`                                                                                                                                                                                                                     |
| `bun run docs:api`                                      | Regenerate component API prop tables from `packages/ui` types                                                                                                                                                                                                                                          |
| `bun run docs:skill`                                    | Generate the agent skill's self-contained references (component index and pages, themes, docs) as local Markdown under `skills/shadcn-nsh/references/`                                                                                                                                                 |
| `bun run check:api`                                     | Fail when a component API prop table is stale                                                                                                                                                                                                                                                          |
| `bun run check:skill`                                   | Fail when the agent skill references are missing, stale, extra, or contain broken relative links                                                                                                                                                                                                       |
| `bun run check:markdown`                                | Fail when a doc command, version, README, relative link or credit line disagrees with the code                                                                                                                                                                                                         |
| `bun run docs:apps`                                     | Package the showcase and studio apps into `apps/website/public/showcase` and `public/studio-app`                                                                                                                                                                                                       |
| `bun run check:palette`                                 | Check that a player demo's first frame is drawn in the chosen theme                                                                                                                                                                                                                                    |
| `bun run check:ui`                                      | Lint `packages/ui` against the library rules (`scripts/lint/ui-rules.ts`)                                                                                                                                                                                                                              |
| `bun run check:theme`                                   | Check the theme invariants, contrast and generated theme docs                                                                                                                                                                                                                                          |
| `bun run check:nsh`                                     | Fail on any `nsh check` diagnostic, warning included, in the gallery, demos, showcase and studio                                                                                                                                                                                                       |
| `bun run check:first-frame`                             | Check that every player demo paints within its first-frame budget (CI job `frames`)                                                                                                                                                                                                                    |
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
- CI has no manual dispatch triggers; re-run a workflow with `gh run rerun <run-id>` (add `--failed` to retry only failed jobs).
- There is no hand-written changelog: the PR title is the release-notes line, so write it for the people who use the library. At release, [`cliff.toml`](cliff.toml) groups the titles merged since the previous tag (breaking first, then `feat` → Added, `fix` → Fixed, `refactor`/`perf` → Changed, `docs` → Docs; `chore`, `test`, `ci` and agent docs are left out). `bun run release:notes` prints what the next tag would publish.

Open an issue first only for work that needs discussion, is waiting on upstream, or spans several PRs (link it with `Closes #N` from the PR); otherwise open the PR directly with the problem and acceptance criteria in its body.

Before opening a PR, run `bun run check` and supplement based on scope:

- Demo layout changed → `bun run check:narrow`
- Theme switch or first paint changed → `bun run docs:player`, then `bun run check:palette` and `bun run check:first-frame`
- Theme data changed → `bun run theme:build`, then `bun run theme:diff`
- Component behaviour changed → `bun run test:gallery`; Showcase changed → `nsh test apps/showcase`
- Registry items or CLI changed → `bun run test:install`
- `registry.json` or component files (`packages/ui` / `packages/theme`) changed → `bun run registry:build` and commit `public/r`; `bun run check` runs `registry:build --check`, which fails when the build is stale

CI jobs in `check.yml` run by changed paths:

| Job                | Runs when                                                                                                                                                                                                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `changes`          | Every run; matches the changed files                                                                                                                                                                                                                                                   |
| `fast`             | Every change: every pull request, pushes to `main`, the nightly schedule, tag and release runs                                                                                                                                                                                         |
| `gallery`          | PR touching `packages/ui`, `packages/theme`, `apps/gallery`, `apps/showcase`, a global CI/script/dependency file, or `chore/release-*`; nightly/tag runs                                                                                                                               |
| `install`          | PR touching `packages/cli`, `packages/ui`, `packages/theme`, `registry.json`, `public/r`, `nsh.json`, a global file, or `chore/release-*`; nightly/tag runs                                                                                                                            |
| `narrow`, `frames` | PR touching `packages/ui`, `packages/theme`, `apps/website/demos`, `apps/website/scripts`, `apps/showcase`, `nsh.json`, a global file, or `chore/release-*`; nightly/tag runs. Docs-only (`docs/`, `apps/website/content/docs/`) and `apps/gallery/tests`-only changes do not run them |
| `check`            | Always; the one required status; a skipped job counts as passed                                                                                                                                                                                                                        |

Outside `check.yml`, `package-showcase.yml` packages the showcase apps: pull requests touching that workflow, `apps/showcase/release.json` or `scripts/showcase/release-config.ts`, manual dispatches, and every `v*` tag release (called by `publish-cli.yml` after the draft release exists, uploading the assets to it and then publishing it).

In this repo the showcase resolves installed paths back to the packages. `apps/showcase/nsh.json` `resolve.alias` (and the same prefixes in `apps/showcase/tests/nsh.json` and `tsconfig.json` `paths`) maps `@/components/ui` to `packages/ui`, `@/lib/ui` to `packages/ui/lib`, `@/themes` to `packages/theme/themes`, and both `@/lib/ui/theme` and `@shadcn-nsh/theme` to the same `packages/theme/index.ts`. Theme state is a module singleton, so those two specifiers are one file. Specific prefixes come before wider ones, and `@` is last (`./` for the app, `../` for the tests). A copy published as a template drops the package aliases and keeps `"@": "./"`. Run it here with `bun run dev:showcase`. The palette and accent lists live in `apps/showcase/lib/palettes.ts` and `accents.ts`; the docs site and studio import that copy. `nsh.json` `theme` still points at `packages/theme/theme.json` here; that field is package config, not a source import. `schemes` and `openUrl.schemes` name the same scheme and change together.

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
- **Release runbook** (Agent-run; no manual input):
  1. `git switch -c chore/release-vX.Y.Z origin/main`
  2. `bun run release:prepare X.Y.Z` — rejects a bad or non-increasing version and a dirty tree, bumps `packages/cli/package.json`, runs `bun install` and `bun run catalog`, updates the compatibility line in `README.md` and `README.zh.md` (new minor and `engines.nsh`), runs `bun run registry:build`, and prints `bun run release:notes` plus these next commands. It does not branch, commit or push.
  3. `bun run check && bun run test:install`
  4. `git add -A && git commit -m "chore(release): vX.Y.Z" && git push -u origin chore/release-vX.Y.Z && gh pr create --fill`
  5. Once CI is green, squash-merge the PR: `gh pr merge --squash --delete-branch`
  6. `git switch main && git pull && git tag vX.Y.Z && git push origin vX.Y.Z`
  7. `bun run release:verify vX.Y.Z`
- **Tag & publish**: After merging to `main`, push `git tag vX.Y.Z`. `publish-cli.yml` publishes npm and creates the GitHub release as a draft with the notes `cliff.toml` builds from the PR titles since the previous tag; then its `package-showcase` job calls `package-showcase.yml`, which packages the showcase (merged from `apps/showcase/release.json`) for macOS, Windows, Linux and Android and attaches one versioned file per platform to the draft (`shadcn-nsh-Showcase-X.Y.Z-<os>-<arch>.*`: the desktop self-update archives and the Android APK), with the archives and `latest.json` signed with the `SHOWCASE_UPDATE_KEY` secret (whose public half is `updater.publicKey` in `apps/showcase/release.json`; installed showcases refuse a manifest it did not sign), then publishes it (releases are immutable: a published release takes no new assets); `deploy-docs.yml` builds the latest `v*` tag from its own tree and deploys it at the Pages root. Only tag pushes deploy — a push to `main` does not — and no build output is kept in git.
- **Verify**: Run `bun run release:verify vX.Y.Z`. It waits (up to 20 minutes; `--wait <minutes>` changes that) until the tag's workflow runs succeeded, npm has the version, the GitHub release is published with the four showcase apps and the update manifest, the docs root shows `vX.Y.Z`, and it names whatever is still missing. Prefer it to polling `gh run view` by hand.
- **One deployment per release commit.** Pages serves one deployment per commit: only `v*` tag pushes deploy, so the tag run is the release commit's one deployment. A run fails if the live root does not show the latest tag within five minutes of deploying. A failed deployment is tried once more a minute later (the Pages OIDC token times out now and then); if that fails too, `gh run rerun <run-id> --failed` re-runs only `deploy`, because the Pages artifact is uploaded by the `assemble` job before it.
- **`github-pages` environment**: the deployment branch policy must allow `tag: v*`, otherwise the tag run fails with `Tag "vX.Y.Z" is not allowed to deploy to github-pages due to environment protection rules`. Check with `gh api repos/{owner}/{repo}/environments/github-pages/deployment-branch-policies`; add the tag rule with `gh api -X POST repos/{owner}/{repo}/environments/github-pages/deployment-branch-policies -f name='v*' -f type='tag'`, then `gh run rerun <run-id> --failed`.
