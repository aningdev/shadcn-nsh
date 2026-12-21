# Brand

The shadcn-nsh mark: the four facets of a control, each corner rounder than the last and the last one a circle in
NSH's citrus. One component, each platform's geometry.

| File                                                         | Use                                                             |
| ------------------------------------------------------------ | --------------------------------------------------------------- |
| `mark.svg`, `mark-dark.svg`                                  | The mark alone, on light and dark grounds                       |
| `lockup.svg`, `lockup-dark.svg`                              | Mark and wordmark: README header, site header                   |
| `icon.svg`                                                   | App icon, full-bleed (iOS, Windows, Linux, web)                 |
| `icon-macos.svg`                                             | App icon inset on a transparent canvas (824 of 1024), for macOS |
| `icon-android-foreground.png`, `icon-android-monochrome.png` | Android adaptive icon layers (background `#18181B`)             |
| `social.svg`, `social.png`                                   | 1200 × 630 card: Open Graph and the repository's social preview |

## Colors

| Name        | Value                         | Use                                                                    |
| ----------- | ----------------------------- | ---------------------------------------------------------------------- |
| ink         | `#18181B` / `#F4F4F5` on dark | The three square facets, the wordmark                                  |
| citrus      | `#A9D63F`                     | The circle facet; `-nsh` on dark grounds. NSH's own citrus             |
| citrus text | `#4A840A`                     | `-nsh` on light grounds, where the bright citrus is too faint for type |

The wordmark is Geist Mono SemiBold and the card's lines Geist Medium ([OFL-1.1](https://github.com/vercel/geist-font)),
kept as outlines in `outlines.json` so no asset needs the font.

## Regenerate

```sh
bun run brand:build                       # every file here, and the docs site's favicon.svg and social.png
bun scripts/brand/outline.ts <GeistMono-SemiBold.otf> <Geist-Medium.otf>   # only when the words or typeface change
```

Edit `scripts/brand/build.ts`, not the generated files.
