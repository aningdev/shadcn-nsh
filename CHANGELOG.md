# Changelog

## Unreleased

### Changed

- **Presses read clearly in the NSH Gallery theme and the default feel.** A button sinks to 0.97 and a compact control to 0.95 over 180ms on the new `soft-settle` curve (`cubic-bezier(0.22, 1, 0.36, 1)`), the NSH design guide's values. A theme sets it with `motion.presets.press.timing`, falling back to `motion.state`; shadcn (flat), Apple (spring), Material and WinUI are unchanged.
- **Tab counts are plain numbers.** A `TabsTrigger`'s `count` is drawn as muted tabular digits after
  the label, without the capsule fill, edge or padding; `countClass` still restyles it.
- **A tab's count is the app's own `Badge`.** `TabsTrigger` and `TabTitle` drop `count` and
  `countClass`: a trigger's words are its label and the elements after them follow it in the
  title's row, so `<TabsTrigger value="inbox">Inbox<Badge size="sm">12</Badge></TabsTrigger>`
  draws the count with the badge the app picks (its tone, variant and size), and a `TabTitle`'s
  children follow its label the same way. Move each `count={n}` to a `Badge` after the label.
- **A surface has one entry per host.** Anchored popups and touch sheets take a style only: `popupSurface()` returns the popup's `ViewStyle`, a touch Menu list uses `surface("modal", { host: "popup" }).style`, and no host spreads material props any more (those wait on nsh#6124). `cardSurface()` is the one card face — `Card`, `Alert`, `Attachment`, `Table` and `Tree` read it, with `elevation: false` where a box clips it; Plot's tooltip reads `hint`, the Editor's find bar draws without elevation, and ImageViewer's close button reads `glass`. Hand-written card/popover fills and blur filters are gone; only rings and washes keep a colour read, with a comment.
- **A menu's check and radio rows close the menu when chosen**, as every other row does and as the
  platforms' menus do. `MenuCheckboxItem` and `MenuRadioItem` (and their `ContextMenu`, `Menubar`
  and `DropdownMenu` forms) used to stay open; `closeOnSelect={false}` still keeps a row's menu up.
- **`DiffHunkActions` are icon buttons only.** Revert and Keep draw their icons (undo, check), named
  for screen readers as before; `iconOnly` is gone. The backing is the row the actions sit on:
  `tone` becomes `row` (`"added"`, `"deleted"` or unset), and `diffHunkTone` becomes `diffHunkRow`.

### Added

- **`Toggle` takes `defaultPressed` for uncontrolled use.** `pressed` still wins when given.
- **Buttons stay pending through an async `onPress`.** `Button`, `IconButton` and `RoundButton`
  return a Promise from `onPress` (or a component wrapping one) and show the pending state —
  spinner, busy, no second press — until it settles; rejection ends the wait without an error look,
  and an explicit `pending` prop wins. `AlertDialog`'s `onAction` may return a Promise: the root
  stays open until it settles, resolving closes it, and rejection leaves it open (the box is not
  shown again until the dialog is reopened).
- **`Listbox` walks by typeahead and pages, and takes `deselectable`, `readOnly` and `loop`.**
  Typing jumps to a row whose title starts with the text (case-insensitively, skipping disabled
  rows, resetting after a pause), Page Up and Page Down move ten rows, `deselectable` lets a single
  list clear its chosen row to `null`, `readOnly` keeps focus and highlight movement without
  changing the value, and `loop` defaults to `true` so the arrows wrap while Shift ranges stop at
  the ends.
- **List rows share one group and one divider.** `lib/rows`' `RowGroup`, `listRow` and
  `RowDivider` now light a row on hover, press or keyboard focus and hide the hairlines directly
  above and below it, so the row's fill takes their place; an app's own `lit` state (selected,
  active) does the same. The examples, showcase and gallery use that group instead of each
  keeping a local row and divider copy.
- **`Progress` takes a heading row with `ProgressLabel` and `ProgressValue`.** The label sits at the start and the value at the end above the rail; `ProgressValue` reads the bar's value, prints `—` while indeterminate, and takes `format` for a custom readout.
- **`Rating` takes a `tone`.** The filled stars are in the page's ink by default; `tone="primary"`
  draws them in the accent as ink, and a status tone (`warning` for a review's gold stars,
  `success`, `info`, `destructive`) in its ink.

### Fixed

- **A sidebar follows the app's light/dark scheme.** `ThemedSurface` now re-reads its surface on an appearance or theme change instead of keeping its first look, and on Windows the window-level `chrome` surface draws its opaque fill rather than a CSS blur over the window background.
- **Tab labels update when their text changes**, including when an app switches language.
- **Popup list rows keep a trailing note at the popup's trailing edge, and Windows popups no longer jump on open.** A hidden check slot no longer reserves space after the note, and popup entrances on Windows fade and slide without scaling the card's window.
- **Popups on Windows are opaque with one edge.** Menus, popovers, pickers and tooltips draw their solid fill there instead of an unblurred see-through one, and the WinUI theme's flyouts, dialogs and tooltips drop the top sheen that doubled their edge.
- **Expanding an accordion item or collapsible no longer hides the dividers around it**, and a pointer press no longer lights a list row's divider until the keyboard focuses it.
- **A string label that changes with a signal stays live.** Labels and components that read a string child once in their body — `SegmentedControlItem`, `RadioGroupItem`, `Checkbox`, `Label`, `ProgressLabel`, `ProgressStep`, `Toggle`, `FieldSeparator`, `FieldError`, `Dialog` and `Sheet` titles, descriptions and bodies, `Card`, `PopIn`, `HoverCard`, `PressStretchContent`, `SplitView` columns, `ContextMenuTrigger`, `MessageAvatar`, `ToolbarOverflow` extras and `DatePickerContent` — now update their visible text and accessible name when the child changes instead of keeping the first value.
- **A read-only or disabled `InputGroup` no longer clears on Escape or through `InputClear`.** The clear button is hidden and clearing does nothing; Escape-clear is also skipped while IME composition is in progress.
- **A `CheckboxGroup` parent toggles only enabled boxes.** Disabled boxes keep their state, and the parent's checked and indeterminate state follows enabled boxes only.
- **Toast swipes follow the toaster's edge, pause while focused, and name the region "Notifications".** Start-side (top) toasts dismiss upward and end-side (bottom) toasts downward, opposite swipes are ignored, keyboard focus inside a toast pauses its timer, and every stack is a labelled notifications region.
- **`Tabs` selects another tab when the selected trigger leaves.** The next enabled trigger is chosen, or the previous enabled one when none follows, reporting `details.reason === "itemRemoved"`; a controlled `Tabs` receives only the proposed value.
- **A `DiffView`'s change actions stay 20-point squares on a touch screen.** The button's touch height no longer stretches them into tall, narrow pills.
- **Change details report the real reason and input source where the library knows them.** Accordion trigger activations report `"triggerPress"`, typing in `Input` reports `"inputChange"`, and own press/key handlers across `Select`, `Combobox`, `Listbox`, `RadioGroup`, `Switch`, dialogs, sheets, menus, popovers, tooltips, collapsible, trace, split-view, date-picker, password input and file input pass the cause and `"keyboard"`/`"pointer"` source. Changes only `nsh/base` knows and does not tell (tree, number and OTP input, typing an input field, and some base-reported changes) keep `"none"` instead of guessing.
- **A popup on Apple or Windows blurs in CSS instead of expecting a native panel material.** `nsh/base` popup panels take only `popupStyle`, so `surface(role, { host: "popup" })` now resolves `glassMode` to CSS blur on iOS, macOS, Windows and the web (opaque on Android, Linux and nested glass); the dead native popup material path is gone. Menus, popovers, context menus, select lists, plot tooltips and sheets pass the popup host.
- **A touch menu sheet and a bottom sheet share one top band.** The menu sheet grows a grabber pill centered in a band that clears the modal corners, with the same space above the first row; a sheet's top band pads the same way above its own grabber.
- **A `primary` `SwipeAction` spells its word in the page color.** Its fill is `primary-ink`, so
  the word is white over a light page, as on the other tones, instead of `primary-foreground`, which
  was dark on the NSH Gallery theme's dark green.
- **A neutral `Badge` reads in a well.** Its fill is a wash of `muted-foreground`, like the other
  tones' tints, instead of the `muted` block, which vanished on a muted surface; `toneTint("neutral")`
  is that wash too, and the word is the text color.
- **A page header's back button draws its chevron in the button's own ink.** `NavPage`'s back
  button on the desktops and the web is an `IconButton icon={ChevronLeft}`, so the glyph takes the
  ghost button's ink, as every other icon button does, instead of the header's accent tint.
- **nsh-gallery: popup options, slider/progress fills and field hover edges match the official gallery.** Select, Combobox and Command rows take the brand-tint option wash and `primary-ink` 30% edge (persistent lists keep their neutral highlight, menus stay grey); slider ranges and progress bars use the official accent fill gradient, edge and inner highlight; hovered fields draw the official faint edge. Themes keep their previous looks through the new `list.option`, `fill` and `field.hover.edge` slots.
- **A breadcrumb's steps are regular weight.** `BreadcrumbLink` labels take the body weight instead of medium, as shadcn/ui and the NSH gallery draw them.
- **nsh-gallery: a primary button's edge is the official one.** `surfaces.primary` takes the
  gallery's accent-finish border (light `#8cba22`, dark `#b0d956`) instead of the ink accent, so
  primary buttons and checked choices no longer wear a dark outline. The examples, showcase and
  app template draw the accent as ink (text, icons, lines, carets, focus edges) with `primary-ink`
  and keep `primary` for fills.
- **Pagination's current page is lit as a primary button again**, as in the NSH gallery: the
  current page is where the reader is, not a value picked from a list, so it no longer takes the
  list's selected tint.
- **A side sheet on the window-controls side sits below a hidden title bar.** On macOS a left
  sheet's frame (on Windows the right sheet's) starts below the bar with its outer top corner
  rounded and content padding back to normal; the other side and top/bottom sheets keep their
  placement, and sheet content pads by the safe-area insets on every edge it touches.

### Breaking

- **`ListboxChangeReason` is `"itemPress" | "listNavigation"`.** Space and Return now report
  `"itemPress"`, as a press does (Shift included), while automatic activation, Shift ranges and
  Ctrl/Cmd+A report `"listNavigation"`; the old `"keyboard"` reason is gone.
- **`AccordionTrigger` and `CollapsibleTrigger` no longer take `first`.** The row's `RowGroup` now
  decides where a divider shows: an accordion joins its items in one group, and a collapsible
  trigger draws one only when it sits in a group after another row (a type error now). Wrap
  standalone triggers that share a surface in `RowGroup`.
- **Removed `meter`: use `progress` and pass `tone` from the value's range.**
- **Self-drawn glass, refraction, grain and textures are removed; surfaces are CSS, opaque fills and optional `glass`.** The theme library no longer ships the `vibrancy/*`, `liquid-glass/*`, `fluent-acrylic/*`, `fluent-mica/*` or decorative (`clear`, `frosted`, `liquid`, `satin`, `smoked`, `amber`, `pearl`, `obsidian`, `chrome-metal`, `aluminium`) presets, the `optics`, `grain`, `texture` and `backdrop.exact` channels, or any per-surface shader. The `MaterialLayer`, `BackdropLayer`/`backdropLayerStyle`, `ThemedSurface`'s `material` prop, `paradigm.material`/`FOUNDATIONS`, `LENS_BUDGET`/`useLensSlot` and the surface shader uniforms are gone (type errors now). `feedback.press.light` is gone too. The `solid-glass` theme is deleted. The theme-switch transition shaders and `press-stretch` remain.

- **Surfaces declare an opaque fill and an optional `glass` level; `MaterialSpec`, the `system/*` presets and `fallbackOpacity` are removed.** Every `surfaces.<role>.background` must be opaque (`alpha >= 0.999`). A glass surface writes `glass: { level: "thin" | "regular" | "thick" | "clear", tint? }` only on `chrome`, `overlay`, `modal`, `hint` and `glass` (`clear` only on `glass`). The runtime resolves glass once through the pure `glassMode(platformOs, host, nested)` table — native platforms (iOS/macOS backdrops and 26+ `glassEffect`; Windows popup `backdrop`) → CSS blur on Web and Windows views → opaque on Android, Linux, `slot` hosts and nested glass — with `surface(role, { host, nested })` defaulting to a view. `MaterialSpec`, `MaterialPresetId`, `MaterialNative`, `resolveMaterial`, `backdropAvailable`, `nestedSurface` and `isMaterialSurface` are gone; `surfaceIsTranslucent` follows the resolved mode and `SurfaceFrame` draws inner glass opaque. Glass text must reach 4.5:1 on the tint over black and white with no blur exemption; `check:theme` checks it. Host wiring for popups and slots is the next milestone (`surface(role)` keeps the `view` host for now).

  | Removed                                                                                                    | Replacement                                                                                               |
  | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
  | `material: "system/sidebar"` on `chrome`                                                                   | `glass: { level: "regular" }` (opaque fill stays)                                                         |
  | `material: "system/menu"` on `overlay`                                                                     | `glass: { level: "regular" }`                                                                             |
  | `material: "system/sheet"` on `modal`                                                                      | `glass: { level: "thick" }`                                                                               |
  | `material: "system/tooltip"` on `hint`                                                                     | `glass: { level: "regular" }`                                                                             |
  | `material: "system/glass"` on `glass`                                                                      | `glass: { level: "regular" }`, or `clear` for media controls                                              |
  | `material: "system/header"` on `raised`                                                                    | no glass; opaque fill                                                                                     |
  | `MaterialSpec` `fill` / `tintAlpha` / `backdrop` / `edge` / `sheen` / `ink` / `fallbackOpacity` / `native` | `background` (opaque), `glass`, `border`/`edge`, `sheen`, `ink`; platform fallback comes from `glassMode` |
  | hand-written `backdropFilter` on a theme surface                                                           | `glass` on an allowed role; no blur elsewhere                                                             |
  | `resolveMaterial(...)`, `MaterialPresetId`, `MaterialSpec`, `MaterialNative`                               | `glassMode(...)`, `GLASS_LEVEL`, `GlassSpec`                                                              |
  | `nestedSurface` / `isMaterialSurface`                                                                      | `SurfaceFrame` tracks outer glass and calls `surface(role, { nested: true })`                             |

  Bare translucency that used to hide behind a removed blur is fixed to match the old look as an opaque surface or a checked glass: WinUI control fills (`ControlFillColorDefault`), shadcn dark field and tabs indicator, Apple tabs track, nsh-gallery/shadcn glass fills, and `ImageViewer`'s alpha-0.16 overlay over photos.

- **An accordion or collapsible title is regular weight, as in the NSH gallery.** `AccordionTrigger` and `CollapsibleTrigger` given a string draw it at the body weight instead of semibold, and `RowLabel` loses `strong` (a type error now): a row that must lead others sets its own weight with `class="font-semibold"` on a `Text` of its own.

- **`popupSurface` returns only the popup's style.** The popup host takes a style object (CSS blur
  where the platform supports it); it has no channel for platform material props, which wait on
  nsh#6124. `elevation: false` still draws no shadow and no elevation. `hostMaterial` remains the
  entry for real view hosts, where platform props travel with the look.

- **`TableRow` and `CarouselDot` keep no chosen state.** `TableRow`'s `selected` is gone — a type
  error now, not a silent no-op: selection belongs to `DataTable`, whose `selection` is heard as
  selected and painted by the look's `rowSelected` fill, so a static row the app calls out takes its
  own `class` (`<TableRow class="bg-muted/60">`). `CarouselDot`'s `selected` is gone too: `nsh/base`
  marks a `CarouselPaginationItem` selected while its slide shows, and the dot follows it through
  `group-selected:`, so no index travels down to a dot. The look of both is otherwise unchanged, and
  the table and carousel examples and gallery fixtures no longer pass either prop.
- **`Item` is layout only — `selected` is gone.** A type error now, not a silent no-op: `Item` no
  longer paints a list highlight or reports `selected`; a chosen row is a `ListboxItem` in a
  `Listbox` (which now carries the chosen fill itself), and a pressable row wraps its parts in
  `Pressable` or uses `listRow`. `ItemTitle` still takes the chosen ink from the owning
  `ListboxItem`. `Listbox` gains `activation="automatic"` for a single-select source list whose
  arrow keys, Home and End choose the row they move to; the default `"manual"` is unchanged.
- **A `ColorPicker` holds its color and format, and its parts read them.** `ColorPicker` is the root
  now: `value` / `defaultValue` for the color, `format` / `defaultFormat` for how it is written,
  `disabled`, and `onValueChange` / `onValueCommit` / `onFormatChange` reporting `{ value, formatted }`
  and the format. `ColorPanel` takes `name`, `alpha` and `swatches` alone and `ColorFields` `name`
  and `alpha`: `value`, `format` and `onFormatChange` on them are gone — a type error now, not a
  silent no-op — because two copies of the color drift. `ColorCopy` loses `text` and copies
  `formatColor(value, format)`. A part outside a `ColorPicker` throws `ColorPicker parts must be used
  within <ColorPicker>` instead of drawing a color nothing reads (#949).
- **`SystemSwitch` takes the props it honors, not every `Switch` prop.** Its type said `SwitchProps`
  while the platform's switch dropped `children`, `size`, `invalid`, `trackClass`, `trackStyle`,
  `thumbClass`, `thumbStyle`, `hitSlop`, `checkedStyle`, `focusVisibleStyle` and `disabledStyle`, so
  a screen that compiled on a desktop drew a different switch on a phone. It declares `checked`,
  `defaultChecked`, `onCheckedChange(checked, details)`, `disabled`, `accessibilityLabel` and the
  host props, plus the drawn switch's `size`, `invalid`, `id`, `accessibilityHint` and
  `accessibilityDescribedBy`. A switch draws no label of its own: the words are a `FieldLabel` beside
  it, on every platform (#949).

- **An `AttachmentMedia` takes the file's `icon`, and the attachment draws it.** `variant` is gone
  (`"icon"` and `"image"` painted the same square) — a type error now, not a silent no-op: a media
  is the file's glyph, `icon={FileText}`, drawn at the frame's size in the muted ink — 16 points in
  a `default` or an `sm` frame, 14 in an `xs` one, 24 in a standing one — as a spinner while the
  file uploads, or the picture itself as its children. `attachmentGlyph` leaves the module with it:
  an app passes the icon and the frame says how large it is. An app that drew the glyph itself —
  `<AttachmentMedia><Icon icon={FileText} size={attachmentGlyph("default", "horizontal")} …/></AttachmentMedia>`
  — writes `<AttachmentMedia icon={FileText} />`, and one whose media showed a `Spinner` drops it
  for `icon` and `state="uploading"`.
- **An `AttachmentTrigger` is named and acts.** `accessibilityLabel` and `onPress` are required — a
  type error now, not a nameless button: it is a pressable over the whole frame, so one with
  neither a name nor a press was announced as a button that did nothing.
- **A `MessageScroller` is its own root.** `MessageScrollerProvider` and `useMessageScroller` are gone: one `MessageScroller` wraps the frame and the `MessageScrollerViewport` it scrolls, and what the hook gave is a part or a prop, never a hook the app calls — `MessageScrollerButton` (the control back to an end, `direction` naming which, an `indicator` for what arrives while the reader is away), `scrollToEnd` / `scrollToStart` / `scrollToMessage` on the root's new `ref`, and the root's `scrollPosition`, `onScrollPositionChange`, `defaultScrollPosition` and `autoScroll`. A `MessageScrollerButton` fades away while there is nowhere to go that way — no press point and no Tab stop — and names itself ("Scroll to end") for screen readers; the root's state is the only source, so nothing has to be passed down by hand.

- **A turn that acts is a part, not `onPress`.** `BubbleContent` and `TraceLine` no longer take `onPress` (a type error now, not a silent no-op). A quick reply is a `BubbleButton` with an `accessibilityLabel`, a turn that goes somewhere a `BubbleLink`; a step that runs something is a `TraceButton`, one that opens a source a `TraceLink`. Both wear the frame and the ink of the part they replace, and `BubbleContent`'s tail is a `tail` prop on all three rather than a `style` per app. `BubbleReactions` is a group and no longer takes a `role`; its `accessibilityLabel` is now required.
- **A dialog is a card or a page the system shows; a panel that rests is a `Sheet`.** `DialogContent`
  loses `presentation`, and with it the heights a sheet rests at and the drag that closed it —
  `detents`, `detent`, `defaultDetent`, `onDetentChange`, `largestUndimmedDetent`, `grabber` and
  `closeOnSwipe` are a type error now, not a silent no-op, and `Sheet` is where they live. A page is
  `systemPresentation="fullScreen"` and needs none of them.
  `dialogPage()` is gone: a page's look — it fills the window, no edge, no corners, the page's fill
  — is the shell's, worn by the page frame `DialogContent` draws when the system presents it, so an
  app passes nothing to dress it. `class` and `style` on `DialogContent` stay on the card, and the
  new `boxStyle` places and sizes the box around it, so `maxWidth`, `margin` and `flex` move there
  from `style`; on a page they go over the page's look. `DialogHeader` and `DialogFooter` register
  with `DialogContent`, which draws them above and below the scrolling body, and a `DialogHeader`
  takes an `action` at its trailing edge.

- **A `Sheet`'s footer is a part.** `footer`, `footerClass` and `footerStyle` leave `SheetContent`:
  a `SheetFooter` given as a child stays at the visible panel's bottom at every detent, as a
  `SheetHeader` already stayed at its top. `bodyClass` goes with them — `class` and `style` on
  `SheetContent` are the panel's own, over the look's, and `popupClass` and `popupStyle` are gone.

- **An alert dialog is an alert.** `AlertDialogContent` loses `presentation`, `closeOnEscape` and
  `closeOnBackdropPress`: every alert waits for one of its actions, and neither Escape nor a press
  outside dismisses it. A confirmation that can be dismissed is a `Dialog` with `role="alertdialog"`
  — a card of the app's own — and an action sheet is a `Sheet` with `side="bottom"`.
  `AlertDialogContent` keeps `input` and its parts, which register the title, the message and the
  buttons.

- **A `SplitViewTrigger` takes no columns.** `columnVisibility`, `onColumnVisibilityChange` and
  `onPress` are gone — a type error now, not a silent no-op: the button reads and writes the split
  around it, and the change comes back through the split's `onColumnVisibilityChange`. The locale
  keys `ui.splitView.hideSidebar` and `ui.splitView.showSidebar` become one `ui.splitView.sidebar`.

- **`AccordionTrigger` has no `disabled` of its own.** A row that cannot open is
  `<AccordionItem disabled>`; the trigger keeps the item's expanded state, takes no presses, and
  still wears the look's fade. An app that put `disabled` on the trigger moves it to the item.
- **A choice owns its value, and a group owns its radios.** `Checkbox`, `RadioGroup` and `Switch` follow `nsh/base`: a control with no `checked` keeps its own value, starting from `defaultChecked`, and a group reports the one value it holds through `onValueChange(value, details)`. A `RadioGroupItem` now carries its `value` and no longer takes `onCheckedChange`; its `checked` is read from the group around it (a lone radio, with no group, still takes `checked`). What a part reports is the value rather than the change: `Checkbox`'s `checked` is a `boolean` with no `null`, `onCheckedChange` and the groups' `onValueChange` hand back the new value, and `details.reason` reads `"itemPress"` for a press on the row or its label and `"none"` when only `nsh/base` reported the change — the camelCase spelling `RadioGroupItem` already used. Select-all stops being written by hand: a `CheckboxGroup`'s `parent` box stands for `allValues`, checked when all of them are chosen, a dash while some are, and a press chooses all of them or none (#925).

- **`Popover` no longer opens on hover; a hover card is a `HoverCard`.** `openOnHover`, `openDelay`
  and `closeDelay` are gone from `Popover` — a type error now, not a silent mode — and the hover
  branch it swapped in is deleted: `closeOnEscape`, `closeOnPressOutside`, `onCancel` and the
  trigger's press back were dropped there, so the same panel behaved two ways. A panel the pointer
  opens is `HoverCard` (below), with the same look and its own delays; a press-opened panel stays
  `Popover`. No alias is kept.
- **`Progress` loses `marker`, and a limit is a `Meter`.** The marker stood a hairline at a percentage of the bar, but a limit is a reading on a scale rather than work done — a disk at 92 % of 256 GB, a battery at 12 % — so it is a `Meter` now, with `low`, `high` and `optimum` deciding whether the reading is good, fair or bad, the bar and the value toned to it, and `MeterLabel` / `MeterValue` above the bar. `Progress`'s `marker` prop and the `controls.progress.markerWidth` slot behind its hairline are gone; a theme that still states `markerWidth` ignores the line, so delete it.

- **`ALERT_ICON` and `EMPTY_ICON` are gone: `Alert` and `EmptyMedia` take the `icon`.** The two sizes were the app's to pass to an `Icon`, which also made the app paint the icon's ink; from outside, an icon drawn with `Alert`'s tone or in `EmptyMedia`'s square is the component's own content. `Alert` takes `icon` and draws it at 16 points in the notice's ink (the danger tone under `variant="destructive"`) in a leading column, and `EmptyMedia` takes it at the variant's size and ink — 24 points in the page's ink in the `icon` square, 32 in the muted ink on `default`. Both write a lucide `IconNode` or an image source. `ALERT_ICON` and `EMPTY_ICON` leave `lib/icons`, and no icon helps in the terminal, where neither notice draws one.

- **`ToolbarButton` is `ToolbarItem`.** The part was never a button: it wraps any tool — a `Button`, a `Toggle`, a `Link`, a menu or popover trigger — so a bar can measure it and fold it into `ToolbarOverflow`. `ToolbarItem` says that, and the name no longer reads as a button that joins a toolbar, which is what UI SDK's `ToolbarButton` is. `ToolbarButtonProps` is `ToolbarItemProps`. No alias is kept: write `ToolbarItem` and `ToolbarItemProps`.

- **An `Input` reports through `onValueChange`, and its clear is a part.** `Input`, `InputGroupInput` and `InputGroupTextarea` take `value` / `defaultValue` with `onValueChange(value, details)` and no longer take `onChange` (a type error now, not a silent no-op): typing reports `reason: "none"`, since `nsh/base` commits it. `InputClear` is the clear button, in an `InputGroupAddon`: it shows while the group's control has text, and a press empties it with `reason: "clearPress"` and puts the keys back in the control. While a group holds one, Escape in a filled control clears it once with `reason: "escapeKey"`; a group without one leaves Escape to the app. The app no longer draws the clear button or writes its `"Clear"` label itself.

- **The value controls report through `onValueChange`, and say why.** `Select`, `Combobox`,
  `Slider`, `Calendar`, `DatePicker`, `TimeField`, `NumberInput` and `OtpInput` take `value` (or
  `defaultValue`, which they keep themselves) and `onValueChange(value, details)`; `onChange` is
  gone, and so is `Slider`'s `onChangeEnd` — a type error now, not a silent no-op. `Slider` reports
  the end of a gesture through `onValueCommit`, and hands back the shape the app gave (`number` or
  `[number, number]`), as `onValueChange` does. `details.reason` names how a change came about where
  this layer commits it: `itemPress` and `clearPress` on `Select`; `itemPress`, `clearPress` and
  `removePress` on `Combobox` (a chip's remove taking a value); `itemPress`, `clearPress` and
  `rangeDiscarded` on `DatePicker` (a half range going back to the last complete value as the popup
  closes). Where `nsh/base` commits the change itself it reports no reason, so `Slider`, `Calendar`,
  `TimeField`, `NumberInput` and `OtpInput` say `"none"` — pending an upstream reason, not a
  placeholder for one this layer could invent. `SelectContent`'s list is named by
  `listAccessibilityLabel` (`accessibilityLabel` there was the list's name, which read as the
  field's). `SliderValue` stays the value part; the value type it reads, and `Slider`'s generic, is
  `SliderNumbers`.

- **A `Button` acts once; a button that stays chosen is a `Toggle`.** `Button`, `IconButton`, `RoundButton` and `Pressable` no longer take `selected` or `selectedStyle` (a type error now, not a silent no-op), and the look lost everything that followed it: the filled face, the `selected:` ink classes, the chosen glyph tint, `buttonStyles.selectedStyle` / `iconButtonStyles.selectedStyle`, and `buttonMaterial`'s `selected` argument. A press that keeps a mode on — pin, star, bold, link, a panel shown — is a `Toggle` with `pressed` and `onPressedChange`: `icon` for an icon-only one, `variant="outline"` where it sat on a secondary face, and `ToggleGroup` (`inset={false}` inside a `Toolbar`) for one of many, as a sheet's side or a price is. A button that opens a popup keeps telling screen readers with `expanded`; one that reports transient feedback ("Copied") swaps its icon or label. The theme loses `feedback.selected` too — `selectedFaceOpacity` and `selectedDestructiveTint` with it, and the two `feedback.selected.*` rows of `docs/theme-values.md` — since no look is chosen any more: a toggle's on fill is `control("button").pressed`.
- **`media` and `on-media` are constants, not theme tokens.** `MEDIA_GROUND` (`oklch(0.1869 0.0151 266.766)`) and `MEDIA_INK` (`oklch(1 0 0)`) replace the theme's `media` / `on-media` values. `theme.json` no longer carries either key, and neither has a Tailwind class: `colors.media` / `colors.onMedia` are gone, and components and apps read `MEDIA_GROUND` / `MEDIA_INK` from `@shadcn-nsh/theme`. `Plot`'s labels over a dark cell now take the page's own ink — `data-dark:text-background` in light, `dark:data-dark:text-foreground` in dark — instead of `text-on-media`. A theme that still states `media` or `on-media` in `tokens.fixed` ignores the line; delete it.
- **The four status `-foreground` keys are gone.** `destructive-foreground`, `info-foreground`, `success-foreground` and `warning-foreground` were emitted for a solid status fill that no component paints: `Badge`, `Button`, `Alert`, `Toast` and the rest draw a status as a tint of the tone with the tone's own ink. shadcn/ui and NSH's `theme()` do not have these keys either. `theme.json` now carries 27 colors per appearance instead of 31 (18 core, 4 paired inks, 5 chart series), and the compiler no longer picks an ink for a status fill. `colors.infoForeground` / `successForeground` / `warningForeground` / `destructiveForeground` are gone, `pairedInk()` accepts only `secondary` and `accent`, and the `text-*-foreground` classes are gone. A status face stays `toneTint` + `toneColor`; a theme that states one of these keys ignores the line, so delete it. If a solid status face is added later, it brings `toneForeground()` and the four keys back together.
- **A change's `details` can refuse it: `details.cancel()`.** `ChangeDetails` gained `cancel()`, and `createControllable` / `createOpenState` now report a change **before** committing it: a callback that calls `details.cancel()` leaves the value where it was. `setValue` / `setOpen` return whether the value was written (a controlled value never is), and `Tabs` takes its value from the same helpers, so a cancelled tab change keeps the old tab. Where `nsh/base` already committed the change (a checkbox's or a radio's own state), `cancel()` does nothing. `ChangeDetails` is now built with `changeDetails()` / `baseChange()`; a component's change callback receives a full `ChangeDetails`, a part reporting one states a `ChangeReport` (reason, source, event).
- **`ToggleGroup` holds the choice.** It takes `value` (or `defaultValue`) and reports the whole next `value` through `onValueChange(value, details)`, so the app sets one value instead of collecting one per toggle; `multiple` presses any number at once, `deselectable={false}` keeps one pressed, and `orientation` names the direction (base's `axis`). A `Toggle` carries its `value` inside a group and is pressed when the group's value names it — its own `pressed` no longer applies there. A bar or a row that pressed one toggle per value (`pressed={x() === "b"}` with `onPressedChange={(pressed) => pressed && set("b")}`) now says `value={[x()]}` on the group and `value="b"` on each toggle: the rejected press was what left the old one pressed, and the group keeps one pressed by itself. `details.reason` is `"itemPress"`, and the group's change is reported before it is written, so `details.cancel()` keeps the old choice.

- **A tab's reason is `itemPress`.** `Tabs`' `onValueChange` said `"item-press"`; reasons are camelCase across the library, as `nsh/base`'s own are.

- **`SystemSegmentedControl` draws a `SegmentedControl` off iOS.** The fallback was a `Tabs` with no
  panels, so an app that swapped the import got a tab list on Android, the desktop and the web; it
  is this library's `SegmentedControl` now — one `radiogroup`, one value, a plate sliding to the
  chosen segment, and a track that keeps its width where a `TabsList` stretched. `onValueChange`
  reports `details.reason` `"itemPress"` for a press and `"none"` when only `nsh/base` reported the
  change, and `details.cancel()` keeps the old segment where the library drew it; the platform's
  control reports `"none"` and cannot take a change back. `value` is optional: with no value the
  control keeps its own, starting from the new `defaultValue`.
- **The popup list's look is `list-popup`, and the registry id `listbox` names the listbox.**
  `Select`, `Combobox` and `DatePicker` share one look module, and it held the registry id every
  listbox wanted: the item `listbox` is `list-popup` now, a `registry:lib` file at
  `lib/ui/list-popup.tsx`, so `listbox` can name the component of that name. Nothing of the look
  changed. An app that imported `lib/ui/listbox` has a type error and writes `lib/ui/list-popup`;
  an app that installed `select`, `combobox` or `date-picker` again gets the new path (the old file
  stays behind, unreferenced) — the installed components are the same.

### Added

- **`primary-ink` splits the accent's ink from its fill.** A new optional per-appearance palette key
  `primary-ink` carries the accent where it is drawn on a surface — links, icons, glyphs, lines,
  edges, indicators, caret and selection — while `primary` stays the emphasis fill. Every theme emits
  it in `theme.json` (28 appearance keys now, 19 palette keys); when a theme omits it, it compiles to
  `var(--primary)` so existing palettes keep their look. Components use it through
  `colors.primaryInk`, `toneColor("primary")`, `text-primary-ink` / `border-primary-ink` and the
  field focus edge. NSH Gallery's light appearance sets a deeper lime ink (`oklch(0.536 0.15368 133.676)`), WinUI 3 uses
  `AccentDark2` / `AccentLight3` (`#003E92` / `#99EBFF`), and Apple keeps `systemBlue` under its
  rekeyed contrast waiver.

- **Six system material presets hand a surface to the platform it runs on.** `system/sidebar`,
  `system/header`, `system/menu`, `system/sheet`, `system/tooltip` and `system/glass` carry each
  platform's recipe — iOS `backdropMaterial`, macOS AppKit backdrop (or the system glass on macOS 26
  and later), Windows `backdrop`, Android elevation — beside a CSS blur and low-alpha fill for
  platforms without one. Android takes the elevation and an opaque fallback, never a CSS blur
  standing in for a material; a platform with no native material blurs. Use one where an app wants
  the system's own look:
  `surface("overlay", { material: "system/menu" })`, or a theme's `surfaces.overlay.material`.
  `native` now also takes per-platform `false` (`{ ios: false, glass: false }`) to turn one platform
  off and leave the others native. `resolveMaterial` accepts a `macosVersion` environment
  (`{ macosVersion: "26.0" }`) so a test can pick the side of the glass/backdrop switch.
- **A row swipes aside to reveal actions.** `SwipeActions` wraps an `Item` or a `ListboxItem` with `SwipeActionsLeading` and `SwipeActionsTrailing` rails of `SwipeAction`s (a neutral grey, the primary fill or the destructive, info, success and warning tones). The row slides over its rails on its own face, clipped to its corners, and only the side a swipe or the open state reveals shows, so a closed row looks like the bare row it wraps. A drag past half a rail's width or a flick opens it, past 60% of the row a full swipe runs the first action on that side, a drag past the rail rubber-bands, and only one row of a `Listbox` is open at a time. The actions are also accessibility actions on the row; on a desktop they show on hover, focus and the left/right arrows, Escape closes the row, and reduced motion is respected.

- **A `Listbox` holds one row of a list, or several.** `Listbox` is a column of `ListboxItem` rows,
  each carrying its `value` and holding the `Item` parts the app writes inside it: a press chooses
  the row, and the list reports it — `value` / `defaultValue`, `onValueChange(value, details)`,
  where `details.reason` is `"itemPress"` or `"keyboard"` and `details.cancel()` keeps the row it
  had — while a `multiple` list holds a list of values and toggles a row in it. The list is a
  single tab stop and its keys are the list's: the arrow keys walk its enabled rows, Space and
  Enter choose, and the row under the keys wears the theme's fill and edge — drawn directly, since
  that row is not the focused one — while the chosen row wears the list's fill with its title and
  description in the ink that fill takes, a `ListboxItemIndicator` the check beside it.
  `ListboxGroup` with a `ListboxGroupLabel` sections the rows, `ListboxSeparator` divides the
  sections, `orientation="horizontal"` walks them with the left and right arrows, `disabled`
  reaches the list or one row, and a `textValue` names a row whose text does not say it. The app
  template's inbox and starred lists and the showcase's mail split view are lists of this kind now.
  `SegmentedControl` is the iOS
- **A `Menubar` draws the application menu in a window's title bar.** `nsh/base`'s `MenuBar` lays
  out the menu an app registers (`Menu.setApplicationMenu`) and leaves its look to classes;
  `Menubar` gives it one: a title is the `Button`'s quiet face, taking the open fill while its menu
  is open, and the popups, rows, marks, shortcuts and separators are `Menu`'s own look, so a bar
  and a menu beside it wear one surface. The spacing comes from the theme's metrics, so the bar
  keeps the title bar's height and the rows sit where a menu's do. It draws nothing on macOS, whose
  menu bar is the system's, and off the desktops, so one layout works on every platform. Its six
  class slots (`titleClass`, `popupClass`, `itemClass`, `shortcutClass`, `checkClass`,
  `separatorClass`) add the app's classes after the look's, never replace them.

- **A `Rating` takes a score from none to `max`.** A row of the library's `Star` glyph, filled and
  in the page's ink up to the score and an outline before it — five stars unless `max` says
  otherwise (one to five when it does not say a whole number of them), `size` `"sm"` or
  `"default"`, the stars 4 points apart (2 at `sm`), and in a terminal its marks (`★` in the score,
  `☆` before it). The stars are
  `nsh/base` radios in a `radiogroup`: one tab stop whose arrow keys move the score, each star named
  "N of max", so a screen reader hears a set of radios rather than a slider. The rating owns the
  score (`value` / `defaultValue`, `onValueChange(value, details)`, `details.reason` `"none"` for
  every change, since each is one the platform reported), `details.cancel()` keeps the old
  score, and a press plays the platform's selection feedback. Where the pointer hovers, the stars up
  to it fill in as the score a press would give, and the score stays what it is. `readOnly` shows a
  score without taking one — its stars are drawn and none is a control, and the score itself is
  announced ("4 of 5") — and `disabled` takes no press. There are no half stars: the score is a
  whole number.
- **A `SegmentedControl` chooses one of a few visible options.** `SegmentedControl` is the iOS
  segmented control's shape in this library's look: the theme's track (`control` at
  `controlHeight`, the `CAPSULE_RADIUS` tier) with the theme's indicator as a plate that glides
  under the chosen segment on `motion.indicatorGlide`, off under a reduced-motion setting. Each
  `SegmentedControlItem` carries its `value`, takes a `label`, an `icon` (a lucide `IconNode` or an
  image source), or an icon alone in a square segment, and its ink follows the selection; the
  control owns the value (`value` / `defaultValue`, `onValueChange(value, details)`), a user change
  plays the platform's selection feedback, and `details.cancel()` keeps the old segment. `size` is
  `"sm"` or `"default"`, `fill` makes the segments share the track's inside, and `disabled` reaches
  the whole control or one segment. It is a `radiogroup`, so screen readers announce a choice
  rather than a tab list, and inside a `Field` it takes the field's label and invalid state.
- **A `FileInput` takes the files an app wants and holds the ones it has.** It is a form's
  attachment, a message's, a cover picture: a `FileInputTrigger` opens the system's picker
  (`Picker.pickFiles`, filtered by `accept`), a `FileInputDropzone` takes the files dragged onto it
  — a `File` where the platform hands one over, a `file:` URL named by its address otherwise, its
  name read from the address — and a `FileInputList` lists what it holds, each row a
  `FileInputItem`: an `Attachment` with the file's glyph, its name, its size and a
  `FileInputItemRemove` named after it (`Remove report.pdf`). `accept` takes extensions, types and
  families (`.pdf,image/*`), `maxSize` the largest file it reads, `maxFiles` how many it takes (1
  without `multiple`, where a pick replaces the one it holds); what they leave out is refused
  rather than held — a filter a system's picker stretches is checked again here — and reported to
  `onReject` as `fileType`, `fileTooLarge` or `tooManyFiles`, the files it holds left as they were.
  `value` / `defaultValue` with `onValueChange(files, details)` say what it holds, `details.reason`
  being `pick`, `drop` or `remove`, and `details.cancel()` keeps the files it had. `formatFileSize`
  writes a size as its rows do.
- **A toast's `onDismiss` hears why it went, and a close button is an options object.** `toast(...)`'s `onDismiss(reason: string | null)` held the action's label in a field named for a change's reason — a name this library gives an enum — so the action's words could not be told from a timeout. It takes `onDismiss(details)` now: `details.reason` is `"timeout"`, `"close-press"`, `"swipe"`, `"escape"`, `"action"` or `"imperative"`, and `details.actionLabel` is the action's words when that took the toast away. `closeButton` said three things at once — `true` for a button in the library's words, a string for one in the app's, nothing for none — and is `{ label }` now: the object draws the button, labelled with the app's words (the library's "Close", in the app's language, when the label is left out). `toast.update` takes the same shape, `null` clearing it.

- **A `Toast` draws its parts, not its words.** Its `title` and `description` are gone (a type error now, not a silent no-op): a toast has no words of its own, so a `Toast` an app writes names its `accessibilityLabel` and says its `ToastTitle` and `ToastDescription` — a raised toast's words stay the queue's.

- **A menu's checked row is a `MenuCheckboxItem`, and a menu's radios are a `MenuRadioGroup`.** `MenuItem` no longer takes `checked`, `defaultChecked`, `checkedStyle`, `indicator`, `indicatorClass`, `indicatorStyle` or a `role` (each is a type error now, not a silent no-op), so a ticked row is a checkbox item and a lone choice of a group is a radio item; a radio no longer decides for itself that it is checked — the `MenuRadioGroup` around it owns the one `value`, and a radio outside a group says `checked` alone.

### Added

- **A menu's rows report their `value` to the menu.** `MenuItem`, `MenuCheckboxItem` and `MenuRadioItem` take a `value`, and `MenuContent` and `ContextMenuContent` take `onAction(value, details)` — one handler for the menu of rows, reported where the row is pressed, so the callbacks `Menu` holds are the menu's own. A `MenuShortcut` takes `shortcut` (a `"mod+shift+p"`-style spec) as well as children, and spells it for the platform: `⌘⇧P` on macOS and iOS, `Ctrl+Shift+P` elsewhere, in the theme's mono face.
- **A menu's checkbox is a `MenuCheckboxItem`.** It takes `checked` and `onCheckedChange(checked, details)`, draws the tick in its indicator, and stays open after the press, as a menu's check row does; a check row was a `MenuItem` with `checked` and `closeOnSelect={false}` written by the app, which also meant the row said nothing about what it was.
- **A menu's radios are a `MenuRadioGroup`.** It owns the one `value` its `MenuRadioItem`s choose from, through `value` / `defaultValue` and `onValueChange(value, details)`, and takes the group's `label`; a radio carries its `value` and no check of its own. The group stays open after a pick, so a sort order can be changed twice. `ContextMenu` re-exports all of it as `ContextMenuCheckboxItem` and the `ContextMenuRadioGroup`.
- **A `MenuAnchor` places a menu at a point.** It is the trigger a press did not give: `x` and `y` in the space of the row that was pressed, a zero-sized view there, so a menu from a table row, a `<Plot>` band or a `Tree` row is the ordinary menu rather than a `ContextMenu` — and it keeps the keyboard a `MenuTrigger` gives.
- **A `MenuGroup` labels rows for the menu.** Its `label` prints the group's heading and names the group for screen readers, so a menu of rows no longer writes a `MenuLabel` by hand for the name nothing carried.
- **`tooltipBubble` is a tooltip from a host's `tooltip` prop.** `TooltipContent` is a part and throws outside its `Tooltip`, which left `Tooltip`'s `tooltip` prop with nothing to take but an element written outside the control it annotates. `tooltipBubble(text, { shortcut, side, sideOffset, collisionPadding })` is the theme's bubble around that text — mapping to the popup's `placement`, `offset` and `margin` — and `Tooltip` takes either: a `tooltipBubble` gets a hover `Tooltip` on a desktop and no bubble on a touch screen, an element is the app's own popup.
- **What a turn can do is a part: `MessageActions`.** A reply's actions — copy, a rating, a retry — are a row inside `MessageFooter`, which now stacks: one note (a string, or a line of the app's) with the actions two points under it. `MessageActions` pulls back by a button's own room (8 points), so its glyphs rather than their boxes stand where the turn's text starts, and a rating is two `Toggle`s in a `ToggleGroup`. A header and a footer no longer inset a `ghost` turn — a turn with no frame has no edge to stand off — and a `MessageAvatar` is lifted by the footer's own height, so it hangs level with the turn instead of the bottom of its actions.
- **A dialog names itself, and its heading is a part.** `DialogTitle` names the dialog for screen
  readers when its child is a string (unless `DialogContent` has an `accessibilityLabel`), and
  `DialogDescription` its description, as `Sheet` already did; both read as a heading at level 2.
  `DialogHeader` is the heading block above the scrolling body — the title and its description, and
  an `action` at the trailing edge (a `DialogClose` given `size="icon"`, a switch) — so neither end
  scrolls away; `SheetHeader` is the same block for a sheet, and `DialogContent` takes
  `role="alertdialog"` for a confirmation the app draws itself. `DialogTrigger` and `DialogClose`
  take `size="icon"`: a square button drawn from `icon` or a single element child.

- **An app template to start from.** `templates/app` is a whole app laid out the way a TSX and shadcn/ui developer expects — `routes/` with a typed route table, `features/`, `components/ui` (the copied components), `components/layout`, `lib/` and `locales/` — that runs on macOS, Windows, Linux, iOS, Android and the web from one source. A desktop window or a wide screen shows a sidebar beside the page, each column's header being the window's title bar; a phone shows the system tab bar (`nsh/mobile`) with a stack per tab, and a phone-sized browser a tab bar the app draws. It starts in the platform's own theme (`init --theme native`), keeps the theme, appearance and language the user picks, and ships three screens (home, an inbox list with its detail, settings) and their tests. In this repository `bun run dev:template` installs the components into it and runs it, and `bun run test:template` runs its tests.
- **A `FieldSet` is named by its `FieldLegend`.** The set takes the legend's text as its accessible name — `role="group"` with that label — so a screen reader says what the fields are for; an app's own `accessibilityLabel` stands instead, as a control's own label does in a `Field`.
- **`SplitView`, `Accordion` and `Pagination` keep their own value.** `defaultColumnVisibility`,
  `defaultValue` and `defaultPage` start the part when the app passes no `columnVisibility`, `value`
  or `page`; the change still comes back through the same callback. A `SplitViewTrigger` reads the
  split it sits in rather than taking the columns as props, so it works uncontrolled too.

- **`SplitViewTrigger` is a `Toggle`.** It wears the theme's toggle and takes every `Toggle` prop
  but the ones it owns; `pressed` is whether the sidebar shows. It costs a press of its own rather
  than a hand-made button: a press turns `"all"` into `"detailOnly"` in two columns and
  `"doubleColumn"` in three, and any of them back to `"all"`. Its `accessibilityLabel` defaults to
  "Sidebar", and it takes a `tooltip`. The press commits here, so `onColumnVisibilityChange` gets
  `details.reason: "triggerPress"` and `details.cancel()` keeps the old columns.

- **A `Collapsible`'s content may be written before its trigger.** The trigger lands in the row
  either way, so an app that puts the content first still gets the row above it. Its press reports
  `details.reason: "triggerPress"`, and `details.cancel()` keeps the panel as it was.

- **`shadcn-nsh create` starts an app from the template.** `npx shadcn-nsh@latest create my-app` runs `nsh init`, installs the native theme, copies the app template (`template-app`, a new `registry:template` item) with the components it uses, and gives the app the template's window settings while keeping the name and id `nsh init` chose. `--name` sets the display name, `--template` picks another template the registry lists, and the directory must be new or empty. `add template-app` refuses and points at `create`, and `add --all` leaves templates out. A registry item can now import another item's file through `@/` (the app's root), and `registry:build` checks that import like a relative one.
- **`CheckboxGroup` owns the chosen values.** Its `value`, `defaultValue` and `onValueChange` are one array that a box with a `value` is checked by, `allValues` is what a `parent` box stands for, and its `disabled` takes every box under it, so a filter, a checklist or a consent page sets one array instead of each box (#925).

- **A `HoverCard` previews what its trigger points at.** `nsh/base` has a `HoverCard` control of its
  own — the pointer rests on the trigger for `openDelay`, moves into the card, and it closes
  `closeDelay` after the pointer left both, with Escape, a press outside and (on a touch screen) a
  press on the trigger — and it is a component now, not a mode: `HoverCard` (the open flag and the
  delays), `HoverCardTrigger` (a `Button`, or any single element as the trigger itself) and
  `HoverCardContent` (the shared popover panel, `side` / `align` / `sideOffset` /
  `collisionPadding`). The card keeps what `Popover`'s hover mode dropped: `Infinity` waits for the
  app, a `disabled` trigger keeps it shut, `onOpenChange` reports why, and the open state lands on
  the trigger for `expandedStyle` and `expanded:` classes.

- **`SelectTrigger` takes a `filled` variant.** `filled` is the secondary fill alone — no edge,
  no shadow — for a trigger among quiet controls, such as a sort order in a list's header. The
  pointer's hover fill or wash lays over it and so does the open list; pressed it takes the
  standard button's press, its keys light the standard focus ring, and it wears the danger tone's
  edge only while invalid. It keeps that one fill in every theme, including those that rest a
  picker as a standard button.

- **`Item` takes a selected state.** `Item selected` wears a list's highlight fill under it and its title in that fill's ink (`control("list")`), the same choice a `TableRow` or a tree row shows, with no edge or shadow of its own. A row that changes what is shown mixes it with `onPress` and `role="button"`; the app's `class` still goes over the look.

- **A type role is the only place a text size or weight comes from.** `micro` (10 pt pointer, 10.5 pt touch) joins `SHARED_TYPE_SCALE` for a count, an axis label or a tooltip title, and `caption`'s touch step is 12. Every fixed `fontSize` / `fontWeight`, `text-sm` / `text-xs` class and `font-semibold` in `packages/ui` now reads a role through `font.size(role)` / `typeClass(role)`; the ones that must stay fixed carry `// font: <why>` (an emoji's glyph, a document's content, an OTP cell, a terminal key). `check:ui` rejects a new literal. Pointer sizes move where a literal sat between roles — a 13 becomes `detail`'s 12 (ColorPicker, Status, a list group's title) or `body`'s 13, emoji's 11.5 becomes `caption`'s 11, the plot axis loses 0.5 — so each theme's pixel diff records it.

- **Geometry a theme should own is a `controls` slot.** Four parts drew numbers no theme could reach, so they are theme values now: `controls.progress.thinHeight` (`Toast`'s bar), `controls.scrollbar.thickness` (pointer and touch), `controls.splitter.handleWidth`, and `controls.chart.mark.size` / `mark.ring` and `controls.chart.legend.size` / `legend.corner` (a `Plot`'s hover dot and legend swatch). `toast`, `progress`, `scrollbar`, `resizable` and `plot` read them instead of 4, 6/3, 3, 10/2 and 9/2.5. What is geometry of the part itself stays fixed with a `// fixed:` reason: a bar's radius (half its height), a scrollbar's inset, a splitter's length, and a ColorPicker swatch's 4-point corner on its 16-point side.

- **A `Toggle` takes a `tint`, and an icon that fills while pressed.** `variant="tint"` is a chip: off it sits on a field's edge like an `outline`, on it takes a wash of the theme's tint — `controls.button.tint.{face,edge}`, a colour and its alpha share, so the page shows through both — and its label keeps the text's ink in both states (a text colour that changes with the state is painted as a `SourceIn`, which turns a colour emoji in the label into a silhouette); its icon takes `colors.primary` while on. NSH Gallery's tint is its lime at 12 % and 45 %. `iconFill` fills an icon in its own ink while pressed, so a pin or a star is one `Icon` in two states rather than two icons or a `Canvas` of its own. Both are additive: `variant="default"` and `variant="outline"` keep their looks.

- **`Meter` shows a reading on a scale of its own.** `Meter`, `MeterLabel` and `MeterValue` come after HTML's `meter` element and UI SDK's API: `value` within `min` to `max`, and `low`, `high` and `optimum` as HTML's thresholds, cutting the scale into regions so the bar and the value take the theme's `success`, `warning` or `destructive` tone for where the reading stands — a reading past either end is clamped. The value prints the reading as its share of the scale, or the app's own words. NSH has no meter role, so the bar is a `nsh/base` Progress under it and screen readers hear a progress bar named by `accessibilityLabel`; for work working toward an end, `Progress` stays the part. `Progress` and `Meter` share one track and one fill through `lib/progress-look`.

- **`SystemDateTimePicker` takes the popup's props, its `defaultValue`, and a clear.** `side`,
  `align`, `sideOffset`, `collisionPadding`, `popupStyle`, `numberOfMonths`, `firstDayOfWeek`,
  `hourCycle` and `cleanable` reach the drawn popup, in this library's words rather than base's; a
  clear reports `null`, which widens `onValueChange`'s argument to `string | null`, so a handler
  typed `(value: string)` is a type error now. `defaultValue` starts the value while `value` is not
  set. `min` and `max` bound the calendar's days and not a time of day: the popup's time row is not
  bounded, where the platform's picker is (#949).
- **`SystemSwitch` takes `defaultChecked`.** Where the library draws it, a switch with no `checked`
  starts on; the platform's switch starts off and holds its own value from the first press (#949).
- **A toast is written from its parts, or raised.** `ToastIcon`, `ToastTitle`, `ToastDescription`, `ToastProgress`, `ToastAction` and `ToastClose` are the parts of a toast an app draws itself — the look, the icon's column, the action and the close button are the library's, as they are in a raised one.
- **A `Toaster` places its stack, and a screen can hold more than one.** It takes `side` (`start`/`end`), `align` (`start`/`center`/`end`), `maxVisible` (three), `duration` (4000 ms) and `class` / `style` for the stack, and the toasts it holds beyond `maxVisible` wait outside it, their timers stopped until a slot frees. `createToaster(props)` is a toaster of the app's own — `{ toast, toaster }`, its own queue, timers and placement — so a window can put an upload's notes at the top and everything else at the bottom. The module's `toast` and `Toaster` are the default one.
- **A `PasswordInput` hides what is typed in it, and shows it when asked.** It is a group's frame
  around a control whose text is nsh's hidden text, with a `PasswordInputToggle` in its trailing
  addon: an eye while the text is masked, an eye with its slash while it is shown, named Show password
  or Hide password (`ui.passwordInput.show` / `ui.passwordInput.hide`) and carrying the state as a
  pressed toggle. `value` / `defaultValue` with `onValueChange(text, details)` are the text, as any
  field's, `autoComplete` defaulting to `current-password`; `visible` / `defaultVisible` with
  `onVisibleChange(visible, details)` are whether it is shown, `details.reason` being `togglePress`,
  and the password input keeps that state itself unless the app does — `details.cancel()` keeps the
  old one. `invalid` and `disabled` reach the frame and the eye with the control, the app's children
  sit in the trailing addon in place of the default eye, and `PasswordInputToggle` takes its own
  `accessibilityLabel` there (#963).

### Changed

- **A list separates persistent selection from transient highlight.** `controls.list.item.selected`
  is a new color slot resolved as `control("list").selectedClass` / `selectedFillClass` with
  `selectedInk` (the foreground ink). `list.item.highlight` is the transient keyboard or pointer
  wash again. `Listbox`, `Tree`, `Pagination`, table rows (`rowSelected` / `cellSelected`), and
  `ItemTitle` take the persistent selected fill and ink; `Command`, select and combobox option rows
  take only the transient highlight, with the chosen option marked by its check alone and no weight
  change. The Gallery theme's highlight is now its `accent`, Material's is a foreground 8% state
  layer with `secondary` selected, Apple inherits the `primary` selected tint, WinUI selects with
  `subtleFill` and highlights with a foreground 8% layer, and shadcn keeps its accent highlight
  with a `primary` selected tint (#1001).

- **Accent ink follows `primary-ink` instead of the fill.** Links, menu marks, check icons, tab
  indicators, calendar and progress accents, slider and drop edges, form focus borders and caret /
  selection read `primary-ink`, while filled buttons, selected fills, washes and tints stay `primary`.
  The default NSH Gallery light appearance replaces lime ink on light surfaces with `oklch(0.536 0.15368 133.676)`; its
  old lime ink contrast waivers are gone.

- **The docs list platform-bound components under Desktop and Mobile.** `Menubar` and `TitleBar`
  are Desktop components and `RefreshIndicator` is Mobile, in the sidebar and on the components
  index. A registry item declares this with `meta.platform` (`"desktop"` or `"mobile"`), which
  `registry.json` now sets on all three and the CLI's registry parser accepts and passes through;
  entries without it keep their Base, Enhanced or System kind.

- **The platform themes wear the system material presets.** `apple`, `material` and `winui` now
  put `system/sidebar`, `system/header`, `system/menu`, `system/sheet`, `system/tooltip` and
  `system/glass` on `chrome`, `raised`, `overlay`, `modal`, `hint` and `glass`, so `nativeTheme()`
  inherits each platform's own material: Apple gets the system Liquid Glass (`glass: "regular"`)
  on iOS 26+ and macOS 26+ with low-alpha role fills under it, Material gets Android elevation on
  an opaque fill with `backdrop` cleared, and WinUI 3 keeps its acrylic noise grain and top sheen
  over the fallback with Windows native backdrop opted out. Solid Glass, NSH Gallery and shadcn
  keep their own materials.

- **Hosted materials carry their native parts and paint no second fill.** Tooltips, toasts,
  dialogs, sheets, carousel arrows, editor bars, select triggers, popups and indicators read one
  `hostMaterial(look)` source for the host style and platform props. Hosts that take view props now
  receive `ios.backdropMaterial`, the macOS and Windows backdrops and Android elevation (Material
  popups cast their elevation); the duplicate host fill and sheen drawn over `MaterialLayer` are
  gone. `nsh/base`'s menu, listbox, sheet and tab-indicator hosts take a style only and keep the
  fallback fill.

- **A multiple `Listbox` selects ranges and all.** Hold Shift while pressing a row or walking with
  the arrows, Home or End to select the range from the anchor row, and Ctrl/Cmd+A toggles every
  enabled row. A plain press moves the anchor, Shift extends from it without losing the base, and
  disabled rows are skipped. A keyboard range or Ctrl/Cmd+A reports `details.reason`
  `"listNavigation"`; Shift+Space and Shift+Enter report `"keyboard"`, Shift+press `"itemPress"`. The shared
  walk and selection model live in `lib/ui/collection.ts` and `lib/ui/selection.ts`.

- **A calendar's week starts on the system's first day.** `Calendar` and `DatePicker` leave
  `firstDayOfWeek` out and take the locale's week start (`localeSettings().firstDayOfWeek`, as a
  calendar counts from 0 for Sunday) instead of assuming Sunday, so a grid beside a system calendar
  reads alike; stating the prop still overrides it, per calendar.

- **`ToolbarOverflow`'s trigger is an `IconButton`.** The folded bar's "⋯" is a ghost icon button drawing `Ellipsis` (text on the terminal) that reports `expanded` while its menu is open, rather than a toggle pressed while open, and it takes the `IconButton` props — `icon` and `variant` restyle it, and `accessibilityLabel` still names it (`"More"`). The folding budget is unchanged: it reserves the `default` control's side, as before.

- **NSH Gallery's tabs draw the official gallery's flat strip.** The track is a flat capsule with no edge and no inset shade, and the selected pill has no visible edge: white on the light page, the page's own ground in dark, with the smallest soft drop.

- **A diff's changed words keep their strength as one solid fill.** `DiffView`'s `wordAdded` / `wordDeleted` are the tone at 35 % on the card (40 % in dark), the strength 28 % of the tone over the row's tint had, drawn opaque like the row (#889).

- **`CodeBlock`'s own lines follow the theme's tints.** An `added` or `removed` line wears `tints.success` / `tints.destructive` rather than a fixed 14%, and a `highlighted` line keeps its 8% foreground wash until another theme value can carry it: shadcn states `accent` equal to `muted`, which is the inset fill, so `colors.accent` would vanish there (#889).

- **Every error block shares `Alert`'s destructive ink.** `CodeBlock`'s `destructive` frame, gutter and inner rule, `Attachment`'s error border and `Alert`'s destructive note are all `colors.destructive` (the note was at 90%), and a `destructive` `CodeBlock` is filled with `tints.destructive` (#889).

- **Neutral chrome and overlays come from the theme's own values.** A `TitleBar`'s idle traffic light is `colors.border` and its cell hover is `feedback.hoverStyle()`; a `SplitView`'s sidebar trigger presses with `feedback.press` (it now sinks like the rows); a `Carousel`'s idle dot and a `Sheet`'s grabber are `colors.border`; a `Terminal`'s cursor is `colors.mutedForeground`; a `Plot`'s cross line is `colors.line` and its `band` is `colors.accent` (#889).

- **A toggle's chosen ground is the theme's neutral `on`, not the accent.** `control("button").pressed.face` now takes a `ModeOrFlat<FaceExpr>` (`controls.button.pressed.face`), and NSH Gallery states the official gallery's neutral chosen face in each appearance — `oklch(0.89487 0.00554 274.959)` light, `oklch(0.42689 0.01421 264.414)` dark — with `foreground` as its ink (`pressed.ink`), so the accent stays the filled button's and the warning's. A chosen ground that is a surface no longer lays the material under a `Button` (the fill alone does, with the face's shadow); the `Toggle` still reads its depth as the `aria-pressed:` classes. A theme that wrote one flat colour for `pressed.face` keeps it: the type widened, it did not change.

### Fixed

- **A sheet, top toast, dialog and image viewer clear the hidden title bar's controls.** On a desktop window with a hidden title bar, a top sheet and a left or right sheet beside the window's own controls pad below `titleBar().height` (side sheets only where the controls are on their side), a bottom sheet's height cap stays below it, a top toast and a tall dialog card reserve it, and an image viewer's close button sits below it. Off the desktops, under a system title bar or in full screen it is 0 and nothing moves; the safe-area inset stays as it was (#1012).
- **The default `Toaster` centres in a narrow window again.** With no `align` set, the stack is
  centred below 700 points wide and at the end at 700 or more; an explicit `align` always wins.
- **A combobox chip's remove button has translated words.** Its accessible name was the English
  `Remove <title>`, whatever the app's language; it is `ui.combobox.remove` now (`Remove %{title}` in
  every shipped language).
- **`FieldLabel` follows its text.** It read its children once, so a label whose words come from `t()` kept the old language on screen and as its control's accessible name after the app switched languages. It now reads them live.
- **`EmojiPicker` tabs jump to their group instead of animating the scroll.** A group can be thousands of rows away, and the animated scroll built every row between the tab's group and the one it left, so switching to Flags stuttered. The tabs now use `scrollToGroup(id, false)`, as Slack's do.

## v0.19.0 — 2026-12-11

### Breaking

- **`brand` is gone: an accent as ink is NSH's `primary`.** Every theme had a second accent key, `brand`, and in all of them it was the accent as a foreground — links, indicators, selected marks, a field's focus line — compiled to `var(--primary)` wherever the theme did not state one. NSH's own theme has one key for both: `primary` is the main action's fill _and_ the accent as ink, so the palette dropped a key and emits one fewer colour role per appearance (32 → 31 keys, 19 → 18 core). `colors.brand` is `colors.primary`, the `text-brand` / `bg-brand` / `border-brand` / `ring-brand` / `from-brand` classes are their `-primary` forms, `tints.brand` is `tints.primary`, a `{ tint: "brand" }` and a `focus: { color: "brand" }` state take `"primary"`, and a `theme.json` that still states `brand` ignores the line, so delete it. `Tone`'s `"accent"` is now `"primary"` for the same reason (the `accent` _colour_ is untouched, and so is `bg-accent`: that is the hover and highlight fill), and `feedback.press.accent` is `feedback.press.primary`. `tokens.chart` is gone too: `chart-1` … `chart-5` are always `var(--primary)`, `var(--info)`, `var(--success)`, `var(--warning)`, `var(--destructive)`, so a theme that drew its own five series (Apple's system colours, Material's tertiary, shadcn's, WinUI's, NSH Gallery's) now charts in its accent and status colours. What this buys: one emphasis ink everywhere, and a check that it is readable there — every theme's `primary` on `background`, `card` and `popover` now has to read at 4.5:1 as text and 3:1 as a mark (`bun run check:theme`). Apple's `systemBlue` is the one documented exception, kept as the platform draws it.

- **NSH Gallery's `primary` is the green in light, not the lime.** The default theme's lime `#c6ef6a` fill read at 1.2:1 as text on paper, so its `primary` is now the theme's own green — `#457f00` (`oklch(0.535 0.15368 133.676)`) in light with the page as its ink, and the lime `#c8f26d` (`oklch(0.90469 0.16668 124.297)`) kept in dark with the same dark ink. A primary `Button`, a checked `Checkbox` or radio, a selected `Tabs` trigger, a `Progress` run and a `tone="primary"` `Badge` are green on paper instead of lime; dark mode looks as it did. The theme's own tints, gradient tops and focus line follow the green.

- **`surface` is gone: a raised control face is NSH's `secondary`.** The palette had a `surface` key in every theme, and in all of them but Material it already held the `secondary` value, so its fills — a raised face, a control's hover and press, a hovered row, a glass — now name `secondary` and read the same pixels. Material's raised layer, which inherited `surface`, takes the tonal `secondary` (`0.91633` where it was `0.96728`); its chrome fills keep the `chrome` role. A theme now has 32 keys, 19 of them palette keys. Apps that write `colors.surface`, `bg-surface`, `var(--surface)` or a theme's `surface` write `secondary`; the `surface(role)` API and its roles are unchanged.

- **`faint` is gone: a quiet text is `muted-foreground`.** The palette had two quiet inks, and `faint` was the quieter of the two on every surface; NSH's own theme has one, so a theme dropped one palette key and emitted one fewer colour role per appearance. Every place that reached for `faint` takes `muted-foreground`: quiet text (a caption, a unit, a count, a timestamp, a menu's group title, shortcut or note, a chart's axis label, a quiet or disabled link), quiet lines and edges (a hairline, a divider, a field's hover edge, an unlit choice's edge, an open combobox's edge), quiet glyphs (an icon, a sort indicator, a status dot with no tone) and quiet decoration (a link's underline, a struck line). `colors.faint` is `colors.mutedForeground`, and the `text-faint` class is `text-muted-foreground`; a `theme.json` that still states `faint` ignores the line, so delete it. The merge leaves one quiet level: what sat a step below `muted-foreground` now reads at it, and a hairline, a shortcut or a chart label is stronger than it was.

### Added

- **A list's highlight edge is readable on its own.** `control("list").edgeClass` is the theme's `list.item.edge` as a border class with no state prefix (`null` where the theme draws no edge), for a component that composes its own variant around it, as a calendar day's `group-focus-visible:` does.

- **Themes emit NSH's paired foregrounds and chart colours.** Every `theme.json` now carries the full key set NSH's own theme has, so nothing falls back to shadcn's neutral: `card-foreground`, `popover-foreground`, `secondary-foreground` and `accent-foreground` (`var(--foreground)` unless the theme states its own), a `destructive-foreground` / `info-foreground` / `success-foreground` / `warning-foreground` picked at compile time for WCAG AA against its fill, and `chart-1`…`chart-5` from `tokens.chart` (defaulting to brand, info, success, warning, destructive). `scrim`, `media` and `on-media` were already emitted. Themes never emit `sidebar-*`, and the new `bun run check:sidebar` fails on such a class or variable anywhere in the product or the apps.

### Changed

- **NSH Gallery takes a lime primary in both appearances.** Light `primary` is `#b4e04a` (was green `#457f00` under white ink) and dark is `#c4ec6a` (was `#c8f26d`); `primary-foreground` is dark ink in both. The light primary tint, the `surface("primary")` sheen and the prose follow. As ink on the light page (links, the current page, a primary Badge) the lime stays below 4.5:1, recorded as a contrast waiver.

### Fixed

- **Materials blur on Android 12 and later.** `backdropAvailable()` said no for every Android, so `surface("overlay")`, `modal`, `hint`, `raised` and the decorative materials dropped `backdropFilter` and only raised their fill, even where NSH blurs. Android now counts as blurring from API 31 (Android 12), the level NSH needs for `backdropFilter`; below it, and in a headless run, the fill is raised as before. `backdropAvailable(os, version)` takes the API level as an optional second argument. (#882)

- **The Tailwind demo's info chip takes the ink the theme pairs with its fill.** `apps/showcase/demos/tailwind.tsx` wrote `text-white` on `bg-info` behind a `// color:` marker, because no theme named an ink for that fill; every theme emits `info-foreground` now, so the chip takes it: the page's own near-white on NSH Gallery's light fill and its dark ink on the dark one, where the white read at 2.35:1. Across the six themes the dark appearances go from 1.72–2.87:1 to 6.78–10.81:1, and the light ones stay at or above 4.99:1.
- **The colour rule reads a demo's data module and a mask's bare `black` or `white`.** `check:ui` reads the demos' `.ts` files as well as their pages, and it flags a bare `black` / `white` stop inside a gradient — a mask's coverage is still a colour literal — so the three masks that write one carry a `// color: mask coverage (opaque), not a paint` marker. The editor demo's sample source is listed as colour content: its `#ff8800` is the code the demo shows, and a marker cannot sit inside the string it lives in.
- **A rule drawn as a class is the theme's line width, and a page number's selection is the theme's.** Every rule, frame and control edge a component draws from a class — a `Separator`, a table's rows and group divider, a Command's search bar and section divider, a NumberInput's steps, a field's underline, an emoji picker's footer, a ColorPicker's edge, a dock's drawer and sheet, an editor's task box and rule, a plot's crosshair, a link's underline — now states the theme's `stroke.hairline` / `stroke.control` as a class (`border-b-[0.5px]`, `h-[0.5px]`) instead of Tailwind's bare `border` / `border-b` / `h-px`, which pin one point. On Apple, whose hairline is half a point, those lines are now half a point as its own outlines already were; on every other theme, whose hairline is one, nothing moves. A `Pagination`'s current page takes the list's persistent selection (`list.item.highlight` and its ink) rather than the page's own fill and the literal `accent`, so it reads as selected with the same fill as a selected tab or list row, and keeps an item's edge as it did.
- **A quiet part's opacity and a chip's entrance are the theme's numbers.** A pending `Trace` step, an unfinished attachment's image, a carousel's dot and a table's sort arrow at rest, a header cell being dragged and a Combobox's removable chip take the theme's `feedback.passive` opacities instead of 0.5, 0.55, 0.6 and 0.4, and a Combobox chip pops in over `motion.default.duration` instead of a literal 320 ms.
- **A card's, a popup's and a fill's content take the ink the theme pairs with it.** A `CardTitle`, an `AlertTitle`, a table cell, an `AttachmentTitle` and a `Tree`'s label now take `card-foreground`; a menu row and a Command row take `popover-foreground`; and the fill a pointer or the keys put on a list row, a page number, a `TreeRow`'s selection or a Command row brings `accent-foreground`, instead of the page's text ink. These are the pairs every theme emits (`var(--foreground)` unless the theme states its own), so nothing moves where a theme's pairs are the foreground. A popup's body is inked with `popover-foreground`, a `secondary` `Button` or `Bubble` reads `secondary-foreground`, and `control("list").highlightInk` / `control("button").secondary.ink` state both so a component that composes its own row follows its theme. A list row's ink is a class (`text-foreground`, `hover:text-accent-foreground`), so an app's own class overrides it. `NumberInput`'s stepper keeps its icon ink (a Canvas stroke cannot follow a class) and washes with `muted` and `secondary` instead of the accent, so its mid-tone glyph still reads.
- **A calendar's hover and keyboard focus, and an emoji picker's cells, take the list's states.** A calendar's arrows, month and year cells, presets and days hover with the theme's `list.item.hover` wash; its keyboard day and a range's middle day take the list's transient `list.item.highlight` fill and edge; and an EmojiPicker's category tabs, glyph cells and touch row hover with that wash, its hovered cell with the highlight, so both agree with a Select, Combobox, Command or Tree row in every theme. A day keeps its strong `primary` selection and today's mark. An EmojiPicker cell takes the list row's radius (`itemRadius()`) while its square category and tone glyph buttons keep `radius-md`.
- **A table's rules are one line, and its state no longer draws an edge.** The header, every row rule, the group divider and a fixed edge now use the theme's divider line at its hairline instead of a border at three strengths, and each band is closed by exactly one hairline — the header's row, the body's rows, or the frame's edge — so no seam is drawn twice at the footer or under the last row. The table sits on the card surface's fill, edge and corners, and repaints when the theme changes. A selected row or cell takes the list's highlight fill, as a Select or Combobox option does, without the brand border it drew; the cell a context menu was asked for takes the list's wash.
- **A menu's phone sheet is the modal surface, and its groups divide with the theme's line.** The sheet at the bottom of a phone now draws the `modal` surface — its edge and shadow, and the theme's blur where the surface has one — instead of a flat card fill. Dividers between menu groups are the theme's divider line at its hairline, the same line a `Separator` draws, instead of an inset groove that read as a shadow.
- **A Tree row's hover and selection match a list option's.** A hovered or selected `TreeRow` now takes the theme's `list.item.hover` wash and `list.item.highlight` fill at the list's row radius (`itemRadius()`), where it drew its own accent hover and a brand tint, so a tree agrees with a Select, Combobox or Command row in every theme. Its frame now comes from the card surface's body: the theme's own edge and corners, not a literal border and fill, and it repaints when the theme changes. The body, not the lifted card: base's tree is one clipping host, so the card's shadow would be clipped by the same box that keeps its rows inside (an inline `Command` takes the same body).
- **A Command row highlights as a Select or Combobox option does.** A highlighted palette row now draws the theme's `list.item.edge` around its tint (NSH Gallery, Solid Glass), where it used to show the tint alone, and it no longer keeps a separate hover fill: the pointer moves the highlight, as it does in a list.
- **A button group's seams are one line in every theme.** A `ButtonGroupSeparator` drew beside the edge the button before it keeps, so a seam with a separator was two lines in most themes (shadcn's outline, Material, WinUI, Solid Glass, NSH Gallery). It now lies over that edge. Joined buttons also drop their own shadow in a row as they already did in a column, so a raised theme (Solid Glass) no longer draws a shade under each seam.

## v0.18.1 — 2026-12-10

### Fixed

- **An icon stays in the middle of its button after a theme switch.** Switching at runtime to a theme with a press stretch (Apple, Solid Glass), or turning reduced motion off, drew the icon of an `IconButton` (and the content of other stretching controls) near the top of the button instead of its middle, until the control was rebuilt. The content now keeps one wrapper whether the stretch is on or off, so it is never moved to a new parent.
- **An icon-only tab is a square in every theme.** In a theme whose tab track is not a capsule (WinUI, shadcn and others), a `TabsTrigger` with only an `icon` was as narrow as the icon, so the selected plate hugged it with no room at its sides. It is now at least as wide as the plate is tall, as it already was on a capsule track.
- **NSH Gallery's primary controls are the citrus again.** Since v0.18.0 the default `Button`, a checked `Checkbox` or radio, and a selected button drew the darker gradient of a progress run instead of the citrus `primary` (`#c6ef6a`), while the `Switch` track kept the citrus. The theme's `primary` surface now rests on the `primary` role with a light sheen at the top and the edge it had in v0.17, so these controls and progress and slider runs read as one citrus. Press and hover feedback is unchanged.
- **A chosen `ghost` button reads on its fill.** A selected ghost `Button` wears the theme's pressed fill, as `secondary` and `outline` do, but kept the page's foreground for its label and icon: dark on WinUI's and Apple's accent fill. It now takes the pressed ink, so an icon-only `PopoverTrigger` or `MenuTrigger` that is open or `selected` shows its icon too.
- **A `Pressable` keeps its content's width in a row.** Since the content wrapper stays in every theme, a `Pressable` with no style of its own beside a `flex: 1` sibling grew across the row and drew its hover and press fill over the empty space (in Apple and Solid Glass this happened before too). The wrapper now grows only where the host has room to fill.

## v0.18.0 — 2026-12-10

### Breaking

- **The theme package exports only what apps and components use.** `@shadcn-nsh/theme` now lists its exports instead of re-exporting whole modules: the authoring types (`ThemeSpec` and everything it is written from), the L1 paradigm axes and `ThemeParadigm`, `defineTheme`, `FOUNDATIONS`, `MATERIAL_SETS`, `GLASS_EDGE`, and the runtime reader (`colors`, `motion`, `surface`, `control`, `feedback`, `terminal`, `selectTheme`, `currentTheme`, …). Internal compilers, shader tables, material resolution and invariant helpers are imported from their own modules (`schema.ts`, `effects.ts`, `materials.ts`, `runtime/*`), as the scripts do. Removed values: `LENS_EDGE_SHARE`, `SURFACE_SHADERS`, `TRANSITION_SHADERS`, `resolveSurfaceEffect`, `resolveGrainEffect`, `resolveMaterialEffect`, `resolveTransitionShader`, `parseCssColorToRgba`, `textureChannels`, `isLens`, `READABLE_BLUR`, `presetTheme` (read `nshGallery` from `@shadcn-nsh/theme/themes`), `compileNshTheme`, `SHARED_TYPE_SCALE`, `EASING_BEZIERS`, `themePatch`, `inheritedSpec`, `expandParadigm`, `backdropAvailable`, `resolveFaceExpr`, `faceColor`, `insetEdge`. Removed types: `FocusRingOptions`, `ResolvedChoiceEdge`, `ResolvedEdge`, `ResolvedFace`, `ResolvedSwitchEdge`, `MaterialEffectColors`, `TextureChannels`.

- **Only `glass` refracts; a reading panel blurs and tints.** `check:theme` now rejects an optics material on any surface but `glass`, and on any control face but the switch and slider thumbs alone, because a lens is a sheet of glass over the page while a menu, a dialog or a tooltip must read on its own. The solid-glass theme's `overlay`, `modal` and `hint` keep their exact blur, tint and fallback but lose the `liquid-glass/regular` lens, its secondary button face is the theme's translucent `secondary` face instead of a glass face (`GlassButton` is the control for a lens), and its slider thumb stays the one lens among controls. A theme that puts a lens on a reading panel must blur and tint it instead. The L1 `material: liquid-glass` axis now lays the family's blur and tint on the reading surfaces (`optics: null` on the same preset), so a paradigm-built theme passes that check instead of refracting from every panel.

- **A selected `TableRow`'s fill is a `selected:` class, so restyle it with one.** `selected` now reaches the base row's `accessibilityState` (screen readers announce the row as selected) and the `rowSelected` fill is the row's `selected:` class. A plain app class no longer paints a selected row, because the state variant wins over it: write `<TableRow selected class="selected:bg-destructive">` instead of `class="bg-destructive"`.

- **Theme control slots are named after the part they style.** A theme written against v0.17 renames these keys; no values change and every theme renders as before, and there are no aliases for the old names. The runtime reads (`control("track")`, `control("dot")`, the `thumb` fields of `control("switch")` and `control("slider")`) follow.

  | Before              | After                |
  | ------------------- | -------------------- |
  | `switch.knob`       | `switch.thumb`       |
  | `switch.small.knob` | `switch.small.thumb` |
  | `slider.knob`       | `slider.thumb`       |
  | `rail`              | `track`              |
  | `slider.rail`       | `slider.track`       |
  | `indicator`         | `dot`                |

- **One control slot has one name: a face, an edge, and a size.** A theme written for v0.17 renames these keys; there are no aliases for the old names. No resolved value changes: every theme renders as before. A slot's fill is `face`, its stroke is `edge` (the same `EdgeSpec` a track's edge uses, `width` included), and the thumb's held state is named after what holds it.

  | Before                                                                 | After                                                        |
  | ---------------------------------------------------------------------- | ------------------------------------------------------------ |
  | `switch.thumb.background` / `.border`                                  | `switch.thumb.face` / `.edge`                                |
  | `switch.thumb.checkedBackground` / `checkedBorder` / `checkedGradient` | `switch.thumb.checked.face` / `.edge` / `.gradient`          |
  | `switch.thumb.pressed` (size) / `pressedOpacity`                       | `switch.thumb.press` / `pressOpacity`                        |
  | `switch.track` (a size) / `switch.small.track`                         | `switch.size` / `switch.small.size`                          |
  | `slider.track` (a thickness) / `slider.thumb.background` / `.border`   | `slider.height` / `slider.thumb.face` / `.edge`              |
  | `slider.thumb.pressed` (size) / `pressedBackground` / `pressedOpacity` | `slider.thumb.dragging` / `draggingFace` / `draggingOpacity` |
  | `field.ground` / `field.hover.ground` / `field.focus.ground`           | `field.face` / `field.hover.face` / `field.focus.face`       |
  | `badge.field.ground`                                                   | `badge.field.face`                                           |
  | `button.selected`                                                      | `button.pressed`                                             |
  | `choice.radioChecked`                                                  | `choice.radio.checked`                                       |
  | `track.edge` (a colour)                                                | `track.edge` (an `EdgeSpec`: `color` and `width`)            |

  Component props keep their names: `Button.selected`, the `selected:` state variant and `feedback.selected` are unchanged.

- **Surface roles go from eleven to nine.** A theme written against v0.17 renames these keys. `fill` folds into the primary surface: `surface("fill")` readers read `primary`, and the NSH Gallery theme's gradient, border and edge now sit on `primary`, so its filled buttons, selected buttons and checked boxes take the gradient face. `plate` is the selected tab's plate, so it moves to the `tabs` control slot. Colour roles, cssVars, Tone `accent` and button variants are unchanged.

  | Before                  | After                       |
  | ----------------------- | --------------------------- |
  | `surfaces.fill`         | `surfaces.primary` (folded) |
  | `surfaces.plate`        | `controls.tabs.indicator`   |
  | `surfaces.inverse`      | `surfaces.hint`             |
  | `surfaces.accent`       | `surfaces.primary`          |
  | `{ surface: "accent" }` | `{ surface: "primary" }`    |
  | `material.plate`        | `material.indicator`        |

- **`menuItemNote` returns the note's class and style.** A menu row's trailing note (`menuItemNote(o?)`) returns `{ class, style }` like a row's look: its ink is a `text-faint` / `text-destructive` class, so an app's `class` reaches it and a destructive row's note follows the row's ink, and its type role stays in the style. Spreading it into a `style` no longer works — pass `class={note.class}` and `style={note.style}`, as `MenuShortcut`, `MenuItem`'s description and `ColorFields` do.

- **Requires NSH CLI v0.9.0.** `engines.nsh` is `v0.9.0`. Nothing else a user passes changes, except `RichEditor`'s `classes.listMarker`, which `nsh/base` split in 0.9.0: pass `classes.bulletMarker` and `classes.orderedMarker` instead.

- **`buttonLabel` takes the options alone, and `toggleLabel` sets the type alone.** The label's ink and weight are the control's classes, so nothing left of a label depends on the variant: `buttonLabel(o?)` (it took the variant first) and `toggleLabel(o?)` (it returned a `fontWeight`) are the type and nothing else. A view that draws its own label writes the ink and weight where the control is drawn, or keeps its own `style` — the label follows the control by inheritance.

- **The look core is its own registry item, and lib modules import only downward.** `utils` is now values, `AsText`, `pointer` and `partTestID`; the class and style split, `joinClass` / `mergeClasses`, the state writers, the part map, `selectionClass` and `stateProps` live in the new `look` item, and `createMeasure` in the new `measure` item. `nsh add` pulls both in with every component that imports them, so a fresh install is unchanged. A project that already copied `utils.tsx` and then runs `nsh add` on a component upgrades the copy as usual — the known consumer — so its old copy no longer has the look helpers while the new files import `lib/look`; it must add `look` (and `measure`) in the same step. No aliases or re-exports keep the old locations alive. `check:ui` now holds `lib/` to four import layers (0 `utils`, `look`, `state`, `measure`, `haptics`; 1 `feedback`, `motion`, `sizes`, `surface`, `popup`, `icons`; 2 family looks and shapes; components above) and requires every `lib/` module to name its layer.

### Added

- **`stateProps` gives a self-drawn part its accessibility state in one place.** `stateProps({ selected, checked, expanded, busy, current, disabled, … }, { decorative })` (new `lib/look` item) writes `accessibilityState` and the web `aria-*` attributes; app props still win after it, and `decorative: true` keeps a purely visual part out of the accessibility tree. Components that paint selection, the current page, expansion or progress now read it instead of spelling the two platforms' fields out. `createMeasure()` (new `lib/measure` item) reads a view once into width, height and page-position signals, writing only what changed.

- **A lens answers its backdrop, its size and the pointer.** Three knobs on the `optics` shader, all optional:

  - `optics.adaptive` (0 to 1, default `0`) deepens the tint over a bright backdrop and lifts it over a dark one, hue untouched, so one semantic tint keeps its label readable on either page.
  - The refraction band is capped at 35% of the frame's short side (`LENS_EDGE_SHARE`), so a 24pt slider thumb shows a thin edge instead of a shell twice its radius thick.
  - A pointer on the frame sets `uniforms.light`: a soft pool of light where the pointer is, plus the edge nearest it; reduced motion and a release leave the theme's studio light standing. `<MaterialLayer>` takes no pointer of its own, so a host that lays one under its view passes `uniforms.light` from its own pointer events.

  A page draws at most four lenses at once (`LENS_BUDGET`, issue #839): each costs a backdrop picture and a pass, and the fifth is past where the eye reads them, so it draws its tint instead — the same degrade as a lens inside a lens. `<SurfaceFrame>` and `<MaterialLayer>` take `bare` for a host that paints no fill of its own (the frame paints the tint it draws no optics over, so a lens that waits for a slot keeps its fill), and a slider's thumb is drawn that way: its ring is the shader's, not a doubled fill under it.

- **`TabsTrigger` takes an `icon`, and a tab with an icon and no children is an icon-only segment.** The icon (a lucide node or an image source) sits before the label; with no children it is the whole segment — a square as tall as the plate, with no label padding — so give the tab an `accessibilityLabel`. The same icon crosses over as the indicator arrives, as it does on a label tab.

### Fixed

- **`AvatarGroup` rings the avatars it holds, in the page background.** The group draws the cut that sets an avatar into the one it overlaps — a 2-point ring in `colors.background`, the same as the overflow circle's, as a class, so an `Avatar`'s `class` goes over it — instead of leaving each avatar's border, radius and ground to the app. An avatar outside a group keeps its identity ring alone, and `overflowStyle` still sizes the overflow.
- **A frame without a lens no longer wears pointer handlers.** `SurfaceFrame` put `onMouseEnter`, `onMouseMove`, `onMouseLeave`, `onPressDown` and `onPressUp` on every frame it made — a card, an inset, any `ThemedSurface` without optics — and a press handler of its own can change hit-testing and how a press reaches what holds it: a `ThemedSurface` inside a `Pressable` swallowed the press. The handlers now hang only on a look whose optics reads `uniforms.light` (decided from the look the frame was given, at mount), so a press under a plain surface reaches the pressable around it.

- **A material inside a material is drawn as a tint, not as a second sheet of glass.** A `<ThemedSurface>` preset, a glass card or any material face nested in another material keeps its fill, edge, corner and shadow and draws no `backdropFilter`, blur, shader or platform material: a second blur washed the page out twice, and the optics shader samples no pixels of a nested blur, so it drew its edge over black. A material look's `backdrop` on the view is dropped the same way, and components that paint a material look themselves (`Carousel`'s glass arrows, the refresh indicator, the dock, a select's raised face) go through it. Floating layers (`overlay`, `modal`, `hint`) keep their own material wherever they are: they open over the frame, not in it.

- **The button family's ink, label weight and state faces are classes, so an app's `class` restyles them.** `Button`, `IconButton`, `RoundButton`, `Toggle`, `ToggleGroup` and `ButtonGroup` write the label's ink (the resting one, the chosen one under `selected:` / `aria-pressed:`, the disabled one under `disabled:`) and the label's weight on the control instead of the `Text`, so `<Toggle class="aria-pressed:text-destructive">` recolours a pressed label, `<Button selected class="selected:text-brand">` a chosen one, and `buttonLabel` / `toggleLabel` set the type alone. The chosen face's fill, edge and clearing of a material face are `selected:` / `aria-pressed:` classes, and many themes' disabled face is `disabled:` classes, with `selectedStyle` and `pressedStyle` carrying the one part no class draws (the chosen ground's shadow). `Button`'s open-trigger fill is `aria-expanded:` classes, and `expanded` now reaches `nsh/base`: a `Button` you make a trigger yourself announces the open state and lights while open, where before it kept its rest look. A pressed `Toggle` still takes no hover fill: the `hover:` class is left out while it is on.

- **A tab's label weight is the theme's, as a class.** The selected label's weight (`controls.tabs.selectedWeight`) and the label role's weight are classes on the tab, like its ink, so an app's `class="selected:font-bold"` restyles the label when the tab is selected; before, the label's inline `fontWeight` won over every class. `lookClasses` now carries `fontWeight` as `font-[…]` wherever a look states it.

- **An app's `checked:` class now overrides a choice control's checked fill.** `Checkbox`, `RadioGroupItem` and `RadioRing` paint a checked face with state classes instead of the component's own inline style, so a class the app joins after them wins. A face that also paints a material sets `background-image`; clear it with `checked:bg-none` along with the colour (`checked:bg-none checked:bg-destructive`).

- **A list, menu and disclosure row's look is classes, so an app's `class` reaches every part of the row.** `listRow` states its corner and its pointer, pressed and disabled faces as classes (a `hover:bg-…`, an `active:` and a `disabled:` opacity) instead of style, and the menu row (`menuItemLook`, `SubmenuRow`) and a disclosure's trigger (`disclosureTriggerLook`) state their ink, radius and padding the same way, so an app's plain `class` and its `hover:` / `active:` / `disabled:` classes win over them; before, those faces were style and no class could. The highlight a pointer or the keyboard puts on a menu or list row stays the row's own classes: `focus:` while it is highlighted (`focus:bg-… focus:border-…`, the theme's `list.item.highlight`) and `hover:` under the pointer, so an app's `focus:bg-destructive` or `hover:bg-destructive` wins while it lights up — a plain `class` only paints it at rest, and `style` wins over both. A submenu's row keeps its deeper disabled fade (`feedback.disabled.triggerOpacity`), now through `disabled:opacity-[…]`. `menuItemNote`'s ink, `MenuLabel`'s and a submenu's back row's weight, and `ListboxHeader`'s and `ListboxEmpty`'s ink are classes too. A select's `searchable` field is the popup's own look (the theme's field well; `searchClass` / `searchStyle` over it) and a combobox's `footer` its own box (a hairline above it; `footerClass` / `footerStyle` over it), so a demo or an app no longer draws the well and the rule itself.

## v0.17.0 — 2026-12-09

### Breaking

- **Callbacks report the value and its change details.** `onValueChange(value, details)`, `onCheckedChange(checked, details)`, `onPressedChange(pressed, details)`, `onOpenChange(open, details)` and the rest take the value, then a `ChangeDetails` (`{ reason, source, event? }`) where they took an event object. `details.reason` is `nsh/base`'s own reason where base names one (`"triggerPress"`, `"closePress"`), this layer's name where the part decides (`"item-press"`, `"press"`), and `"none"` where base reported the change without saying why — that becomes a reason once `nsh/base` reports one.
- **Buttons: `busy` → `pending`.** `Button` and the parts that take a button's props (`IconButton`, `ButtonGroup` items, `AlertDialogTrigger` and `AlertDialogAction`, `DialogTrigger` and `DialogClose`, `PopoverTrigger`, `SheetTrigger`, `TooltipTrigger`, `MenuTrigger`, `ComboboxTrigger`) report work in progress with `pending` instead of `busy`.
- **Fields: `readonly` → `readOnly`, and `OtpInput`'s `length` → `maxLength`.** `Input`, `InputGroupInput`, `InputGroupTextarea` and `NumberInput` say `readOnly` (the base's `readonly` is mapped onto it), and the one-time code says how many cells it has with `maxLength`.
- **Choice controls report the new value, not an event.** `Switch` and `SystemSwitch` call `onCheckedChange(checked, details)`; `Checkbox` and `RadioGroupItem` call `onCheckedChange(checked, details)`; `Toggle` calls `onPressedChange(pressed, details)`; `Slider` calls `onValueChange(value, details)` and `onValueCommit(value, details)`; `Tabs` and `SystemSegmentedControl` call `onValueChange(value, details)`. `Checkbox` takes `checked: boolean | "indeterminate"` instead of the `indeterminate` prop, and `Slider`'s `showValue`, `valueClass` and `valueStyle` are the `SliderValue` part. Where `nsh/base` reports a change without saying why, `details.reason` is `"none"`.
- **Pickers report the chosen value, not an event.** `Select`, `Combobox`, `DatePicker` and `SystemDateTimePicker` call `onValueChange(value, details)` (a `Combobox` with `multiple`: `string[]`); a `DatePicker` range's start is `onValueChangeStart(value, details)`. `ColorPopover` calls `onValueChange({ value, formatted }, details)`, `onValueCommit({ value, formatted }, details)` and `onFormatChange(format, details)`, and so do the panel's fields for the format. A choice carries `reason: "none"` in `details`: `nsh/base` reports no reason for one.
- **Menus, context menus and the command palette report the chosen row.** `MenuButton`, `Command` and `ContextMenuContent` call `onSelect(id, details)` instead of `onSelect({ id })`; `MenuItem`, `MenuCheckboxItem`, `MenuRadioItem` and `ContextMenuItem` call `onSelect(details)`. `details.reason` is `"none"`: `nsh/base` and a platform menu carry no reason for a choice.
- **The pager and the navigation stack report the value.** `Pagination` calls `onPageChange(page, details)` instead of `onChange({ page })`; `NavStack` keeps `onChange` and calls it `onChange(routes, details)` instead of `onChange({ routes })`. `details.reason` is `"none"`: `nsh/base` carries no reason for either move.
- **The display family reports the value, not an event.** `Accordion` and `Calendar` call `onValueChange(value, details)` (`Calendar`'s range start: `onValueChangeStart`); `Carousel` calls `onChange(index, details)`, `DiffView` `onChange(change, details)`, `SplitView` and `SplitViewTrigger` `onColumnVisibilityChange(columnVisibility, details)`, and `CollapsingHeader` `onHeightsChange(heights, details)`. `details.reason` is `"none"`: `nsh/base` carries no reason for these.
- **The editors say `onValueChange` and `readOnly`.** `Editor` calls `onValueChange(value, details)` instead of `onChange({ value })` (`details.reason` is `"none"`: `nsh/base` carries no reason for an edit), and `RichEditor` takes `readOnly` for `nsh/base`'s `editable: false`.
- **The table and the tree report the value.** `DataTable` calls `onSelectionChange(selection, details)` instead of `onSelectionChange({ selection })`, and `Tree`'s `onExpandedChange(expanded, details)`, `onSelectedChange(selected, details)`, `onExpand(id, details)`, `onCollapse(id, details)` and `onAction(id, details)` take the value where they took an event. `details.reason` is `"none"`: `nsh/base` carries no reason for these.
- **Overlays report the open state in the standard's form.** `Dialog`, `AlertDialog`, `Sheet`, `Popover`, `Tooltip`, `Menu`, `ContextMenu`, `Select`, `Combobox`, `DatePicker`, `Collapsible`, `TraceCollapsible` and `ToolbarOverflow` call `onOpenChange(open, details)` with the reason in `details.reason`, instead of a single event object.
- **Overlay positioning uses the standard's names.** `PopoverContent`, `Tooltip`, `TooltipContent`, `MenuContent`, `ContextMenuContent`, `SelectContent`, `ComboboxContent`, `DatePickerContent` and `ToolbarOverflow` take `side` (`nsh/base`'s `placement`), `align`, `sideOffset` (its `offset`: the gap between the panel and its trigger) and `collisionPadding` (its `margin`: how far the panel keeps off the window's edges); `MenuSubContent` takes `sideOffset`, and `ToolbarOverflow` also gains `side`. The defaults stay where they were (`side="bottom"` and `align="start"` on a menu and a popover, `top` and `center` on a tooltip). `alignOffset` is not offered: `nsh/base` has no offset along the panel's edge to map it onto.

### Fixed

- **Dividers use one role and stay visible but quiet.** `Separator`, the pane dividers of `ResizablePanels` and `DockArea`, the tab bar and header rules, the `Command` and `RichEditor` rules, table footers, `Marker` rules and the `EmojiPicker` rules now draw `colors.line`; outlines keep `border` / `input`. `line` over the page, a card, a popover and the chrome face stays at 1.15 to 1.65 contrast (invariant 7c): Apple light drops from 1.71 to 1.42 (alpha 0.29 to 0.2), Material dark from 1.99 to 1.51 (L 0.39805 to 0.33), NSH Gallery and WinUI light are darkened (L 0.92 to 0.89) so the chrome rule shows, NSH Gallery dark and WinUI dark are lightened (L 0.309 to 0.335, 0.317 to 0.36) so the pane rules show.
- **A press-stretch button lays out its content as the button says.** Under a theme that stretches presses (Apple), the counter-scale wrapper of `Button`, `IconButton` and `Toggle` was only as wide as its content and used the look's centred row, so a caller's `justifyContent`, `gap` or `flex: 1` child (the Command trigger's key cap) no longer reached the children. The wrapper now fills the host's content box and carries the host's own layout, as `Pressable` already did; `PressStretchContent` takes `host` and `hostClass`.

### Changed

- **A control's hover and press looks are `hover:` and `active:` classes, so an app's `class` restyles them.** `Button`, `IconButton`, `RoundButton`, `Toggle`, `Pressable`, the fields (`Input`, `InputGroup`, `NumberInput`, `TimeField`, `Combobox`), the select and date picker triggers, the menu and accordion rows, `Tabs`, the choice cards, a toast's close, the carousel arrows, the sidebar button of `SplitView` and the caption buttons of `TitleBar` state their hover and press fill, edge and opacity as classes after the resting ones, and the app's `class` comes after them, so `<Button class="hover:bg-destructive" />` paints the destructive ground under the pointer. What no class says, such as a press transform or a shade, stays in `hoverStyle` / `activeStyle`, which still win over the classes. The comments that said NSH keeps a `hover:` class on a view the pointer has left are corrected (#792).

- **A `Slider`'s `class` and `style` now own the rail's shell, and its readout sits in that shell.** `Slider` lays the rail and its children (a `SliderValue`) in a view of its own — a row beside a horizontal rail, a column beside a vertical one — so `class` (its layout, its gap) and `style` (a width) place the readout with the rail, and `nsh/base` fills the rail it is given. The rail keeps its own props (`thumbClass`, `trackClass`, …), and every appearance is unchanged where the app set none of these.
- **An identity's colours come from the theme.** `identityColor(key)` in `packages/theme` hashes a key to one of twelve OkLCH hues and returns its ground, edge and ink for the current appearance; `Avatar` calls it instead of carrying the colour formula, so a theme can take the role over. `avatarIdentity` is gone from `avatar`: call `identityColor(name)` from the theme, which returns the same `{ background, foreground, border }`. Avatar pixels are unchanged in all six themes.

- **`SheetContent` takes `bodyClass`, and the panel's ink reaches the body.** `bodyClass` goes on the scrolling body (the `Scroll` and its content) after the look's classes, so an app's fill, padding or text ink restyles it; it has no effect with `scroll={false}`, where the body is the app's own. A text class on `popupClass` now reaches the text the body holds, because the body is made inside the `Scroll` that draws it. Looks are unchanged.
- **An app's `tint-*` class recolours an icon in a `Button`, an `IconButton`, a menu row and a `TabTitle`.** An image icon (an icon set's SVG) takes its ink as a `tint-*` class on the image instead of a `tintColor` style, and the control hands the `tint-*` classes of its own `class` (`tint-destructive`, `hover:tint-…`) to the icon, after the look's, so they win; before, the ink was a prop and no class reached it. `Icon` and `IconLabel` take `class` for this. A tint is not inherited, so it is the icon's own class that carries it. Lucide nodes (`icon={X}`) are still drawn on a canvas, which no class reaches: drawing them as template images moves their edge pixels, so they keep their ink until `currentColor` reaches canvas drawing upstream (longbridge/nsh#5077, #5078). Looks are pixel-identical in the six themes, light and dark.

- **The display family draws its look as classes.** `Card`, `Item`, `Alert`, `Empty`, `Badge`, `Status`, `Stat`, `Spinner`, `Skeleton`, `RefreshIndicator`, `Avatar` and `Progress` put their ground, edge, ink, corners and state variants in classes, so an app's `class` (and the new `dotClass` / `labelClass` / `valueClass` / `unitClass` / `noteClass` / `chipClass` parts) restyles them where they are used; shadows, transforms, transitions, materials, sizes and layout stay styles. Every component's rendering is otherwise unchanged in every theme.

- **`Tabs`, `TabTitle` and `TabsContent` draw their look as classes, so an app's `class` restyles them.** A tab list's track (its face, edge and corner) and the plate that marks the selected tab (`indicatorClass`), a tab's own box (corner and edge) and its resting, `selected:` and `disabled:` ink and its dim, an underlined strip's accent line (`indicatorClass`) and the hairline under it, and the count capsule's fill, edge, corner and ink are classes (`lookClasses`), and the app's own `class` comes after them, so `<TabsList class="bg-destructive">`, `<TabsTrigger class="text-brand">`, `selected:text-brand` and `<TabsList variant="line" ruleClass="bg-border">` now work; before, the inline `style` beat every class and `class` did nothing. A label sets no ink of its own, so the tab's ink reaches it by inheritance, resting and chosen; `TabsList` gains `ruleClass` for the hairline under a `line` list and `TabsTrigger` `countClass` for the count capsule. `style` still wins over both, the hover and press looks are `hover:` and `active:` classes too (see below), and `focusVisibleStyle` stays a style, and the strip's geometry, the plate's exact blur and the count capsule's size stay style. Every other paint is unchanged in the six themes, light and dark; the pixels that move are the edges of the label glyphs, a shade apart, because their ink now reaches them by inheritance from the tab's class instead of as a colour of their own. The label eases its inherited ink between the resting and the chosen one with a `transition-colors` of its own (NSH eases no text colour inherited from the tab, longbridge/nsh#5076), as the style did before.
- **`Accordion`, `Collapsible`, `Separator`, `Tree` and `Carousel` draw their look as classes, so an app's `class` restyles them.** A trigger's fill, edge and ink, a separator's line, a tree row's fill and selection background, a carousel arrow's face and edge, a dot's circle and the current page's dot are classes (`lookClasses`), and the app's own class comes after them: `<AccordionTrigger class="bg-destructive" />`, `<Separator class="bg-muted" />`, `<CarouselPrevious class="rounded-none" />`, `selected:bg-…` on a carousel dot. `style` still wins over both, and the rows', arrows' and dots' hover and press looks are `hover:` and `active:` classes too (see below), and their `focusVisibleStyle` stays a style. Two looks keep a style where they must: the accordion's disabled trigger fades as a style, because that row is a plain view with no `disabled` state to key a class on, and a disabled carousel arrow does the same. `CarouselDot` now spreads the rest of its props, so a `testID` reaches it. Looks are pixel-identical in the six themes, light and dark.
- **`Toggle`, `ToggleGroup`, `Toolbar`, `ButtonGroup`, `Pressable`, `Link`, `Breadcrumb`, `Kbd`, `Label`, `Pagination`, `EmojiPicker` and `ColorPicker` draw their look as classes, so an app's `class` restyles them.** The fill, edge, corner, ink and opacity of the resting, `selected:`, `checked:`, `aria-pressed:`, `aria-expanded:`, `aria-busy:`, `aria-invalid:`, `disabled:` and `focus-visible:` states are classes (`lookClasses`) on the host of each part, and the app's `class` comes after them, so `<Toggle class="aria-pressed:bg-destructive" />`, `<Kbd class="bg-destructive" />` and `<Label class="text-brand">` now work; before, the inline `style` beat every class and `class` did nothing. A group's start and end corners and widths are classes too, so `ButtonGroup` joins move with the app's `class`, and so are a `Toolbar`'s and a `ToggleGroup`'s inset track's fill, edge and corner, so `<Toolbar class="bg-destructive" />` restyles the bar itself. `style` still wins over both, and the hover and press looks are `hover:` and `active:` classes too (see below). The look is unchanged: page by page, against the previous build, in the six themes, light and dark. `toggleLabel` no longer takes `pressed`: a toggle's label takes the toggle's ink by inheritance, so an app's `class` restyles it, and `toggleLabel` sets the type alone.

- **`Button`, `IconButton` and `RoundButton` draw their look as classes, so an app's `class` restyles them.** The fill, edge, corner, ink and opacity of the resting, `focus-visible` and `disabled` states are classes (`lookClasses`) and the app's `class` comes after them, so `<Button class="rounded-none border-2 bg-destructive" />` and `selected:bg-…` now work; before, the inline `style` beat every class and `class` did nothing. `style` still wins over both. Hover and press are `hover:` and `active:` classes too (see below), so an app's `class` overrides them. Looks are pixel-identical in the six themes, light and dark.

- **`Input`, `InputGroup`, `NumberInput`, `TimeField`, `OtpInput` and `Field` draw their look as classes, so an app's `class` restyles them.** The fill, edge, corner, ink and opacity of the resting, `aria-invalid:`, `focus:` and `disabled:` states are classes (`lookClasses`), and the app's `class` comes after them, so `<Input class="bg-destructive" />`, `<FieldLabel class="text-brand">` and a form-wide `disabled:bg-…` now work; before, the inline `style` beat every class. A theme that turns a disabled field over to its own brushes (`feedback.disabled.replaceFace`, Material and WinUI) draws that face with no fade, as before. `style` still wins over both, and the hover look is a `hover:` class too (see below), and `focusStyle` stays a style. Looks are pixel-identical in the six themes, light and dark. `joinClass` now treats an empty string as absent, so a look that says it has no class never drops the one it is joined with.
- **`Switch`, `Checkbox`, `RadioGroup` and `Slider` draw their look as classes too, so an app's `class` restyles them.** The track and knob of a switch, the box or ring of a checkbox and a radio, the rail, the run and the thumb of a slider state their fill, edge, corner and ink as classes (`lookClasses`) under NSH's state prefixes (`checked:`, `disabled:`, `focus-visible:`), and the app's own class comes after them: `<Switch trackClass="bg-destructive" />`, `<Checkbox indicatorClass="rounded-none" />`, `<Slider thumbClass="rounded-[4px]" />`. `style` still wins over both, `hoverStyle` / `activeStyle` stay whole styles, and a MaterialLayer's corner follows the app's own thumb class. Looks are pixel-identical in the six themes, light and dark.
- **`Attachment`, `Bubble`, `Message`, `MessageScroller`, `CodeBlock`, `DiffView`, `Editor`, `RichEditor`, `Terminal`, `TextView`, `Trace`, `Marker` and `Plot` draw their look as classes, so an app's `class` restyles them.** Fills, edges, corners, ink and opacity are classes (`lookClasses`), the app's `class` comes after them and state variants (`disabled:`, `aria-busy:`, …) follow the component's own state; `style` still wins over both. Fill and ink colors that are a mix of two theme colors (`tints`, `alpha`, the diff view's washes) stay inline styles, because a `color-mix()` value is not a class NSH understands. `TraceCollapsibleTrigger` no longer takes `disabledStyle`; override its disabled look with a `disabled:` class (its focus ring is a shadow, so `focusVisibleStyle` stays). Looks are pixel-identical in the six themes, light and dark.

- **`Menu`, `ContextMenu`, `Command` and `Listbox` draw their look as classes too, so an app's `class` restyles them.** A menu row, label, separator and popup, a command's box and rows (`class` / `itemClass` / `listClass`) and a listbox's popup, rows and section headers state their fill, ink, edge, corner and opacity as classes (`lookClasses`) under NSH's state prefixes (`checked:`, `disabled:`, `focus:`, `focus-visible:`), and the app's own class comes after them: `<MenuItem class="bg-destructive">`, `<MenuCheckboxItem class="checked:bg-…">`, `<Command class="bg-destructive" itemClass="text-brand">`. A menu row's ink is part of its look, so a `<Text>` child inherits it instead of the platform's black. `style` still wins over both, and `hoverStyle` / `activeStyle` stay whole styles. Looks are pixel-identical in the six themes, light and dark, except a custom `<Text>` child of a menu or context-menu row, which was black and now takes the row's ink.

- **`Dialog`, `Sheet`, `Popover` and `ImageViewer` draw their look as classes, so an app's `class` restyles the panel they paint.** The fill, edge, corner and ink of a dialog's card and its scrim, a sheet's panel and grabber, a popover's surface, and the image viewer's ground, caption and close chip are classes (`lookClasses`), and the app's `class` comes after them, so `<DialogContent class="bg-destructive">`, `<SheetContent class="rounded-t-[28px]">` and `<ImageViewer groundClass="bg-brand" />` now work; before, the inline `style` beat every class. `class` on `DialogContent`, `SheetContent` and `PopoverContent` lands on the panel they paint, and a `MaterialLayer`'s corner follows the app's own corner class. `style` still wins over both. `dialogPage()` is a part too: it returns the page's `class` and `style`, so a page of the app's own takes both (`<DialogContent class={page.class} style={page.style}>`). A tooltip's bubble draws its ground, edge and ink as classes too, read where it is drawn, so `<TooltipContent class="bg-destructive">` restyles it and a theme switch recolours a bubble that is shown; a shortcut's and a note's muted ink is a class on its text, and the shadow, blur and glass stay styles. Looks are pixel-identical in the six themes, light and dark.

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
- **`Resizable`, `DockArea`, `SplitView`, `NavStack`, `TitleBar`, `CollapsingHeader` and `Toast` draw their look as classes, so an app's `class` restyles them.** A pane's handle line, a dock's tab-bar rule and drop target, a page's header bar and title, a window's bar, content row and caption buttons, a collapsing header's ground, cover and text, and a toast's card, title, description and progress bar state their fill, edge, corner, ink and opacity as classes (`lookClasses`); the app's `class` (and each part's own: `contentClass`, `handleClass`, `tabBarClass`, …) comes after them, so `<Toast class="bg-destructive">` and `<PageHeader class="text-brand">` now work where the inline `style` used to win. `dividerLine` returns the line's `class` and `style`, not one style. The traffic lights' hues and their ink move out of `title-bar.tsx` into the theme package's `windowChrome` (a platform constant, exported from `@shadcn-nsh/theme`, not a theme role). `NavPage` states only its layout: `nsh/base` paints the page's content on `colors.background` over it, so the fill it used to set was never drawn. `style` still wins over every class, and `hoverStyle` / `activeStyle` stay whole styles. Looks are pixel-identical in the six themes, light and dark.

- **`Select` and `Combobox` draw their look as classes, so an app's `class` restyles them.** The fill, edge, corner, ink and opacity of the resting, `aria-invalid:`, `focus:`/`focus-within:`, `disabled:` and open (`aria-expanded:`) states are classes (`lookClasses`) on the trigger, the field, the chips and the rows, and an app's `class` (and the list's `itemClass`, for its rows) comes after them, so `<SelectTrigger class="bg-destructive">`, `itemClass="selected:text-destructive"` and a chip's `class` now work; before, the inline `style` beat every class and `class` did nothing. `style` still wins over both. Hover and press are `hover:` and `active:` classes too (see below), so an app's `class` overrides them. A disabled combobox fades by a style on its root: `nsh/base`'s combobox view carries no `disabled` state to target from a class. Looks are pixel-identical in the six themes, light and dark.

- **`Calendar`, `DatePicker` and `Table` draw their look as classes, so an app's `class` restyles them.** A weekday's ink, the range band, the preview cover, the header arrows, the month buttons, the date picker's popup, presets, time row and separator, a trigger's well, and a table head's or cell's ink are classes (`lookClasses`), and the app's `class` comes after them, so `<DatePickerTrigger class="bg-destructive" />`, `selected:` on a calendar day and `<TableCell class="text-brand">` now work. `Calendar`'s `itemClass` and the date picker's part classes now join the look's instead of replacing it. `style` still wins over both. A day's square keeps its corner and hairline in style: with a continuous corner curve, a radius set by a class draws the outline a hair differently. A selected `TableRow` is styled through its `selected` prop (with the app's `class` after it): `nsh/base`'s row carries no selected state, so `selected:` does not reach it (#787). Looks are pixel-identical in the six themes, light and dark.

- **A frame's `class` states its corner for the shader in more forms.** `rounded-[0.5rem]` (NSH's rem is 16 points), `rounded-full` and the logical sides (`rounded-s-*`, `rounded-e-*`, `rounded-ss-*`, `-se-`, `-ee-`, `-es-`, read left to right) now reach a surface's corner as the class draws them.

### Removed

- **The theme package no longer exports internals nothing uses.** `MATERIAL_PRESETS`, `isMaterialPresetId`, `READABLE_TEXT`, `elevationScale` and `gradientCss` are module-private now, and `isDecorativeMaterial` and `DEFAULT_PRESET` (which nothing read) are gone (check an id against `DECORATIVE_MATERIALS`).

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

- **The dates family draws its look as classes.** `Calendar`, `DatePicker` and `Table` write their fill, edge, corner and ink as classes (`SystemDateTimePicker` and `DataTable` already did), so the `class` you give a part comes after theirs and restyles it — a `Calendar`'s `itemClass`, a date picker's `popupClass`, `presetsClass`, `presetClass`, `presetDescriptionClass`, `timeClass` and `separatorClass`, a table cell's own ink included, and a selected row's fill — while `style` still wins over both. A day's range band, the header's arrows and the months' buttons name their corners in classes rather than styles, and a weekday's muted ink is a class; nothing changes on screen. A day's square keeps its corner and hairline in style: with a continuous corner curve a radius given by a class redraws the disc's outline a hair differently. A trigger's well — the ground a `Select` and a date picker share — is a class too, so `<DatePickerTrigger class="bg-destructive" />` and a `SelectTrigger`'s `class` paint it; an outlined trigger's face and a disabled field's stay styles.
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
