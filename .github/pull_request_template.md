<!-- Title: a conventional commit (`fix(menu): …`); it becomes the squash commit and the release-notes line, so write it for the people using the library. One PR, one problem. -->

## What and why

<!-- What was wrong or missing before, and what this changes for the people using it. A list for the details. -->

Closes #

## Breaking changes

<!-- Delete if none. Add `!` after the title's type (`feat(ui)!: …`). What users' copied code must change, old → new. -->

```diff
- before
+ after
```

## Screenshots

<!-- Delete if nothing visible changed. Light and dark; phone and desktop where they differ. -->

|       | Before | After |
| ----- | ------ | ----- |
| Light |        |       |
| Dark  |        |       |

## How it was checked

<!-- The commands you ran and what they showed, and what you looked at by hand. Leave unticked what does not apply or was skipped, and say why. -->

- [ ] `bun run check`
- [ ] The scope commands [`CONTRIBUTING.md`](../CONTRIBUTING.md#pull-requests) lists for this change
