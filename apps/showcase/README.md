# Showcase

Rebuilds NSH Gallery (`references/nsh/examples/gallery`) with this library's components: the shell
and its scenes. The site's home page ("See it running") embeds its web package. See
[#78](https://github.com/aningdev/shadcn-nsh/issues/78).

- `App.tsx` is the entry; `components/layout/` is the shell (sidebar, demo pane, phone, settings
  menu, brand mark), `lib/layout.ts` sets the desktop layout and sidebar width, `lib/navigation.ts`
  holds the shell's shared state, and `lib/theme.ts` picks the palette, the accent (the palette's
  built-in primary, the system accent where the platform reports one, or a colour to try) and the
  appearance, all switchable at runtime.
- `lib/look.ts` holds the scenes' own styles; `components/kit.tsx` is the typography and layout
  parts shared by every scene (page, card, row, timer), taking only theme roles, and
  `components/<group>.tsx` holds each group's shared parts; `components/lazy.tsx` loads a scene on
  demand. `routes/index.ts` lists the scenes by group; `routes/<group>/<scene>.tsx` is
  one scene per file, laid out through `kit`; it does not enter `Stage` and plays no sound.
  `features/` holds the apps' own parts (`chat/`, `stocks/`, `editors/`).
- `assets/` holds the images, fonts and media the scenes use; `locales/` holds the strings;
  `tests/` holds the shell's behavioural tests.

```sh
bun run dev:showcase
nsh check apps/showcase
```

## Releasing

Tag releases build packaged showcase apps in `.github/workflows/package-showcase.yml` and attach
them to the GitHub Release. The development `nsh.json` stays as it is; release-only fields live in
`release.json` (name, icon, trimmed capabilities), and `scripts/showcase/release-config.ts` merges
them over `nsh.json` with the tag's version and CI's build number:

```sh
bun scripts/showcase/release-config.ts --tag v0.25.0 --build 42 --out apps/showcase/nsh.json
nsh package apps/showcase --target macos --sign - -o .nsh/out
```

Each platform gets one file, named for the version; the desktop ones are the self-update archives
`nsh package` writes, listed in the signed `latest.json` installed showcases check:

- `shadcn-nsh-Showcase-<version>-macos-aarch64.tar.gz` — ad hoc signed `.app` (not notarized; on first
  launch open System Settings › Privacy & Security and click "Open Anyway")
- `shadcn-nsh-Showcase-<version>-windows-x86_64.zip`
- `shadcn-nsh-Showcase-<version>-linux-x86_64.tar.gz`
- `shadcn-nsh-Showcase-<version>-android-aarch64.apk` — debug key, 64-bit ARM only
