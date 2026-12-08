# Changelog

## Unreleased

### Fixed

- **Dividers use one role and stay visible but quiet.** `Separator`, the pane dividers of `ResizablePanels` and `DockArea`, the tab bar and header rules, the `Command` and `RichEditor` rules, table footers, `Marker` rules and the `EmojiPicker` rules now draw `colors.line`; outlines keep `border` / `input`. `line` over the page, a card, a popover and the chrome face stays at 1.15 to 1.65 contrast (invariant 7c): Apple light drops from 1.71 to 1.42 (alpha 0.29 to 0.2), Material dark from 1.99 to 1.51 (L 0.39805 to 0.33), NSH Gallery and WinUI light are darkened (L 0.92 to 0.89) so the chrome rule shows, NSH Gallery dark and WinUI dark are lightened (L 0.309 to 0.335, 0.317 to 0.36) so the pane rules show.
- **A press-stretch button lays out its content as the button says.** Under a theme that stretches presses (Apple), the counter-scale wrapper of `Button`, `IconButton` and `Toggle` was only as wide as its content and used the look's centred row, so a caller's `justifyContent`, `gap` or `flex: 1` child (the Command trigger's key cap) no longer reached the children. The wrapper now fills the host's content box and carries the host's own layout, as `Pressable` already did; `PressStretchContent` takes `host` and `hostClass`.

### Changed

- **`Button`, `IconButton` and `RoundButton` draw their look as classes, so an app's `class` restyles them.** The fill, edge, corner, ink and opacity of the resting, `focus-visible` and `disabled` states are classes (`lookClasses`) and the app's `class` comes after them, so `<Button class="rounded-none border-2 bg-destructive" />` and `selected:bg-…` now work; before, the inline `style` beat every class and `class` did nothing. `style` still wins over both. `hoverStyle` and `activeStyle` stay whole styles (NSH leaves a `hover:` class applied on a view the pointer left when the class string is rebuilt under it), so override those states with `hoverStyle` / `activeStyle`. Looks are pixel-identical in the six themes, light and dark.

- **`Input`, `InputGroup`, `NumberInput`, `TimeField`, `OtpInput` and `Field` draw their look as classes, so an app's `class` restyles them.** The fill, edge, corner, ink and opacity of the resting, `aria-invalid:`, `focus:` and `disabled:` states are classes (`lookClasses`), and the app's `class` comes after them, so `<Input class="bg-destructive" />`, `<FieldLabel class="text-brand">` and a form-wide `disabled:bg-…` now work; before, the inline `style` beat every class. A theme that turns a disabled field over to its own brushes (`feedback.disabled.replaceFace`, Material and WinUI) draws that face with no fade, as before. `style` still wins over both, and `hoverStyle` / `focusStyle` stay whole styles (NSH leaves a `hover:` class applied on a view the pointer left when the class string is rebuilt under it). Looks are pixel-identical in the six themes, light and dark. `joinClass` now treats an empty string as absent, so a look that says it has no class never drops the one it is joined with.
- **`Switch`, `Checkbox`, `RadioGroup` and `Slider` draw their look as classes too, so an app's `class` restyles them.** The track and knob of a switch, the box or ring of a checkbox and a radio, the rail, the run and the thumb of a slider state their fill, edge, corner and ink as classes (`lookClasses`) under NSH's state prefixes (`checked:`, `disabled:`, `focus-visible:`), and the app's own class comes after them: `<Switch trackClass="bg-destructive" />`, `<Checkbox indicatorClass="rounded-none" />`, `<Slider thumbClass="rounded-[4px]" />`. `style` still wins over both, `hoverStyle` / `activeStyle` stay whole styles, and a MaterialLayer's corner follows the app's own thumb class. Looks are pixel-identical in the six themes, light and dark.

- **`Dialog`, `Sheet`, `Popover` and `ImageViewer` draw their look as classes, so an app's `class` restyles the panel they paint.** The fill, edge, corner and ink of a dialog's card and its scrim, a sheet's panel and grabber, a popover's surface, and the image viewer's ground, caption and close chip are classes (`lookClasses`), and the app's `class` comes after them, so `<DialogContent class="bg-destructive">`, `<SheetContent class="rounded-t-[28px]">` and `<ImageViewer groundClass="bg-brand" />` now work; before, the inline `style` beat every class. `class` on `DialogContent`, `SheetContent` and `PopoverContent` lands on the panel they paint, and a `MaterialLayer`'s corner follows the app's own corner class. `style` still wins over both. `dialogPage()` is a part too: it returns the page's `class` and `style`, so a page of the app's own takes both (`<DialogContent class={page.class} style={page.style}>`). A tooltip's bubble keeps its colours as style getters: `nsh/base` draws a tooltip's content once and never again, so a colour baked into a class would not follow a theme switch; restyle a bubble with `style`. Looks are pixel-identical in the six themes, light and dark.

- **The docs explain every material, and a generated matrix shows which material each theme uses.** The theme page lists the four foundation materials and their presets (what each looks like, its native platform material and when it is native, its cost and its fallbacks), how to customise a material and a control lens, and the glass-edge rule. A matrix of the six themes' surface roles and control lenses is generated from their specs into `docs/theme-materials.md`, and `check:theme` fails when that page is stale.

- **Mica draws no brand-colour wash.** `fluent-mica/base` and `fluent-mica/alt` laid two radial ellipses of the brand colour over their fill, which showed as a blue patch at the bottom of the WinUI 3 showcase sidebar. Real Mica takes a faint tint from the wallpaper, never a brand glow, so a mica surface is now the plain role background at its `tintAlpha`; the grain that dithered the gradient is gone with it.
- **Glass never draws a dark edge.** The `vibrancy`, `liquid-glass` and `fluent-acrylic` presets and the decorative `liquid`, `pearl` and `obsidian` take one light hairline, `GLASS_EDGE` (white at 0.6 in light, 0.18 in dark), instead of the role border, and `check:theme` fails any theme whose glass edge, over its face, is darker than the face. The Clear Lens in dark NSH Gallery and WinUI 3 lost its thin dark rim.
- **`liquid-glass/clear` blurs 2 points, not 4.** The plain blur's sigma is its radius in points, and 4 smeared the lens it is meant to keep clear.
- **A material with an exact blur keeps its outer shadow.** The opaque `maskImage` that makes the blur exact clips everything its view draws, the shadow too, which showed as a square shadow behind a rounded lens or card on macOS. The blur and its mask are now a layer of their own, `ResolvedSurface.backdrop`, drawn as the first child of the surface (`SurfaceFrame`, `MaterialLayer`), clipped to the frame's corners; the surface's own style keeps its fill, edge, sheen and shadow. A host you wrote that spreads `surface(...).style` must draw `backdrop` itself (an absolute layer, with the frame's corner radii added). `docs/theme.md` no longer claims the plain blur is heavier than CSS: measured on macOS, its standard deviation equals the radius in points.
- **Theme v6: four foundation materials, and `elevation` apart from `material`.** Surfaces are made of `vibrancy`, `liquid-glass`, `fluent-acrylic` or `fluent-mica`, each with its variants, in any theme. Breaking for a theme you wrote: the L1 `depth` axis is now `elevation` (`flat`, `hairline`, `soft-shadow`) and `material`; the material kinds `glass`, `acrylic` and `blur` and `minOpacity` are gone (use a foundation material and `fallbackOpacity`); a surface's `effect` is now `texture` (`paper-grain`, `specular-rim`). A control face written as `{ surface: "glass" }` borrows that surface's material, reduced motion keeps the static shaders, and `press.scale` may range over `[0.85, 1.10]`.
- **A material is a set of channels, not a vendor kind (breaking for a theme you wrote).** `SurfaceLayer.material` is a preset id (`"vibrancy/thin"`, `"liquid-glass/clear"`, `"fluent-acrylic/regular"`, `"fluent-mica/base"`, ...) or a `MaterialSpec` of channels (`preset`, `fill`, `tintAlpha`, `backdrop`, `edge`, `sheen`, `grain`, `optics`, `ink`, `native`, `fallbackOpacity`) that override the preset channel by channel; the runtime branches on channels, never on a name. `kind` / `variant` are gone; `blur` / `saturate` move into `backdrop`, `specular` becomes `sheen`, `dither` / `noise` become `grain.amount`, and a per-platform override moves into `native`. The built-in themes resolve to the same values as before.
- **The GPU path follows the channels (breaking for a theme you wrote).** The transitional `MaterialSpec.shader` is gone: `optics` selects the refraction shader, `grain` the grain shader, and nothing else runs on the GPU. The view keeps its CSS channels under a running shader (minus the sheen while optics runs), and the refraction no longer paints black where the backdrop has no pixels. Fallbacks are fixed tiers: without a GPU a preset draws its CSS channels; where the OS cannot blur (Android, unknown; `backdropAvailable(os)`, exported from `@shadcn-nsh/theme`) its fill rises to `fallbackOpacity`; reduced motion keeps the static shaders but stops the bend.
- **Readability is computed, and gated.** `presetReadability(id, mode)` and `bun run theme:contrast` compute each preset's readable flag from its channels (ink on the fill at its own alpha and at `fallbackOpacity`, or a blur of at least 12 points). A reading role (`overlay`, `modal`, `inverse`) must be readable, keep a `fallbackOpacity` of at least 0.75 and never wear `liquid-glass/clear`; optics need a backdrop and no gradient fill.
- **`paradigm.material` is a role-to-preset map, and `physics` is its own axis (breaking for a theme you wrote).** `material: "vibrancy" | "liquid-glass" | ...` is now `{ overlay: "vibrancy/regular", glass: "frosted", ... }` (or `"none"`), and lays surfaces only; roles it leaves out keep the base theme's surface. The spring, the press and the popup entry move to `physics: "plain" | "droplet" | "smooth" | "settled"` (one damping ratio each: 0.73, 0.93, 1.02). To take a built-in family's pair, spread `FOUNDATIONS[kind]` (new, with `MATERIAL_SETS`, exported from `@shadcn-nsh/theme`): `paradigm: { ...FOUNDATIONS["liquid-glass"] }`. Every shipped theme resolves to identical values (the 448-configuration surface snapshot is byte-identical).
- **Ten built-in decorative materials, and `ThemedSurface`'s `material`.** `clear`, `frosted`, `liquid`, `satin`, `smoked`, `amber`, `pearl`, `obsidian`, `chrome-metal` and `aluminium` (`DecorativeMaterialId`, `DECORATIVE_MATERIALS`) are laid over a role with `<ThemedSurface role material>` or `surface(role, { material })`; the role keeps its corner and shadow, and a fixed preset's text colour is `surface(...).ink`. `clear`, `liquid`, `amber`, `obsidian`, `chrome-metal` and `frosted` in the dark are not readable: decoration only. The Specimen has a Materials wall of every preset over a busy backdrop.
- **A preset's blur can be exact (`backdrop.exact`).** On macOS and iOS a plain `backdropFilter` is the system blur material (grey, a fixed radius); an exact backdrop writes an opaque `maskImage` so NSH blurs by the stated radius, untinted, and `liquid-glass` and the decorative presets use it. Finding: on macOS NSH's plain blur renders about 1.5 to 2.5 times heavier than the same CSS radius (measured at 2x), so `clear` (2) and `liquid` (4) soften a backdrop more than their points suggest. That is NSH's rendering, not a compiler value, and the compiler does not compensate.
- **`Pagination` items follow shadcn's `PaginationLink`.** A page is a ghost button whose current page takes the outline look (an edge and a face), and an item eases only its fill, edge and press as `Button` does; the label's colour no longer fades on hover or press. Under `outline` the current page is the accent fill.
- **Requires NSH v0.8.1.** The patch release brings performance and bug fixes with no API change (tooltips under a sidebar, `Menu`, `Listbox`, `DatePicker`, `SplitView`, `Resizable`, `Dock` and text clipping among them); `engines.nsh` now reads `v0.8.1`.

## v0.16.1 — 2026-12-04

- **The first 0.16 release on npm.** The code is exactly `v0.16.0`'s — that tag's npm publish stopped at npm's staging step and never went live — so the `v0.16.0` notes below are this version's notes. `v0.16.1` exists so the release reaches npm under a fresh version; `v0.16.0`'s GitHub release stays.

## v0.16.0 — 2026-12-04

### Fixed

- **Short labels in a pill `TabsList` stay horizontal capsules (#771).** `controlSize.tabs` now reads the theme's `md` control height instead of `lg` (avoiding 56pt touch tracks in Apple and Material), horizontal triggers extend their touch target vertically with `hitSlop`, and capsule-cornered segments enforce a minimum width of their plate height with roomier side padding so inline two-digit pickers (`10` / `25`) never stand on end against the track's semicircle.
- **`TitleBar`'s traffic-light glyphs show by hover style.** The close, minimize and zoom glyphs appear through `group-hover:` on the row instead of a hover signal kept in JS.
- **Controls grow with the user's text size.** A `Button` and a `ButtonGroup`'s word now take a least height instead of a fixed one, so a label at a large system text size (iOS AX1–AX5, Android's largest) is no longer cut: the box grows with the line at any size, and pixels at the default size are unchanged. `Badge`, `Kbd` and a `Combobox`'s chip grow with their labels too, up to the limit each has (a badge's label and its pill stop at 1.2, a key's and a chip's at 1.35), so the pill and its word keep their proportion and the word is never cut.
- **Hairlines land on whole device pixels.** A theme still writes its strokes in points — Apple's `0.5`, everything else `1` — but the runtime now resolves them against the screen: a stroke under one point is exactly one device pixel (`1 / pixelRatio()`), and one point or wider rounds to the nearest whole device pixel, never below one. Apple's hairline is a crisp single pixel on a Retina screen instead of a blurry 1.5 pixels at 3x, a 1x desktop keeps the line visible instead of losing it, and moving the window to a screen of another density redraws it. Theme slots (`choice.edge.width`, `switch.edge.off` / `on`, `indicator.edge`, `rail.edge`) and `insetEdge` / `outerEdge` go through the same step; components keep reading `stroke.hairline` / `stroke.control` (#735).
- **A looping class animation stops under reduced motion.** `ui-guards.test.ts` now rejects an `animate-*` class without `motion-reduce:animate-none`, as it already did for `transition`. `TextView`'s streaming caret keeps its block and stops pulsing; the spinner already kept a still ring rather than vanishing.
- **Apple separators read in dark mode.** `line` is now `UIColor.separator`, translucent (84 84 88 at 60% dark, 60 60 67 at 29% light), so a rule shows on whatever it crosses. Before, the dark line was nearly the shade of a field's fill, and a `NumberInput`'s stepper dividers, a separator in a card and a table's row rules all but vanished.
- **Apple tabs read in dark mode.** The track is `tertiarySystemFill` with no edge and the selected segment `systemGray` (#636366) in dark, as `UISegmentedControl` / `NSSegmentedControl` draw them; before, the selected segment sat a shade below its track. The selected segment draws no shadow in either mode — its fill alone separates it from the track, rather than the system's `0 3px 8px` two-layer lift, which reads as a gray halo on a Retina screen — and on touch its label is semibold (new `controls.tabs.selectedWeight`).
- **A rejected field says so on the control (#736).** `Input`, `InputGroupInput`, `InputGroupTextarea`, `NumberInput`, `OtpInput`, and a `Select`'s, a `DatePicker`'s or a `ColorPicker`'s trigger now carry `accessibilityState.invalid` while their `Field` is invalid, so a screen reader hears it on the field rather than only seeing a danger edge around it (`lib/field-state`'s `controlAccessibilityState`). An `accessibilityState` the app gives that control wins, member by member. `AccessibilityState` has no `required`, so a required field is still the visible label's job.

### Changed

- **A find bar's arrows are named, not explained.** `Editor`'s previous and next match buttons keep their `accessibilityLabel` and drop the tooltip that only restated the arrow; match case, whole word, regex and replace keep theirs, since each leaves its glyph silent. The showcase's demos now follow the same rule: a tooltip marks a hidden shortcut or a scope a glyph cannot carry (the favorite's `⌘⌥F`, the sidebar toggle), not every icon button, and the demos' pointer-gated `<Tooltip disabled>` wrappers are gone.
- **`lib/sizes` drops `scaledLine`, and the icon grid is the icon's own.** `scaledLine(role)` had no caller in the library or an app: a box that grows with the text size computes its room with `capsuleHeight` or a line height of its own, and the docs now say so. `ICON_BOX` and `ICON_WEIGHT` (the 24-point grid and the 2-point stroke an `Icon` draws at) are no longer exported — an icon's weight is its `weight` prop, and the grid is what the set is drawn on.
- **Only what an app can use is exported.** Names that existed for this repository's own gallery and showcase scenes are no longer exported: `progressRail`, `progressMarker`, `progressGlide` and `progressSweepCycle` (`Progress` draws them), `radioDotEdge` and `CommandKeys` (`RadioGroupItem` and `Command` draw them), and `disclosureChevronClass`, `menuMarkClass`, `fieldFocusLine`, `pressStretchHost` and `classCornerStyle` in `lib/` — and neither are the looks a component's own children wear: `inputGroupControlLook` (an `InputGroup`'s controls take it), `menuSeparator` (`MenuSeparator` draws it), and `TRAFFIC_LIGHT` / `CAPTION_BUTTON` (`TitleBar` measures with them). No documented API used them; the one visible change is that a `Progress` with a `marker` now names that hairline `<testID>-marker`, as every part a component draws itself is named.
- **`POPUP_PAD` is no longer exported.** `lib/popup` keeps the constant to itself: no component used it outside the module, where `popupSurface` and `rowVerticalPad` do.
- **A part's test id comes from the `testID` you give.** A part a component draws itself is `<testID>-<part>` and has none when you give none: a `TabsList`'s rule (`-rule`), a `TextView`'s caret (`-caret`), an `ImageViewer`'s ground (`-ground`), a `RadioGroupItem`'s ring and dot (`-ring`, `-ring-dot`). The fixed ids they carried before (`tabs-rule`, `text-view-caret`, `image-viewer`, `toast-spinner`, `toast-mark-<type>`) are gone, as is `RadioRing`'s `markTestID`; a `RadioGroupItem`'s `testID` now names its row, not its dot. `toast()` takes a `testID` option, and its mark is `<testID>-spinner` while loading and `<testID>-icon` after.
- **`ui.progressStep.*` is `ui.progress.step*`.** The keys `label`, `upcoming`, `current` and `done` are now `ui.progress.stepLabel`, `stepUpcoming`, `stepCurrent` and `stepDone`, so every key in `locales/ui.yml` names a component it ships with.
- **A sheet's body scrolls, and a drag on it puts the keyboard away (#736).** `SheetContent` wraps its children in a `Scroll` the way `DialogContent` does, under the same cap (at the bottom, what the keyboard leaves), with the panel's 14-point row gap; `scroll={false}` draws the children as given, for a body that fits or one that scrolls itself. Forms in a sheet no longer need a `Scroll` of their own, and the demos that had one now give `scroll={false}`.
- **Apple theme, closer to AppKit.** Measured against native macOS controls: a large pointer button is a capsule, control labels are regular (400), an unchecked checkbox or radio is a gray fill with no edge, a field's edge is the light separator hairline, and a progress bar is 8 points tall. Pointer heights stay 24 / 28 / 32.

### Added

- **Titles read as headings.** `CardTitle`, `DialogTitle`, `SheetTitle` and `EmptyTitle` now carry `role="header"` at `accessibilityLevel` 2, so a screen reader can jump from one section to the next, and the web draws them as `h2`. A `role` or an `accessibilityLevel` you pass wins. An `ItemGroup`'s rows are a `ul` of `li`s on the web (`web={{ element }}` overrides either); `ItemTitle` stays a row's label, not a heading.
- **Non-obvious icon controls name themselves on hover and focus.** A `SplitViewTrigger`, an `EmojiPicker`'s group tabs and an `EditorFindBar`'s match and replace controls now show their accessible name in a themed tooltip bubble (after half a second under the pointer, at once on keyboard focus), while obvious chrome actions (back, close, copy, slide arrows) stay quiet per the design guides. A new `tooltipBubble(label, { shortcut })` in `tooltip` makes a one-line bubble for any element's `tooltip` prop without joining an enclosing `Tooltip`, and a `tooltip` the app passes wins.
- **Ctrl / Cmd + wheel zooms an `ImageViewer`.** A mouse wheel with Control or Command held, and a Windows or web touchpad pinch (which arrives as Control + wheel), zoom the image about the pointer, as the docs already promised.
- **Docs.** `docs/component-authoring.md` gained rules for platform prop bags (`ios` / `android` / `desktop` / `web` before `platform.*`) and for tooltips (the `tooltip` prop with an element, never a hover timer or a desktop-only switch; look-only hover in state styles or `group-hover:`), and says the showcase demos follow the same rules.
- **The library's own words come in eight languages.** Every label, placeholder and screen-reader announcement a component says itself now lives in `packages/ui/locales/ui.yml` — `en`, `zh`, `zh-Hant`, `ja`, `ko`, `de`, `fr`, `es`, 97 keys — read with `t("ui.…")` from `nsh/i18n`, so it follows the app's language (`setLocale`, the user's preferred languages, a regional tag through its subtags) and updates when that changes. A new registry item, `i18n`, installs the file at `locales/ui.yml` beside the app's `nsh.json`; `toast`'s close button is the first to use it (`closeButton: true` announces `ui.close` in the app's language, and a string still wins). `registry:build` reads a `t("ui.…")` call as a dependency on that item, so a component that says a word declares it. Every other component that says a word now reads it the same way: `calendar` gains month and weekday names (full and short, so German and French abbreviations keep their own dots, and the header's `S M T W T F S` becomes `Su Mo Tu We…` with the full name for screen readers), and `editor`'s count reads `Matches: 2` instead of `2 matches`.
- **Docs.** `docs/component-authoring.md` gained "文字大小与截断": containers grow with the text (`minHeight` plus padding, never `height`), a fixed box computes its room by the multiplier (`capsuleHeight` in `lib/sizes`, with `BAR_TEXT_CAP` and `CAPSULE_TEXT_CAP`), caps go only where the box cannot grow, and truncation is the last resort. A gallery test, `apps/gallery/tests/text-scale.test.tsx`, holds every touched control to its rest height at the default text size.
- **Knobs lift under a press.** A `Switch` knob and a `Slider` thumb grow while held in every theme but shadcn (whose thumb keeps its size, as upstream does). Apple's lift about a third and turn half clear (Liquid Glass); WinUI's switch knob also grows under the pointer and stretches wide under a press. New theme slots: `switch.knob.hover`, `switch.knob.pressedOpacity` and `slider.knob.pressedOpacity`.
- **A `Toggle` and a `MenuItem` take an `icon`, and a menu row a second line.** `Toggle`'s `icon` leads its label (or stands alone) in the theme's glyph size and ink; the terminal draws no icon and shows the toggle's `accessibilityLabel` where the label would be. `MenuItem`'s `icon` and `description` make its content an icon over a column of label and note, inside the row's own height, so a long description cannot widen the popup; `MenuContent`'s `minWidth` drops its 200-point floor. A string label with neither icon nor description draws as before.
- **A list's rows, headers and empty note are public.** `SelectOption`, `SelectGroupLabel` and `SelectEmpty` draw what `SelectContent`'s `renderItem`, `renderGroup` and `empty` draw by default, and `ComboboxOption` and `ComboboxGroupLabel` the same for a `Combobox`, so an app composes its own rows without reaching into `lib/listbox`.
- **`Icon`, `iconImage` and their types are public.** `@shadcn-nsh/ui` exports `Icon`, `iconImage`, `IconNode`, `IconProps` and `IconSource`, so an app draws a lucide node or a set's image source the way the components do instead of importing `lib/icons`.
- **An icon can come from any set.** Every public `icon` prop (`Button`, `IconButton`, `RoundButton`, `CommandRow`, `MarkerIcon`, `SelectTrigger`, `Picker`, `TabTitle`, `TreeRow`, `Toggle`, `MenuItem`, `Icon`, `IconLabel`) takes an `IconSource`: a lucide `IconNode`, or a string image source, such as an `nsh-icon` set's SVG `data:` URI, tinted through its alpha. `weight` and `fill`, and right-to-left mirroring, stay the node's (#714).
- **Text selection (#716).** What a reader selects is what the component shows: content selects, chrome does not. `Alert`, `Empty`, `BubbleContent`, `Item`, `Stat` and `CardHeader` take `selectable` (default `true`) and select as one block in the theme's brand tint; `MessageHeader` / `MessageFooter`, `BubbleReactions`, `EmptyMedia`, `EmptyContent`, a card's action, an item's media and actions, and a `DiffView`'s numbers stay out. A table's cells and a diff's lines select on their own, so one cell or one line copies alone; `CodeBlock`'s lines and `TextView` wear the same tint. No new theme role: `selectionClass` in `lib/utils` reuses the brand wash the editor and every field already use.
- **Keyboard (#716).** `Toast`'s `Toaster` sits above the software keyboard, and a `Dialog`'s card is capped to what the keyboard leaves (`keyboardFrame().height`, whichever of the keyboard and the home indicator is taller) with its body dismissing the keyboard on a drag. `MessageScrollerViewport` gained `keyboardDismissMode` (`"interactive"` by default). `Input`, `InputGroupInput` and `InputGroupTextarea` raise the keyboard in the theme's appearance (`keyboardAppearance`), and the find bar's query asks for a search key.
- **Docs.** `docs/component-authoring.md` gained "文字选择" and "键盘" rules — the keyboard section now states pass-through, the keyboard types and autofill hints an identifier needs, the Return chain, the invalid state on the control, and which dismiss mode each kind of scroller takes — and the component pages say what selects and what the parts do around the keyboard, and how a sheet's body scrolls. The `Input` demo gained a sign-in card: an email (`autoComplete`, `autoCapitalize="none"`, `autoCorrect={false}`), a current password and a one-time code, with Return walking from one to the next and submitting on the last.
- **Docs.** `docs/component-authoring.md` gained "文字选择", "键盘" and "设备与环境" rules (locale defaults, all four safe-area edges, the status bar under a dark full-screen surface, a screen reader pausing auto-dismiss, strokes by device pixel, direction through logical props and `rtl:` classes, code and numbers fixed LTR, `reservedRegions()`, and looping animations reduced); `docs/theme.md` says how a stroke reaches the pixel, and the component pages say what selects and what the parts do around the keyboard.
- **System controls (#715).** `SystemSwitch`, `SystemSegmentedControl` and `SystemDateTimePicker` draw the platform's control where there is one — `nsh-system-controls` on iOS, and on Android for the switch and the picker — and this library's `Switch`, `Tabs` and `DatePicker` / `TimeField` elsewhere, behind one set of props and one value. Their registry items declare the module in `nshDependencies` scoped to `"targets"` (`["ios", "android"]`, or `["ios"]` for the segmented control) alongside a shipped `lib/ui/nsh-system-controls.tsx` stand-in and `resolve.alias`, which `shadcn-nsh add` installs into the app's `nsh.json`: mobile builds link `nsh-system-controls` with Rust only when installed, while desktop, web and headless tests stay on NSH's prebuilt runtime. `shadcn-nsh` does not export them, because a TSX install carries no `nshm`. The docs gain a System kind beside Base and Enhanced, derived from that field.
- **Docs.** The `DatePicker` page's preset example formats its dates in the app's locale with `Intl.DateTimeFormat` instead of a hand-written month table, and the demo's presets read `Oct 28` / `Oct 22 – Oct 28` in English and the short month of any other language, following `locale()`. The demo pages of the site and of the showcase both answer to the library's class rules now: a press, a fade, a focus ring or a transition they show is the theme's (`pressSink`, `motionClass`, `pressedClass`, `disabledClass`, `focusRingClass`), never a `duration-150` or an `active:scale-95` of their own.

## v0.15.0 — 2026-12-02

Requires NSH v0.8.0. Read **Breaking** before upgrading; everything else needs no change in an app.

### Breaking

- **NSH 0.8, and the library draws every control (#651).** `Switch`, `Tabs`, `DatePicker` and `TimeField` draw their own look on every platform; the theme's `systemControls` is gone. For the platform's own control on iOS or Android, add `nsh-system-controls` (`nsh add nsh-system-controls`) and pick it by platform. `Button`'s `expanded` is `nsh/base`'s boolean prop.
- **A smaller public surface (#692, #577–#591, #676).** `@shadcn-nsh/ui` exports the components plus `ThemedSurface`, `ThemeTransition`, `ProgressiveBlur` and `Roll`; import the 114 former `lib` re-exports from `@/lib/ui/<name>`. Component looks (`*Look`, `*Classes`, `*Sizes`) are private except `buttonLook`, `iconButtonLook`, `inputGroupControlLook`, `menuItemLook` and `toggleSizes`: compose the parts instead of spreading a look.
- **`nsh/base` names and event shapes (#606, #607, #663, #673).** `Tabs` `onValueChange(v)` → `onChange({ value })`; `ColorPopover` and `ColorPanel` report event objects; `Radio` → `RadioGroupItem`; `ToggleGroup` `vertical` → `orientation`; a numeric `side` → `diameter`; `MenuItem` / `ContextMenuItem` `variant="destructive"` → `destructive`; `DialogChangeReason` / `AlertDialogChangeReason` → `…OpenChangeReason`; `clearable` → `clearSpace`; boolean `placeholder` → `muted`; `DatePickerTrigger` `title` → `children`. `AccordionPanel`'s `gap` and `Stat`'s `width` are gone (use `style`). No aliases.
- **Theme contract (#539, #541, #543, #560, #598, #602, #605, #614, #628, #690, #692).** A theme that does not extend a built-in one: states the radio, progress-step and slider dot once in `controls.indicator` (`inset` / `hover` / `pressed`; replaces `choice.mark*` and `slider.knob.dot`); states the slider and progress groove in `controls.rail`; writes every edge as `{ color, width }`; adds `choice.cell`, `badge.field` and `feedback.press.compactScale`; drops `surfaces.channel`, `slider.mark`, `controls.menubar` and the switch's `stretch` press. `MaterialSpec` is a union by `kind`. `feedback.focusRing()` takes an options object; `focusRing`, `hovered` and `dimmed` leave `@shadcn-nsh/theme`.
- **Removed and moved.** `menubar` is removed: put `Menu`s in a row (#549). `label-target` is folded into `field-state` (#695). `treeRowHeight` is a function (#652). `toast()`'s action type is `ToastActionOptions` (#588).

### Added

- **Theme values:** press stretch and follow along a mouse drag, which Apple uses (#633); liquid-glass optics (#623), with the rim following the drawn corner (#638).
- **Parts:** `ColorArea` and `ColorSlider` (#587), `ToastAction` (#588), `TooltipRow` (#566), `TextViewCaret` (#565).
- **Props:**
  - `Checkbox` `variant="tile"` (#569) and `Pagination` `size="sm"` (#580).
  - `MenuTrigger` / `PopoverTrigger` draw their `Button` and take `size="icon"` (#577).
  - `DockTab` `onClose` (#578), `CollapsingHeader` `onHeightsChange` (#579) and a live `PageHeader` title (#570).
  - `Slider` `showValue` takes a formatter (#568), and a tooltip takes a `shortcut` and `title` (#566).
  - `Plot` draws its cross line and hover dot (#567).
  - A range `DatePicker` gets `onChangeStart`, content `header` / `footer` and preset descriptions (#664).
  - `CodeBlock`'s plain code is one selection with a `ref` (#664, #669).
  - `MarkerContent` `announce` (#669).
- **Touch:** a lone `Checkbox` or `RadioGroupItem` gets the theme's touch target (#698).

### Changed

- **Live props:** props set after mount reach the control, its look and its parts, and a theme or reduced-motion change redraws in place (#643, #649, #652–#654, #661, #680, #692).
- **Wider part props:** triggers take a `Button`'s props, and every part takes the props of the node it draws (`class`, `style`, `testID`, accessibility) (#607).
- **Theme-driven states:** control heights share one `controlHeight` scale (#616). Focus rings, disabled looks, press depth, state washes and durations all come from the theme's `feedback` and `motion` (#597, #602).
- **Surfaces:**
  - A toast draws the `overlay` surface, so it follows light and dark in shadcn/ui and Material (#547).
  - Combobox chips are flat tags (#541).
  - A date picker's popup is as wide as its calendar (#543).
  - An inline `Command` casts no shadow (#637).
  - Native glass draws its fill once (#632).
- **Platform fidelity:** WinUI fields, buttons, slider and radio follow WinUI 3 (#525, #531, #533, #535, #537).
- **Lighter installs:** `progress`, `time-field`, `sheet`, `collapsible`, `trace` and `table` install fewer items (#590, #655).
- **CLI:** `shadcn-nsh` contains installs to `uiRoot`, validates remote registries, keeps an app's aliases on re-`init`, and drops the unimplemented `-y` (#645).

### Fixed

- **Apple press stretch:** under Apple a `Pressable` laid out as a row keeps its row. The command field, avatar rows and navigation rows are rows again (#707).
- **Date trigger:** a `DatePickerTrigger`'s string child follows the value (#709).
- **Triggers and popups:**
  - `DialogTrigger` and `SheetTrigger` run the app's `onPress`.
  - `Select`, `Combobox` and `DatePicker` popups animate in.
  - A disabled `AccordionTrigger` keeps the app's props.
  - `TabsList fill` shares the row (#700).
- **Docs and showcase:** a docs demo switched to another palette draws it again (#687), and the home page showcase shows in Firefox (#554).
- **Fields:** a field's disabled state and description reach more controls (#556). Field text starts where the writing direction does (#544). A field's edge color from `style` reaches its bottom edge (#529).
- **Smaller fixes:**
  - A removed `DialogFooter` leaves the dialog.
  - The menu's touch sheet clears the home indicator.
  - `Pagination`'s `itemClass` joins the look (#671).
  - The toolbar overflow appears only for items that draw (#676).
  - A controlled range `DatePicker` returns to its last complete value (#669).
  - Theme audit leftovers (#672).

## v0.14.0 — 2026-12-01

### Fixed

- **The WinUI slider thumb is a disc around an accent dot (#510).** The disc stays 18 points, filled with the solid control color and a 1px bevel edge. The accent dot inside is 12 at rest, 14 under the pointer and 10 while pressed (`slider.knob.dot`). A theme that sets no dot keeps a single knob.
- **Apple menus, popovers, dialogs and tooltips read in Safari (#507).** The `overlay`, `modal` and `inverse` surfaces drop the `liquid-glass` refraction, which drew a light, inverted panel in Safari, and their fill rises to 0.88–0.9, so content behind no longer shows through the text where the backdrop blur is missing. The decorative `glass` surface keeps its refraction.
- **The WinUI checked radio dot sizes per state (#511).** At rest it stays the theme's 12-point mark. Under the pointer it grows to 14 and while pressed it shrinks to 10 (`choice.markHover` / `choice.markPressed`, `RadioButton_themeresources.xaml`). A theme that sets neither keeps one size.
- **WinUI text fields follow TextBox states (#516).** `Input`, `Textarea`, `NumberInput`, `InputGroup`, `ColorFields` and an editable combobox now rest on `ControlFillColorDefault`, take the secondary fill under the pointer and the input-active fill, over the 2-point accent line, with the keys. Under the pointer, a focused combobox or field frame keeps its focused face. Themes set the new `controls.field.hover.ground` and `controls.field.focus.ground` values (`"none"` keeps the resting ground), and `controls.field.shade`, which was ignored, now picks the surface laid under a resting field (`"none"` shows `ground`). A theme of your own that does not extend a built-in one must add the two new keys.
- **WinUI picker triggers rest as buttons (#514).** Select, combobox, date, color and time fields wore the text field's well and accent line while closed. On the WinUI theme they now rest and hover with the standard button's face and edge and take its focus ring; only a combobox being typed in turns into a text field. Themes choose with the new `controls.field.trigger` value (`"field"`, as before, or `"button"`). A theme of your own that does not extend a built-in one must add it.
- **The WinUI theme's standard button matches WinUI 3's (#513).** `secondary` and `outline` buttons (and icon buttons) rest on the translucent `ControlFillColorDefault` with the `ControlElevationBorder` bevel, which the outline edge had dropped; hover and press take the secondary and tertiary fills, and a press flattens the edge. A theme now states the outline button's face in `controls.button.outline.face` (`"none"` is bare, as before), and a `{ surface }` button edge carries that surface's top and bottom strokes. A theme of your own that does not extend a built-in one must add `outline.face`.
- **WinUI flyouts draw one layer, and the highlighted row is the subtle fill.** Popover, menu, select and command panels share the overlay face. A command palette no longer paints an opaque card inside that acrylic. The pointer-over and focused row use WinUI's SubtleFillColorSecondary instead of the faint accent gray. (#515)
- **One-time code cells rest on the field's ground.** An `OtpInput` cell now wears the theme's `controls.field.ground`, under its `field.shade`, as `Input` does, so WinUI cells carry the control fill instead of an empty box. A filled cell keeps that ground and firms its edge. It no longer switches to `bg-card`.
- **A toast's action label shows on the Apple theme (#505).** The label took the selected button's ink, which the Apple theme sets to its brand blue, so an "Undo" was blue on the blue primary fill. It now takes the filled button's own label color, the primary's foreground.
- **Resize handles draw `Separator`'s hairline (#506).** `ResizablePanelGroup` and `DockArea` handles, and the dock's tab bar edge, were one pixel in `bg-border` / `bg-line`; they now take `stroke.hairline` in `colors.border` (half a point on the Apple theme). `resizableHandleLook` returns a `handleStyle`, and `dividerLine` is exported for handles an app lays out itself.

## v0.13.1 — 2026-11-30

### Changed

- **The showcase uses the official Gallery's shell (#500).** A desktop hides the system title bar and draws its own rows over the window: a 232-point sidebar of grouped demos slides over the demo pane, with the search (`⌘K`), one Tab stop of arrow-key navigation, the selected row raised, and the palette/appearance menu at its foot; the pane's row holds the sidebar toggle (`⌘B`) while it is hidden. A narrow window switches to the phone's grouped index, keeping the demo that was open, and switches back the same way. The sidebar's open state is kept across launches. Nothing here enters the registry.
- **A field's label names its control for screen readers, and its description describes it (#457).** A `FieldLabel`'s text, or a `Label htmlFor`'s, is the control's `accessibilityLabel` unless the app gives one. `Input` (multiline too), `InputGroup`'s control and `Checkbox` also take the field's `FieldDescription` as `accessibilityDescribedBy`, and its `FieldError` while the field is invalid. `Select`, `NumberInput`, `OtpInput`, `Slider`, `Switch` (the iOS system switch too), `RadioGroup` (the group; each radio keeps its own name) and `DatePicker`'s trigger are named. `Combobox` and `TimeField` join a wrapping `Field` for the first time: they follow its `invalid` and `disabled`, and its label names them (a press on it opens the combobox's list).

### Added

- **A `chrome` theme surface for the window's frame (#499).** `SplitView`'s sidebar column and its header sit on it — one step off the page, with its own hairline edge toward the page — while the content and detail columns stay on the page. Every theme sets its own value.

## v0.13.0 — 2026-11-30

### Added

- **`CodeBlockContent` highlights a string child with `language` (#479).** A language name, extension or file name draws read-only `nsh/base` Editor text with its built-in token colors, while the block keeps its well, padding and copy button: the code stays selectable and grows with its lines. `lineNumbers` and `wrap` carry over; `startLine` does not apply because the Editor numbers from 1, and `CodeBlockLine`s keep the plain path.
- **Drawn selection controls use the platform's haptic feedback (#472).** Checkbox, Radio, Switch, Tabs, Slider and Toggle play one selection tick per user change — press, key, or each crossed slider step — through the new shared `haptics` lib, silent where `nsh/mobile` haptics are unavailable; values the app sets never tick, and system controls keep their own. A `toast.update` that changes the title or description now announces the new text; the original toast is already read by `nsh/base`.
- **The Apple theme uses the system's switch on iOS.** Themes gain `systemControls`, the platforms where the system draws the controls it has; `apple` lists `ios`, so a default-size `Switch` there is a `UISwitch` (Liquid Glass on iOS 26) with the system's motion, haptics and VoiceOver. A labeled switch keeps its row — the whole row still flips it and reads as one switch — with the `UISwitch` in place of the drawn track (#494). A `sm`, invalid or part-styled switch, other themes, and macOS and the web keep the drawn switch. `TabsList` follows.
- **A plain `TabsList` is a system segmented control on iOS with the Apple theme (#468).** Its triggers register with the list, so a default list with plain string labels and no look overrides becomes one `UISegmentedControl`, mapping the value to `selectedIndex` and taps back to `onValueChange` and the trigger's `onPress`; disabled triggers stay unselectable. A `sm` size, count, custom child, look override, other theme or other platform keeps the drawn track and thumb.
- **Components re-export the `nsh/base` types their props use.** `Sheet` (`SheetDetent`), `DatePicker` (`DateMatcher`, `DateRangePreset`, `HourCycle`), `DataTable` (`DataTableColumn`, `DataTableSort`, `DataTableSelection`, `DataTablePress`, `DataTableColumnPress`, `DataTableRef`), `Tree` (`TreeItem`, `TreeRef`), `DiffView` (`DiffStats`, `DiffViewRef`), `TextView` (`TextViewCustomNode`), `Slider` (`SliderValue`) and `Scrollbar` (`ScrollbarMode`): an app types its data from the component it copied, without importing `nsh/base`. The demos and the showcase now import them this way.

### Changed

- **Tabs gain `size` and `count`, and a drawn trigger ticks on a user change (#496).** `TabsList size="sm"` uses the theme's small control height with a smaller label; `TabsTrigger count` draws a capsule after the label. A drawn trigger plays one selection haptic when the user changes to a different, enabled tab; the app setting a value and the system control do not. The two moved here from the removed `segmented` control; `segmentedLook` is now `tabsLook`. The `line` variant ignores `size`.
- **A plain `DatePicker` and `TimeField` use the system's date and time picker on iOS (#470).** Themes' `systemControls` now also hands a single-day picker and a minute-precision time field to `nsh/mobile`'s compact `UIDatePicker`: the value maps to a local `YYYY-MM-DD` / `HH:mm` day or time, `before` / `after` bounds and `min` / `max` carry over. A range, a time, presets, a controlled open state, custom parts, look overrides, other themes, macOS and the web keep the drawn calendar and time field.
- **A `Label` press now activates the control it names (#448).** `Label htmlFor` and a `FieldLabel`'s `htmlFor` (or, without one, a field's single control) focus a text field or ask a choice for its next value through its own change handler. `Input`, `NumberInput`, `OtpInput`, `SelectTrigger`, `Slider`, `Checkbox`, `Switch` and `Radio` take an `id`; a disabled label or field leaves the control alone. NSH still has no `labelledBy`, so controls keep their `accessibilityLabel`.
- **Open anchored triggers keep their hover fill and report `aria-expanded` (#446).** `Button` takes `expanded`; Popover and Menu string triggers pass their open state to it, and `secondary`, `outline` and `ghost` stay lit until the popup closes, as in shadcn. An element trigger keeps its own look and gets the open state from `nsh/base` (`expandedStyle`).
- **`Field` now carries `invalid` and `disabled` to its label, title, description and controls.** The controls join these with their own state, and Checkbox, Switch, RadioGroup, NumberInput and OtpInput accept `invalid` with the theme's danger edge and focus ring (#447).
- **Every component page now lists each part's own props from its source.** Generated API tables show the shell's props, their types and their `@default` values; `bun run check` fails when a table lags the component, naming the page and part. The parts table, pass-through notes and examples stay handwritten.
- **The showcase picks its palette and appearance from one settings menu (#486).** On a desktop it sits at the foot of the navigation column, beside the current choice, and opens upward; a phone's index carries it in the header with no fill of its own. The palettes and the appearances are its two radio groups; the old selects and segmented control are gone.
- **`SheetContent` closes on a downward swipe at the bottom edge by default (#478).** A sheet at the other edges does not follow a drag; pass `closeOnSwipe` to turn a bottom sheet's swipe off or a side sheet's on.
- **`SheetFooter` stacks its actions one under the other, each as wide as the panel (#478).** A footer that wants a row of actions sets `style={{ flexDirection: "row", alignItems: "center" }}`.
- **`Popover` takes `openOnHover` with `openDelay` and `closeDelay` (#484).** The pointer resting on the trigger (or keyboard focus staying on it) opens it, moving away closes it, and a press on touch screens opens it; the delays default to 600 ms and 300 ms, and `Infinity` waits for the app.

### Removed

- `segmented`: removed (#496). Use `Tabs` without `TabsContent`; `segmentedLook` → `tabsLook`.
- `hover-card`: removed (#484). Use `<Popover openOnHover>`.
- `drawer`: removed (#478). Use `sheet` with `side="bottom"` and `detents`.
- `aspect-ratio`: removed (#475). Use the `aspectRatio` style on any view.
- `sidebar`: removed. Apps compose navigation from `split-view`, `title-bar` and TabBar.
- `navigation-menu`: removed (#474). It is a web megamenu with no native counterpart; apps build their navigation from `menubar`, `menu`, `split-view`, `title-bar` and TabBar.

### Fixed

- **Showcase demos draw their inks from the theme (#490).** A DatePicker's chosen time slot reads with the primary's foreground, block editor bar buttons and slash rows are ghost buttons with foreground icons instead of filled buttons with faint ones, and the desktop chat's New chat action uses the library's outline `Button` instead of a raised glass tile.
- **List highlights take the active palette's own accent (#489).** The list control's highlight recipe now names a resolved theme color rather than one of two fixed Tailwind classes, so a runtime palette switch re-tints Command, Combobox and Select rows to that palette's accent. A Combobox opened by a touch no longer paints the first selected row as if a pointer were resting on it; pointer and keyboard behavior is unchanged. Card dialogs stay centered when the app adds its own margins, including on a 390-point phone.
- **`SplitViewTrigger` hides the sidebar of a two-column `SplitView` (#486).** A press reported `"doubleColumn"`, which with no `content` column shows both columns, so the button did nothing. `SplitView` now tells the trigger how many columns it has: two hide with `"detailOnly"`, three with `"doubleColumn"`, and the button reads either as the sidebar hidden.
- **`InputGroup`'s frame shows its hover edge and focus ring (#481).** The frame took only its resting and disabled looks, so a group never lit when its control had the keys; it now takes the field's `hoverStyle` and `focusWithinStyle`, with the caller's own over them.
- **`EmojiPanel` fits a container narrower than 342 points.** On a desktop the panel caps itself at its container's width (`max-w-full`), the nine grid cells share that width instead of staying 36 points each, and the group tabs shrink with it; at 342 points it looks as before. The emoji picker and input group demos now fit a 320-point window (#452).

## v0.12.3 — 2026-11-28

### Fixed

- **Docs previews show in Firefox after a theme switch.** A preview switched away from NSH Gallery waited for two animation frames of the app's own player frame, which is `display: none`; Firefox runs no `requestAnimationFrame` there, so the preview stayed hidden. It now waits on the frames of the page that shows the app (#428).

## v0.12.2 — 2026-11-28

### Changed

- **Theme switches cost a fraction of what they did.** `packages/theme` derives each token, color, surface, control recipe, and transition once per theme — invalidated by `selectTheme`, the color scheme, or reduced motion — instead of once per style read, so a full re-commit after a switch no longer recomputes every surface dozens of times (showcase: ~460 ms of JS per switch down to ~100 ms).

## v0.12.1 — 2026-11-28

### Changed

- **A component page installs both ways, in order.** `## Installation` writes the copy-into-app command as an `npm` fence and then the TSX module — `nsh add github:aningdev/shadcn-nsh` and its `import { … } from "shadcn-nsh/<id>"` — as code blocks, instead of the `ComponentInstallBar` card the docs page drew above the body; the card is gone, and the site's tables draw their row and column rules in one colour.

## v0.12.0 — 2026-11-27

### Added

- **Apple Liquid Glass (`apple`) and a stronger Native preset.** Apple's `raised`, `overlay`, `modal`, `inverse`, and `glass` surfaces layer native regular/clear glass, iOS materials, saturate blur, specular hairlines, and a rounded-rect `liquid-glass` shader. `ProgressiveBlur` fades backdrop blur off an edge. Themes can declare `snappy`, `smooth`, and `bouncy` springs, and `themes/native` picks the platform theme via `nativeTheme()`.
- **Material 3 Expressive, Solid Glass, and WinUI 3 Fluent 2 polish.** Material 3 adds spatial/effects spring tiers (`snappy`, `smooth`, `bouncy`) and `reveal` springs. Solid Glass extends smoky blur and `specular-rim` across `overlay`, `inverse`, and `modal` with soft springs. WinUI 3 uses four-layer `acrylic-noise`, critically damped springs (83/167/250/333 ms), and color-only press feedback.
- **Zero-dependency TSX `nshm` install.** Root `nsh.json` exports `shadcn-nsh`, `shadcn-nsh/theme`, each theme, and every component. `nsh add github:aningdev/shadcn-nsh` runs with no npm packages and `selectTheme` switches built-in themes at run time. Copy-into-app (`npx shadcn-nsh init` / `add`) remains unchanged.

### Changed

- **Standardized components and tokens.** Radii settle on `radius-md`, `radius-lg`, and `radius-xl` (`radius` = `radius-md`). Themes emit `font-sans` and `font-mono`. Components follow a unified source layout, forward `class`/`classList`/`style`, read terminal metrics from the theme, fold `split-button` into `ButtonGroup`, use `env(safe-area-inset-*)` margins where applicable (`sheet`, `toast`, `sidebar`, `image-viewer`), and ship 39 built-in lucide-compatible `IconNode` paths.
- **NSH v0.7.2 alignment.** `Button` forwards `busy` to `nsh/base` `Button` for native assistive state; `TitleBar` wraps `nsh/base` `TitleBar` with `contentStyle` for inner row padding; `richEditorClasses` adds table interaction classes (`selectedCell`, `tableGrip`, `tableResizeHandle`, `tableDropIndicator`); `textViewLinkClasses` expands to `textViewClasses` (`link`, `tableGrid`).

### Breaking

- **Internal `*Look` and `*Sizes` helpers are private.** Single-component helpers are no longer exported (`buttonLook`, `iconButtonLook`, `fieldLook`, `choiceLook`, and `pressableLook` remain exported).
- **Shared primitives moved to `lib/`.** `fieldLook` / `field-*` live in `lib/field-look`; `choiceLook` / `choice-*` live in `lib/choice`. `Input`, `Checkbox`, and `TimeField` no longer re-export them.
- **`split-button` removed.** Use `ButtonGroup` + `Button` + `ButtonGroupSeparator`. Old `radius-control` / `radius-container` / `radius-modal` tokens have no aliases.

## v0.11.0 — 2026-11-26

### Added

- **Theme v5 & L1 `ThemeParadigm` (`expandParadigm`).** One TypeScript `base` (`nsh-gallery`) plus sparse `defineTheme()` overrides (`shadcn`, `solid-glass`, `apple`, `material`, `winui`) with unified `surface()`, `feedback`, `motion` springs/presets, pointer/touch `metrics`, 13 `control()` slots, L3 `material` / WGSL `effect` shaders (`liquid-glass`, `acrylic-noise`, `specular-rim`, `paper-grain`), and `<ThemeTransition>`. One-way export generates `theme.json`, `{light,dark}.tokens.json` (DTCG 2025.10), and `DESIGN.md`.
- **`AlertDialogContent` `input` (#122)** and **`Calendar` / `DatePicker` range preview (#326).** Added optional alert text input, `Pressable` `accessibilityHint`, NSH v0.7.1 baseline alignment, and dual docs publishing (`/` for latest `v*` tag, `/dev/` for `main`).

### Changed & Breaking

- **Renamed `default` theme to `nsh-gallery` (`theme-nsh-gallery`) (#360).**
- **Consolidated `packages/ui/lib`**, removed press ripples (`state.ripple`) and legacy `theme.json` keys (`sidebar-*`, `*-foreground`, `*-tint`, `chart-*`), and aligned Material, Apple, and WinUI control tokens/contrast.

## v0.10.0

- Added `plate` and `channel` surface roles, `muted` palette step, `capsule` group finish, semantic control tokens, and WCAG contrast / fill-separation checks.

## v0.9.0

- Standardized style roles across all themes, extracted `packages/ui/lib`, and expanded component coverage (including `TextView`, `RichEditor`, `DataTable`, `DockArea`, `DiffView`, `ColorPicker`, and `ImageViewer`).

## v0.8.0 — 0.8.1

- Added offline cache fallback and exit code `2` to `diff`, `@/` path alias setup in `init`, and NSH 0.6 alignment.

## v0.6.0 — 0.7.0

- Added `solid-glass` theme, runtime theme switching (`selectTheme`, `AppTheme`), `ButtonGroup`, conversation/trace/bubble components, and navigation containers.

## v0.3.0 — 0.5.0

- Unified component API vocabulary around shadcn's `variant` / `size` / `tone`, added runtime `theme` exports, input groups, and initial `registry:ui` components.
