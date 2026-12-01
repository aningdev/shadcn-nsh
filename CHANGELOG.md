# Changelog

## Unreleased

### Added

- **A tooltip takes a shortcut and rich rows (#566).** `TooltipContent` gains `shortcut`, a key shown muted beside the label (under it in a `rich` bubble), and `title` for a `rich` bubble's heading. The new `TooltipRow` draws an avatar or icon, its label and a muted note at the row's end, so a `rich` bubble needs no hand-styled `Text`s; the shortcut and the note take 72% of the inverse ink, quieter than the label.
- **`TextView` draws its streaming caret from a `streamingCaret` boolean, and `TextViewCaret` is the part (#565).** `streamingCaret` now takes `true`, which draws the library's pulsing brand caret at the end of the text, besides an element of your own; before the first word there is no text to hang it on, so draw `TextViewCaret` alone where the text will be. It takes every `nsh` view prop, and `class` goes after the look's.
- **`PageHeader` takes a live title (#570).** Its `title` is a `Live<string>`, like the other parts' live props, so a header whose title appears as the page scrolls passes `title={() => (offset() > 40 ? "Library" : "")}` instead of drawing the bar again. The `nav-stack` demo's large title and `nav-stack.md` use it.

### Changed

- **`navPageLook` and `itemLook` are private, as looks are (#570).** No app, demo or doc reads either: the demo puts `ItemDescription` at a row's end, a header that is not `PageHeader` is drawn from the theme's `header.headerStyle` roles, and `item.md` points a row the app draws itself at the parts. `item.tsx` no longer claims `nav-stack` wears its look.
- **`textViewClasses` and `textViewCaretClass` are private (#565).** The text view already merges its own classes by part, so spread nothing into `classes` to keep them; `streamingCaret` and `TextViewCaret` replace the caret's class.
- **A tooltip's text looks are private (#566).** `tooltipTextStyle()` and `tooltipNote()` were the bubble's own look, and the second drew exactly what the first did while the docs called it quieter. Both are gone from the exports: `TooltipContent`'s `shortcut` and `TooltipRow`'s `note` draw that type and ink, and an app that needs another look builds it from `surface("inverse").ink` and `font.size("detail")`.

### Removed

- `menubar`: removed (#549). It repeated `menu`, whose rows, submenus and popup it re-exported; put `Menu`s in a row for a bar of menus. The `controls.menubar` theme value is gone with it: a theme of your own drops the key.

### Fixed

- **The theme contract loses two keys nothing drew, and a slider knob takes its pressed height (#560).** `surfaces.channel` and `controls.slider.mark` are gone: no component read either, and WinUI's `slider.knob.dot` already drew the thumb's accent dot, so the two `mark` branches in `slider.tsx` never ran; a theme of your own drops both. `slider.knob.pressed` now scales each axis of the knob, so a non-uniform press (Apple's 37×24 to 49×32 on a touch screen) keeps its shape instead of taking the width's ratio for both. The base theme no longer states a `borderTop` / `borderBottom` equal to its `border`, which drew nothing, and the platform themes drop the lines that zeroed them, so a theme that changes only `border` draws no bevel. `docs/theme.md` names the platforms each system control runs on, says that only `UISwitch`'s on colour still comes from the theme, and the control-group and surface counts now match the schema.
- **`Switch` and `Tabs` use the shared system-control rule, and a vertical `Tabs` stays drawn (#559).** On iOS with the Apple theme a `Switch` keeps the system's switch only while every prop it is given is one a `UISwitch` can draw: `testID`, `ref`, `onLayout` and `tooltip` now reach a lone system switch, while a `sm` size, `invalid`, `hitSlop`, a hint, a state style or a track or thumb style falls back to the drawn switch (in a row those belong to the row, which keeps the system track). `TabsList` decides through the same whitelist: only a horizontal list on a platform that has a `SegmentedControl` (iOS) becomes one, so a theme that lists `android` keeps the drawn strip; a vertical list, `sm`, `line`, a label, a look override, or a trigger's count or own content keeps the drawn strip, and the `classList` pass-through that could never be non-empty is gone. A vertical `Tabs` lays its list out as a column with a plate across the selected tab and an underline at the start, and passes `orientation` to `nsh/base`, so Up and Down move between its tabs. `switch.md` and `tabs.md` list what falls back and which values stop applying, the gallery tests tell the two drawings apart and cover the fallbacks, the vertical list and its arrows, a theme switch and the row's own tick, and `time-field.md` loses a stale sentence.
- **Local checks run the guards, and a colour or theme name has one rule (#561).** `bun run check` now runs `test:unit`, so the UI guards, the API vocabulary test, the theme-id test and the lint self-tests fail before a PR instead of in CI. The colour rule lives once, in `check:ui`: components, `lib`, the demos and the theme reader, with `// color: <why>` on an exempt line (the per-file exemptions are gone). Both theme-id rules read the ids from `packages/theme/themes`, so `nsh-gallery` and a theme added later are covered. A new check keeps every component that imports `nsh/base` in `props.test-d.ts` or a listed N/A, and fills in `breadcrumb`, `data-table`, `terminal`, `title-bar`, `trace` and `nav-stack`. `check:demos` counts a value only on an axis attribute, an axis key, or the array a `.map` over the axis iterates.
- **The guard docs name the scripts that exist (#561).** `CONTRIBUTING` lists `check:palette` and `check:first-frame` with when to run them; `check:api`, the CLI build and the unit tests are in the `check` coverage; `official.ts` is named as the hand-written table and `components.generated.ts` as the generated one; the `scripts/` and `lib/` lists, the theme-id wording and the `registryDependencies` owner match the code; `theme:build --check` fails on generated files no theme builds any more.
- **A field's disabled state reaches its slider, toggle group and color picker, and a description reaches a select's trigger (#556).** `Slider` read `Field disabled` once, for its haptics only, so it still dragged and reported changes; it now takes the field's state, as `ToggleGroup` and `ColorPopover` do. A `SelectTrigger` puts the field's `FieldDescription` or `FieldError` in its `accessibilityDescribedBy`, and a `Combobox` takes an `id` its label can press to open the list. `FieldDescription` and `FieldError` now say which controls they reach: `nsh/base` gives `accessibilityDescribedBy` to `Input`, `Checkbox` and an `InputGroup`'s control only, so the other controls keep their names and get no description (`field.md` lists them, and `ToggleGroup`'s missing name).
- **A `DatePicker` and a `TimeField` on the system control follow their props, their `Field` and their value (#555).** On iOS with the Apple theme, a picker handed to `UIDatePicker` stays drawn when it is given something the system cannot express: any part of a `DatePicker` (`numberOfMonths`, `renderItem`, a popup style, …), not the few props it checked before; a `disabledMatcher` other than a bare `before` / `after` day; an explicit `hourCycle` or a second precision on a `TimeField`. A `before` / `after` matcher now reaches the system picker as its `min` / `max`, which it never did. Inside a `Field` the system picker is disabled with the field, a `Field` that turns invalid falls back to the drawn picker, and the field's `FieldLabel` names it without a `DatePickerTrigger`. Both decide where they are drawn, so toggling `invalid` or adding a prop at runtime switches the drawing. An uncontrolled `TimeField` keeps the time picked from the system picker when it switches to the drawn field and back: the shell owns the one value, and the drawn field is controlled by it. `precision="minute"` stays with the system, and `TimeField` and `DatePickerTrigger` take an `id` for `Label htmlFor` and `FieldLabel`. The shared rule now lives in `lib/system-props`; Switch and Tabs move to it in a follow-up.
- **The showcase's scenes fill the demo pane on a wide window (#552).** A page grew to 880 points at most, so a 1440-point window left about 160 points empty on each side; it now grows to 1200 and centers past that. The Canvas and Shader pages are centered too, the List grid takes as many columns as its box fits, and layouts that size to the pane read its measured width, so a hidden sidebar is counted. The List and WebView scenes take the window's height instead of a fixed one.
- **A date picker's popup is as wide as its calendar, and a day's corner is the theme's (#543).** On the desktops `nsh/base` gave the popup the trigger's width as its least, so a wide trigger left an empty strip beside the days and the time row's hairline stopped short of the popup's edge. The popup now takes its calendar's width, as shadcn/ui's `w-auto` popover does; the touch sheet is unchanged. A calendar's days now take the new `controls.choice.cell` corner: Apple, Material and WinUI draw discs (`"full"`), as their own calendars do, and a range's band rounds to the same half-disc at a week's ends; NSH Gallery, shadcn/ui and Solid Glass keep the control corner. A theme of your own that does not extend a built-in one must add `choice.cell`.
- **A field's text starts where the writing direction does (#544).** Under `direction: "rtl"` an `Input`, an `InputGroupInput` and every field on the shared field look typed from the left, against the addons and labels that had already turned round. The field text now aligns to `start`. The InputGroup page also gains shadcn/ui's remaining uses (align, icon, text, button, key hint, dropdown, spinner, a code-editor textarea, a custom control, RTL) and, with the Input page, says when a multiline `Input` is enough and when a group is needed.
- **A toast follows the light or dark scheme in the shadcn/ui and Material themes (#547).** A toast was drawn on the `inverse` surface, which those two themes reverse (`foreground` in shadcn/ui, inverse-surface in Material), so it was dark in light mode and light in dark mode. It now takes the `overlay` surface, a popover's, as Sonner draws it; `inverse` is left to tooltips.
- **A combobox's chips are flat tags, as shadcn/ui draws them (#541).** They were raised capsule pills, the `raised` surface's border and shadow 26 points tall in a 32-point field, so they read as a row of buttons. A chip is now a badge inside the field: 20 points tall (28 on a touch screen) in the badge label's size and weight, with a remove mark at half strength until hovered. Its corner, ground and edge come from the new `controls.badge.field`: NSH Gallery and WinUI the control corner on `muted`, shadcn/ui a 6-point corner on `muted`, Apple a capsule on `muted`, Material an outlined input chip with an 8-point corner, since its field ground is `muted`.
- **A switch knob no longer stretches under a press, so a toggle is one glide (#539).** The Apple and WinUI knobs widened toward the track's centre while pressed; on a desktop the press ended before the new value arrived, so the knob sprang back to its end and then turned round — a stall, plainest in the Apple theme. Their `switch.knob.pressed` is now `"same"`, and the widening press (`stretch`) is gone from the contract: a pressed size that differs grows the knob about its centre (`expand`).
- **A surface's differing edge side is an inset line, so corners stay whole (#537).** WinUI's button bevel, accent button and inset well stated a `borderTop` / `borderBottom` in another color, which resolved to per-side border colors, and NSH draws no corner arc where two sides differ in color. A surface now states one `borderColor`, and a top or bottom stroke that differs is a 1-point inset line along that side, merged with the surface's own shadow. Buttons, button-style triggers and their hover and press keep the bevel on the same side; the themes' values are unchanged.
- **The WinUI slider thumb is WinUI's 22-point disc (#535).** WinUI 3 draws its thumb disc 22 across, edge included (an 18 slot whose border overhangs it by 2), and ours was 20. The WinUI knob is now 20 with its 1-point edge outside, 22 in all (28 on a touch screen), so the ring around the 12-point dot is as wide as WinUI's.
- **The WinUI checked radio dot carries its glyph border (#533).** WinUI draws a 1-point translucent stroke inside the checked dot (`CircleElevationBorderBrush`), which our dot lacked, so it looked a size larger than WinUI's though both are 12. Themes can now set `controls.choice.markEdge`, a 1-point stroke inside the dot in one color. WinUI uses ControlStrokeColorDefault, the color its slider knob edge takes. A theme that sets none draws no stroke.
- **Text fields rest on the theme's `controls.field.ground` (#525).** `field.shade` laid the whole `inset` surface under a resting field, so its fill covered the stated ground in every theme but WinUI. Like `button.shade` and `choice.shade`, it now lends only the surface's shadow. Fields, select and combobox triggers and OTP cells now show their stated ground: shadcn/ui `background` / `input/30`, Apple `card` / `surface`, Material `muted`, NSH Gallery `card` / `background`, and Solid Glass its translucent white. Before, each showed its `inset` fill.
- **The showcase's done split button keeps its strength, and its menu half closes the capsule on a phone (#527).** Once merged, both halves were dimmed as disabled, which washed out the success tint. They now stay at full strength and still read as disabled. On a touch screen the menu half is square, so Apple's capsule end no longer draws a flat edge.
- **A field's edge color set in `style` reaches its bottom edge (#529).** When all sides share one color, a field's resting edge now states only `borderColor`. Before, a separate `borderBottomColor` kept the input color, so an `InputGroup` or `Input` with `style={{ borderColor }}` showed a gray line along its bottom, as the showcase's chat composer did on Apple. Themes whose underline differs from the sides keep their bottom color.
- **WinUI text fields keep whole corners (#531).** A field with drawn sides and a bottom line in another color (WinUI's TextBox) gave each side its own border color, and NSH draws no corner arc where two sides differ in color, so the corners looked broken. The edge is now one color all round, and the bottom line, 1 point at rest and the 2-point accent with the keys, is an inset shadow inside it. This applies to `Input`, `Textarea`, `NumberInput`, `InputGroup`, select and combobox triggers, a list's search, `Editor` and `Terminal`. Fields styled by class (`OtpInput` cells, a calendar's time field) can't draw an inset line: on WinUI their whole edge takes the accent with the keys. Before, they took the raw bottom color as a class name.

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
