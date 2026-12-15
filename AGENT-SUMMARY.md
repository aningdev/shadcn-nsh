# AGENT-SUMMARY — issue #986

## Changed per Done-when item

- **Default alignment by window width:** `packages/ui/toast.tsx:5` imports `windowSize` from `nsh`;
  `ToasterView` `align` (`packages/ui/toast.tsx:742-745`) now falls back to
  `windowSize().width >= 700 ? "end" : "center"` when neither `overrides.align` nor
  `store.defaults.align` is set. No new props. `ToasterProps` interface and `align` doc comments
  updated (`packages/ui/toast.tsx:345-356`).
- **Gallery proof:** new `apps/gallery/tests/toast-placement.fixture.tsx` and
  `toast-placement.test.tsx` (toast family): both the default `<Toaster/>` (`side: "end"`) and
  `createToaster({ side: "start" })` are centred at x=195 in a 390-wide window and reach the right
  edge at 900-16 in a 900-wide window; the `side: "start"` toast has y >= 16 and < height/2.
- **Docs:** `apps/website/content/docs/components/toast.md:126-133` states the default alignment
  (end at >= 700, centre below), that an explicit `align` wins, and that `side="start"` shows toasts
  at the top below the safe area for a tab bar or another bar at the foot. `bun run docs:api` wrote
  0 pages (no generated table change).
- **CHANGELOG:** `CHANGELOG.md:387-389` under Unreleased → Fixed.
- **Registry:** `bun run registry:build` run; `public/r/toast.json` updated.

## Judgement calls

- Added a new fixture/test pair in the toast family instead of growing `toast-host` so the
  placement tests mount dedicated default and `side="start"` toasters.
- Commit message includes the `Co-Authored-By` line mandated by the task's Gates section (despite
  the generic "no co-author lines" line in How to work).

## Gates

- `bun run check`: pass (exit 0)
- `bun run test:unit`: pass (100 pass, 0 fail)
- `bun run test:gallery`: pass (667 tests, 667 passed)

## Commit

- `1fa8ccb6 fix(toast): centre default Toaster in a narrow window` on `fix/toaster-align`; no push,
  no PR.

## Not done / options

- Nothing skipped; no public API beyond the issue was needed.
