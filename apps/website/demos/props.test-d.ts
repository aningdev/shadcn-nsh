/**
 * Every shell keeps the base props it claims to pass through. A missing base prop is a
 * type error here, caught by `nsh check apps/website/demos`.
 *
 * Each assertion names, on purpose, the base props the shell does not carry: they are on the
 * composition root (a dialog's `open` is the root's), or replaced by another prop (`selected`
 * by the tab's `value`). A base prop that disappears from a shell by accident is not in that
 * list, so the assertion fails.
 *
 * Not applicable, listed here on purpose:
 *   - `badge`, `stat`, `status`, `spinner`, `plot`: pure upstream components (and
 *     plot's look helpers) with no `nsh/base` control underneath, so there is no base props
 *     type to keep. The pure view parts' own view props are asserted below.
 *   - `card`, `field`, `item`: composed of plain views and texts (`ViewProps`, `TextProps`),
 *     which carry no behaviour of their own; their axes are asserted below.
 *   - `color-picker`, `emoji-picker`: fixed compositions that wire `nsh/base` parts with
 *     their own props (a color panel's value and format, an emoji panel's selection); they do
 *     not claim a base props pass-through.
 *   - `code-block`: `nsh/base`'s Editor is internal to `CodeBlockContent`, which takes `nsh`'s
 *     Scroll props; no part claims the Editor's props.
 *   - the facades' roots and triggers (`Dialog`, `Sheet`, `Menu`, …): they hold state and
 *     slots and expose their own props; the part that wraps a base control is asserted below.
 *
 * `scripts/lint/props-coverage.test.ts` reads this file: a component that imports `nsh/base` is
 * either a `KeepsBase` assertion here or in that test's `NOT_APPLICABLE` list.
 */
import type { ViewRef } from "nsh";
import type {
  AccordionHeaderProps as BaseAccordionHeaderProps,
  AccordionItemProps as BaseAccordionItemProps,
  AccordionPanelProps as BaseAccordionPanelProps,
  AccordionProps as BaseAccordionProps,
  AccordionTriggerProps as BaseAccordionTriggerProps,
  AlertDialogOptions as BaseAlertDialogOptions,
  AvatarGroupProps as BaseAvatarGroupProps,
  AvatarProps as BaseAvatarProps,
  ButtonProps as BaseButtonProps,
  CalendarProps as BaseCalendarProps,
  CarouselContentProps as BaseCarouselContentProps,
  CarouselItemProps as BaseCarouselItemProps,
  CarouselNextProps as BaseCarouselNextProps,
  CarouselPaginationItemProps as BaseCarouselPaginationItemProps,
  CarouselPaginationProps as BaseCarouselPaginationProps,
  CarouselPreviousProps as BaseCarouselPreviousProps,
  CarouselProps as BaseCarouselProps,
  CheckboxProps as BaseCheckboxProps,
  CollapsibleProps as BaseCollapsibleProps,
  ComboboxProps as BaseComboboxProps,
  CommandProps as BaseCommandProps,
  ContextMenuProps as BaseContextMenuProps,
  DataTableProps as BaseDataTableProps,
  DatePickerProps as BaseDatePickerProps,
  DialogProps as BaseDialogProps,
  DiffViewProps as BaseDiffViewProps,
  DockAreaProps as BaseDockAreaProps,
  EditorProps as BaseEditorProps,
  HoverCardProps as BaseHoverCardProps,
  InputProps as BaseInputProps,
  LinkProps as BaseLinkProps,
  MenuBarProps as BaseMenuBarProps,
  MenuButtonProps as BaseMenuButtonProps,
  MenuItemProps as BaseMenuItemProps,
  MenuProps as BaseMenuProps,
  MenuSeparatorProps as BaseMenuSeparatorProps,
  NumberInputProps as BaseNumberInputProps,
  OtpInputProps as BaseOtpInputProps,
  PaginationProps as BasePaginationProps,
  PopoverProps as BasePopoverProps,
  ProgressProps as BaseProgressProps,
  RadioGroupProps as BaseRadioGroupProps,
  RadioProps as BaseRadioGroupItemProps,
  ResizablePanelGroupProps as BaseResizablePanelGroupProps,
  ResizablePanelProps as BaseResizablePanelProps,
  RichEditorProps as BaseRichEditorProps,
  ScrollbarProps as BaseScrollbarProps,
  SelectProps as BaseSelectProps,
  SheetProps as BaseSheetProps,
  ShortcutInputProps as BaseShortcutInputProps,
  SliderProps as BaseSliderProps,
  SplitViewProps as BaseSplitViewProps,
  NavPageProps as BaseNavPageProps,
  NavStackProps as BaseNavStackProps,
  SubmenuProps as BaseSubmenuProps,
  SwitchProps as BaseSwitchProps,
  TabProps as BaseTabProps,
  TableBodyProps as BaseTableBodyProps,
  TableCaptionProps as BaseTableCaptionProps,
  TableCellProps as BaseTableCellProps,
  TableFooterProps as BaseTableFooterProps,
  TableHeadProps as BaseTableHeadProps,
  TableHeaderProps as BaseTableHeaderProps,
  TableProps as BaseTableProps,
  TableRowProps as BaseTableRowProps,
  TabsProps as BaseTabsProps,
  TextViewProps as BaseTextViewProps,
  TerminalProps as BaseTerminalProps,
  TimeFieldProps as BaseTimeFieldProps,
  TitleBarProps as BaseTitleBarProps,
  ToastProps as BaseToastProps,
  ToggleGroupProps as BaseToggleGroupProps,
  ToggleProps as BaseToggleProps,
  ToolbarGroupProps as BaseToolbarGroupProps,
  ToolbarProps as BaseToolbarProps,
  ToolbarSeparatorProps as BaseToolbarSeparatorProps,
  TooltipProps as BaseTooltipProps,
  TreeProps as BaseTreeProps,
} from "nsh/base";

import type {
  AlertDialogTriggerProps,
  CollapsingHeaderBackdropProps,
  CollapsingHeaderBarProps,
  CollapsingHeaderDescriptionProps,
  CollapsingHeaderTitleProps,
  ComboboxChipProps,
  ComboboxChipRemoveProps,
  ComboboxGroupProps,
  ComboboxTriggerProps,
  ContextMenuTriggerProps,
  DatePickerTriggerProps,
  DialogCloseProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogTitleProps,
  DialogTriggerProps,
  HoverCardContentProps,
  HoverCardProps,
  HoverCardTriggerProps,
  IconProps,
  PopoverDescriptionProps,
  PopoverHeaderProps,
  PopoverTitleProps,
  PopoverTriggerProps,
  SheetCloseProps,
  SheetDescriptionProps,
  SheetFooterProps,
  SheetHeaderProps,
  SheetTitleProps,
  SheetTriggerProps,
  SpinnerProps,
  SplitViewHeaderProps,
  SplitViewTriggerProps,
  StatProps,
  StatusProps,
  ToolbarItemProps,
  ToolbarOverflowProps,
  TooltipRowProps,
  TooltipTriggerProps,
  TreeRowProps,
} from "@/packages/ui";
import type { AlertDialogRole } from "@/packages/ui/alert-dialog";
import type { CommandEntry, CommandGroup, CommandItem, CommandRef } from "@/packages/ui/command";
import type {
  DockAreaLayout,
  DockAreaRef,
  DockDropIndicator,
  DockInfo,
  DockNode,
  DockPanel,
  DockPanelOptions,
  DockPlacement,
  DockTabValue,
  DockTarget,
} from "@/packages/ui/dock-area";
import type {
  ButtonSize,
  ButtonVariant,
  FieldLegendVariant,
  FieldOrientation,
  ItemMediaVariant,
  ItemSize,
  ItemVariant,
  ToggleVariant,
} from "@/packages/ui/index";
import type {
  AccordionHeaderProps,
  AccordionItemProps,
  AccordionPanelProps,
  AccordionProps,
  AccordionTriggerProps,
  AlertDialogContentProps,
  AvatarGroupProps,
  AvatarProps,
  BadgeProps,
  BreadcrumbLinkProps,
  BubbleButtonProps,
  BubbleLinkProps,
  ButtonProps,
  CalendarProps,
  CarouselContentProps,
  CarouselItemProps,
  CarouselNextProps,
  CarouselPaginationItemProps,
  CarouselPaginationProps,
  CarouselPreviousProps,
  CarouselProps,
  CheckboxProps,
  CodeBlockContentProps,
  EditorProps,
  CollapsibleContentProps,
  ComboboxContentProps,
  CommandProps,
  ContextMenuContentProps,
  DataTableProps,
  DatePickerContentProps,
  DialogContentProps,
  DiffViewProps,
  DockAreaProps,
  IconButtonProps,
  InputGroupInputProps,
  InputGroupTextareaProps,
  InputProps,
  LinkProps,
  MenuAnchorProps,
  MenuButtonProps,
  MenubarProps,
  MenuCheckboxItemProps,
  MenuContentProps,
  MenuGroupProps,
  MenuItemProps,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuSeparatorProps,
  MenuShortcutProps,
  MenuSubContentProps,
  MenuTriggerProps,
  NavPageProps,
  NavStackProps,
  NumberInputProps,
  OtpInputProps,
  PaginationProps,
  PopoverContentProps,
  PressableProps,
  ProgressProps,
  RatingProps,
  RadioGroupProps,
  RadioGroupItemProps,
  ResizablePanelGroupProps,
  ResizablePanelProps,
  RichEditorProps,
  RoundButtonProps,
  ScrollbarProps,
  SegmentedControlProps,
  SegmentedControlItemProps,
  SelectContentProps,
  SelectTriggerProps,
  SheetContentProps,
  ShortcutInputProps,
  SliderProps,
  SplitViewProps,
  SplitViewColumnProps,
  SwitchProps,
  TableBodyProps,
  TableCaptionProps,
  TableCellProps,
  TableFooterProps,
  TableHeadProps,
  TableHeaderProps,
  TableProps,
  TableRowProps,
  TabsListProps,
  TabsTriggerProps,
  TerminalProps,
  TextViewProps,
  TimeFieldProps,
  TitleBarProps,
  ToastProps,
  TraceButtonProps,
  TraceCollapsibleContentProps,
  TraceLinkProps,
  ToggleGroupProps,
  ToggleProps,
  ToolbarGroupProps,
  ToolbarProps,
  ToolbarSeparatorProps,
  TooltipContentProps,
  TreeProps,
} from "@/packages/ui/index";
import type { MenuOpenChangeReason } from "@/packages/ui/menu";
import type { TextViewClasses, TextViewImage, TextViewRef } from "@/packages/ui/text-view";

type Assert<T extends true> = T;

/** A part takes the three props every node of its own accepts: a class, a test id, a screen-reader name. */
type TakesViewProps<P> = [Exclude<"class" | "testID" | "accessibilityLabel", keyof P>] extends [
  never,
]
  ? true
  : false;

/**
 * After dropping the base keys the shell owns elsewhere, every remaining base prop is still
 * one of the shell's, with a type the base's fits into. The shell's own axes (a tab's
 * `value`, a button's `variant`) are not looked at: they are additions, not omissions.
 */
type KeepsBase<Base, Shell, Dropped extends PropertyKey> = [
  Exclude<Exclude<keyof Base, Dropped>, keyof Shell>,
] extends [never]
  ? Omit<Base, Dropped> extends Pick<Shell, Extract<keyof Shell, keyof Base>>
    ? true
    : false
  : false;

/** `AccordionProps`. */
type _accordion = Assert<KeepsBase<BaseAccordionProps, AccordionProps, "onChange">>;
/** `AccordionItemProps`. */
type _accordionItem = Assert<KeepsBase<BaseAccordionItemProps, AccordionItemProps, never>>;
/** `AccordionHeaderProps`. */
type _accordionHeader = Assert<KeepsBase<BaseAccordionHeaderProps, AccordionHeaderProps, never>>;
/** `AccordionTriggerProps`. */
type _accordionTrigger = Assert<KeepsBase<BaseAccordionTriggerProps, AccordionTriggerProps, never>>;
/** `AccordionPanelProps`. */
type _accordionPanel = Assert<KeepsBase<BaseAccordionPanelProps, AccordionPanelProps, never>>;
/** `AlertDialogContentProps` — the root holds the open state, and the parts fill what the box
 * shows: the title, the message and the buttons. An alert is a card in the middle of the window,
 * or the system's own alert, and it waits for one of its buttons: a dismissal closes it nowhere,
 * so the base's dismissal options have nothing to configure. A sheet that a dismissal closes is a
 * `Sheet role="alertdialog"`. */
type _alertDialogContent = Assert<
  KeepsBase<
    BaseAlertDialogOptions,
    AlertDialogContentProps,
    "title" | "description" | "actions" | "presentation" | "closeOnEscape" | "closeOnBackdropPress"
  >
>;
/** `AvatarProps`. */
type _avatar = Assert<KeepsBase<BaseAvatarProps, AvatarProps, never>>;
/** `AvatarGroupProps`. */
type _avatarGroup = Assert<KeepsBase<BaseAvatarGroupProps, AvatarGroupProps, never>>;
/** `ButtonProps` — busy is this library's `pending`, and a button that stays chosen is a
 * `Toggle`, not the base's `selected`. */
type _button = Assert<
  KeepsBase<BaseButtonProps, ButtonProps, "busy" | "selected" | "selectedStyle">
>;
/** `IconButtonProps` — every base prop. `accessibilityLabel` is required here, over the base's
 * optional one: the check meets the base's own form, and the `@ts-expect-error` below holds the
 * required one. */
type _iconButton = Assert<
  KeepsBase<
    BaseButtonProps,
    Omit<IconButtonProps, "accessibilityLabel"> & Pick<BaseButtonProps, "accessibilityLabel">,
    "busy" | "selected" | "selectedStyle"
  >
>;
/** `RoundButtonProps` — as `IconButtonProps`, with `accessibilityLabel` required. */
type _roundButton = Assert<
  KeepsBase<
    BaseButtonProps,
    Omit<RoundButtonProps, "accessibilityLabel"> & Pick<BaseButtonProps, "accessibilityLabel">,
    "busy" | "selected" | "selectedStyle"
  >
>;
/** `BreadcrumbLinkProps` — `nsh/base`'s Link is the step; `children` is the step's own name. */
type _breadcrumbLink = Assert<KeepsBase<BaseLinkProps, BreadcrumbLinkProps, "children">>;
/** `BubbleButtonProps` — a turn's own words are the button's content, and its label says what the
 * press does rather than repeating them. */
type _bubbleButton = Assert<
  KeepsBase<
    BaseButtonProps,
    Omit<BubbleButtonProps, "accessibilityLabel"> & Pick<BaseButtonProps, "accessibilityLabel">,
    "children" | "role"
  >
>;
/** `BubbleLinkProps` — as a `BubbleButton`'s, on a link. */
type _bubbleLink = Assert<
  KeepsBase<
    BaseLinkProps,
    Omit<BubbleLinkProps, "accessibilityLabel"> & Pick<BaseLinkProps, "accessibilityLabel">,
    "children"
  >
>;
/** `CalendarProps`. */
type _calendar = Assert<KeepsBase<BaseCalendarProps, CalendarProps, "onChange" | "onChangeStart">>;
/** `CarouselProps`. */
type _carousel = Assert<KeepsBase<BaseCarouselProps, CarouselProps, "onChange">>;
/** `CarouselContentProps`. */
type _carouselContent = Assert<KeepsBase<BaseCarouselContentProps, CarouselContentProps, never>>;
/** `CarouselItemProps`. */
type _carouselItem = Assert<KeepsBase<BaseCarouselItemProps, CarouselItemProps, never>>;
/** `CarouselPaginationProps`. */
type _carouselPagination = Assert<
  KeepsBase<BaseCarouselPaginationProps, CarouselPaginationProps, never>
>;
/** `CarouselPaginationItemProps`. */
type _carouselPaginationItem = Assert<
  KeepsBase<BaseCarouselPaginationItemProps, CarouselPaginationItemProps, never>
>;
/** `CarouselPreviousProps`. */
type _carouselPrevious = Assert<KeepsBase<BaseCarouselPreviousProps, CarouselPreviousProps, never>>;
/** `CarouselNextProps`. */
type _carouselNext = Assert<KeepsBase<BaseCarouselNextProps, CarouselNextProps, never>>;
/** `CheckboxProps`. */
type _checkbox = Assert<
  KeepsBase<
    BaseCheckboxProps,
    CheckboxProps,
    "checked" | "defaultChecked" | "indeterminate" | "onChange"
  >
>;
/** `CollapsibleContentProps` — the root holds `open`; children are the content. */
type _collapsibleContent = Assert<
  KeepsBase<BaseCollapsibleProps, CollapsibleContentProps, "content" | "open">
>;
/** `ComboboxContentProps` — the root holds the value, the items and the trigger. */
type _comboboxContent = Assert<
  KeepsBase<
    BaseComboboxProps,
    ComboboxContentProps,
    | "cleanable"
    | "defaultOpen"
    | "defaultValue"
    | "disabled"
    | "multiple"
    | "onCancel"
    | "onChange"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "offset"
    | "margin"
    | "placement"
    | "placeholder"
    | "triggerButton"
    | "value"
  >
>;
/** `CommandProps` — `onSelect` reports the id, not the event. */
type _command = Assert<KeepsBase<BaseCommandProps, CommandProps, "onSelect">>;
/** `ContextMenuContentProps` — the root holds the trigger and the open state. */
type _contextMenuContent = Assert<
  KeepsBase<
    BaseContextMenuProps,
    ContextMenuContentProps,
    | "disabled"
    | "onCancel"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "onSelect"
    | "open"
    | "offset"
    | "margin"
    | "trigger"
  >
>;
/** `DatePickerContentProps` — the root holds the value and the trigger. */
type _datePickerContent = Assert<
  KeepsBase<
    BaseDatePickerProps,
    DatePickerContentProps,
    | "cleanable"
    | "defaultOpen"
    | "defaultValue"
    | "disabled"
    | "onCancel"
    | "onChange"
    | "onChangeStart"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "offset"
    | "margin"
    | "placement"
    | "trigger"
    | "value"
  >
>;
/** `DataTableProps` — `nsh/base`'s table props, under this part's name. */
type _dataTable = Assert<
  KeepsBase<BaseDataTableProps<unknown>, DataTableProps<unknown>, "onSelectionChange">
>;
/** `DialogContentProps` — the root holds the open state, and a card has no use for the heights a
 * sheet rests at, its grabber or a dismissal by swipe: those are `Sheet`'s. */
type _dialogContent = Assert<
  KeepsBase<
    BaseDialogProps,
    DialogContentProps,
    | "onCancel"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "presentation"
    | "detents"
    | "detent"
    | "defaultDetent"
    | "onDetentChange"
    | "largestUndimmedDetent"
    | "grabber"
    | "closeOnSwipe"
  >
>;
/** `DiffViewProps`. */
type _diffView = Assert<KeepsBase<BaseDiffViewProps, DiffViewProps, "onChange">>;
/** `DockAreaProps`. */
type _dockArea = Assert<KeepsBase<BaseDockAreaProps, DockAreaProps, never>>;
/** `EditorProps`. */
type _editor = Assert<KeepsBase<BaseEditorProps, EditorProps, "onChange">>;
/** `RichEditorProps`. */
type _richEditor = Assert<KeepsBase<BaseRichEditorProps, RichEditorProps, "editable">>;
/** `InputProps` — the base's `readonly` is this library's `readOnly`, and its `onChange` is `onValueChange`. */
type _input = Assert<KeepsBase<BaseInputProps, InputProps, "onChange" | "readonly">>;
/** `InputGroupInputProps` — the group holds the control's `ref`, to put the keys in it from an addon, and `readonly` is its `readOnly`. */
type _inputGroupInput = Assert<
  KeepsBase<BaseInputProps, InputGroupInputProps, "onChange" | "ref" | "readonly">
>;
/** `InputGroupTextareaProps` — as `InputGroupInputProps`, and `multiline` is the part's own. */
type _inputGroupTextarea = Assert<
  KeepsBase<BaseInputProps, InputGroupTextareaProps, "multiline" | "onChange" | "ref" | "readonly">
>;
/** `LinkProps`. */
type _link = Assert<KeepsBase<BaseLinkProps, LinkProps, never>>;
/** `MenubarProps` — the six class slots are this shell's look, not the base's. */
type _menubar = Assert<
  KeepsBase<
    BaseMenuBarProps,
    MenubarProps,
    "checkClass" | "itemClass" | "popupClass" | "separatorClass" | "shortcutClass" | "titleClass"
  >
>;
/** `MenuContentProps` — the root holds the trigger and the open state. */
type _menuContent = Assert<
  KeepsBase<
    BaseMenuProps,
    MenuContentProps,
    | "defaultOpen"
    | "margin"
    | "offset"
    | "onCancel"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "placement"
    | "trigger"
  >
>;
/** `MenuItemProps` — a row's look is settled here; a check mark belongs to the parts that check. */
type _menuItem = Assert<
  KeepsBase<
    BaseMenuItemProps,
    MenuItemProps,
    | "onSelect"
    | "checked"
    | "checkedStyle"
    | "role"
    | "indicator"
    | "indicatorClass"
    | "indicatorStyle"
  >
>;
/** `MenuCheckboxItemProps` — the value is the part's own, and it draws the mark. */
type _menuCheckboxItem = Assert<
  KeepsBase<
    BaseMenuItemProps,
    MenuCheckboxItemProps,
    | "onSelect"
    | "checked"
    | "checkedStyle"
    | "role"
    | "indicator"
    | "indicatorClass"
    | "indicatorStyle"
  >
>;
/** `MenuRadioItemProps` — a radio is "on" at `value`, and its group owns which one is checked. */
type _menuRadioItem = Assert<
  KeepsBase<
    BaseMenuItemProps,
    MenuRadioItemProps,
    | "onSelect"
    | "checked"
    | "checkedStyle"
    | "role"
    | "indicator"
    | "indicatorClass"
    | "indicatorStyle"
  >
>;
/** `MenuRadioGroupProps` takes the three props every part does. */
type _menuRadioGroup = Assert<TakesViewProps<MenuRadioGroupProps>>;
/** `MenuGroupProps` takes the three props every part does. */
type _menuGroup = Assert<TakesViewProps<MenuGroupProps>>;
/** `MenuShortcutProps` takes the three props every part does. */
type _menuShortcut = Assert<TakesViewProps<MenuShortcutProps>>;
/** `MenuAnchorProps` is a point and nothing else: the view it places has nothing to style, name or find. */
type _menuAnchor = Assert<[keyof MenuAnchorProps] extends ["x" | "y"] ? true : false>;
/** `MenuButtonProps` — `onSelect` reports the id, not the event. */
type _menuButton = Assert<KeepsBase<BaseMenuButtonProps, MenuButtonProps, "onSelect">>;
/** `MenuSeparatorProps`. */
type _menuSeparator = Assert<KeepsBase<BaseMenuSeparatorProps, MenuSeparatorProps, never>>;
/** `MenuSubContentProps` — the submenu root holds the trigger. */
type _menuSubContent = Assert<
  KeepsBase<BaseSubmenuProps, MenuSubContentProps, "trigger" | "offset">
>;
/** `NavStackProps` — the routes come back as a value, in the standard's form. */
type _navStack = Assert<KeepsBase<BaseNavStackProps<unknown>, NavStackProps<unknown>, "onChange">>;
/** `NavPageProps` — the stack's header is this page's own. */
type _navPage = Assert<KeepsBase<BaseNavPageProps, NavPageProps, "header">>;
/** `NumberInputProps` — the base's `readonly` is this library's `readOnly`; `onChange` is `onValueChange`. */
type _numberInput = Assert<
  KeepsBase<BaseNumberInputProps, NumberInputProps, "readonly" | "onChange">
>;
/** `OtpInputProps` — the base's `length` is this library's `maxLength`; `onChange` is `onValueChange`. */
type _otpInput = Assert<KeepsBase<BaseOtpInputProps, OtpInputProps, "length" | "onChange">>;
/** `PaginationProps` — the page comes back as a value, in the standard's form. */
type _pagination = Assert<KeepsBase<BasePaginationProps, PaginationProps, "onChange">>;
/** `HoverCardContentProps` — the root holds the trigger, the open state and the delays. */
type _hoverCardContent = Assert<
  KeepsBase<
    BaseHoverCardProps,
    HoverCardContentProps,
    | "defaultOpen"
    | "margin"
    | "offset"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "placement"
    | "trigger"
  >
>;
/** `HoverCardProps` — the root holds the delays the base control takes on its content. */
type _hoverCard = Assert<
  [Exclude<"openDelay" | "closeDelay", keyof HoverCardProps>] extends [never] ? true : false
>;
/** `PopoverContentProps` — the root holds the trigger and the open state. */
type _popoverContent = Assert<
  KeepsBase<
    BasePopoverProps,
    PopoverContentProps,
    | "defaultOpen"
    | "margin"
    | "offset"
    | "onCancel"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "placement"
    | "trigger"
  >
>;
/** `PressableProps` — a pressable has no chosen state of its own. */
type _pressable = Assert<KeepsBase<BaseButtonProps, PressableProps, "selected" | "selectedStyle">>;
/** `ProgressProps`. */
type _progress = Assert<KeepsBase<BaseProgressProps, ProgressProps, never>>;
/** `RadioGroupProps`. */
type _radioGroup = Assert<KeepsBase<BaseRadioGroupProps, RadioGroupProps, never>>;
/** `RadioGroupItemProps`. */
type _radio = Assert<
  KeepsBase<BaseRadioGroupItemProps, RadioGroupItemProps, "checked" | "onChange">
>;
/** `RatingProps` — the rating is the stars it draws, not children, and always a row. */
type _rating = Assert<KeepsBase<BaseRadioGroupProps, RatingProps, "axis" | "children">>;
/** `ResizablePanelGroupProps`. */
type _resizablePanelGroup = Assert<
  KeepsBase<BaseResizablePanelGroupProps, ResizablePanelGroupProps, never>
>;
/** `ResizablePanelProps`. */
type _resizablePanel = Assert<KeepsBase<BaseResizablePanelProps, ResizablePanelProps, never>>;
/** `ScrollbarProps`. */
type _scrollbar = Assert<KeepsBase<BaseScrollbarProps, ScrollbarProps, never>>;
/** `SegmentedControlProps` — the control is the segments it is given, not children. */
type _segmentedControl = Assert<
  KeepsBase<BaseRadioGroupProps, SegmentedControlProps, "axis" | "children">
>;
/** `SegmentedControlItemProps`. */
type _segmentedControlItem = Assert<
  KeepsBase<
    BaseRadioGroupItemProps,
    SegmentedControlItemProps,
    "checked" | "checkedStyle" | "onChange" | "children"
  >
>;
/** `SelectContentProps` — the root holds the value and the trigger. */
type _selectContent = Assert<
  KeepsBase<
    BaseSelectProps,
    SelectContentProps,
    | "accessibilityLabel"
    | "cleanable"
    | "defaultOpen"
    | "defaultValue"
    | "disabled"
    | "onCancel"
    | "onChange"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "offset"
    | "margin"
    | "placement"
    | "placeholder"
    | "trigger"
    | "value"
  >
>;
/** `SheetContentProps` — the root holds the open state, and the footer is `SheetFooter`'s: a
 * part registers with the sheet rather than a prop carrying it. */
type _sheetContent = Assert<
  KeepsBase<
    BaseSheetProps,
    SheetContentProps,
    | "onCancel"
    | "onClose"
    | "onOpen"
    | "onOpenChange"
    | "open"
    | "side"
    | "popupClass"
    | "popupStyle"
    | "footer"
    | "footerClass"
    | "footerStyle"
    | "grabberClass"
    | "grabberStyle"
    | "grabberContent"
  >
>;
/** `ShortcutInputProps` — `onChange` is `onValueChange`. */
type _shortcutInput = Assert<KeepsBase<BaseShortcutInputProps, ShortcutInputProps, "onChange">>;
/** `SliderProps`. */
type _slider = Assert<KeepsBase<BaseSliderProps, SliderProps, "onChange" | "onChangeEnd">>;
/** `SplitViewProps`. */
type _splitView = Assert<KeepsBase<BaseSplitViewProps, SplitViewProps, "onColumnVisibilityChange">>;
/** `SplitViewColumnProps` — the column page keeps `nsh/base`'s NavPage. */
type _splitViewColumn = Assert<KeepsBase<BaseNavPageProps, SplitViewColumnProps, never>>;
/** `SwitchProps`. */
type _switch = Assert<KeepsBase<BaseSwitchProps, SwitchProps, "onChange">>;
/** `TableProps`. */
type _table = Assert<KeepsBase<BaseTableProps, TableProps, never>>;
/** `TableHeaderProps`. */
type _tableHeader = Assert<KeepsBase<BaseTableHeaderProps, TableHeaderProps, never>>;
/** `TableBodyProps`. */
type _tableBody = Assert<KeepsBase<BaseTableBodyProps, TableBodyProps, never>>;
/** `TableFooterProps`. */
type _tableFooter = Assert<KeepsBase<BaseTableFooterProps, TableFooterProps, never>>;
/** `TableRowProps`. */
type _tableRow = Assert<KeepsBase<BaseTableRowProps, TableRowProps, never>>;
/** `TableHeadProps`. */
type _tableHead = Assert<KeepsBase<BaseTableHeadProps, TableHeadProps, never>>;
/** `TableCellProps`. */
type _tableCell = Assert<KeepsBase<BaseTableCellProps, TableCellProps, never>>;
/** `TableCaptionProps`. */
type _tableCaption = Assert<KeepsBase<BaseTableCaptionProps, TableCaptionProps, never>>;
/** `TabsListProps`. */
type _tabsList = Assert<KeepsBase<BaseTabsProps, TabsListProps, never>>;
/** `TabsListProps` — `size` is the strip height. */
type _tabsSize = Assert<[Exclude<"size", keyof TabsListProps>] extends [never] ? true : false>;
/** `TabsTriggerProps` — the list's value selects the tab. */
type _tabsTrigger = Assert<KeepsBase<BaseTabProps, TabsTriggerProps, "selected">>;
/** `TerminalProps` — every base prop, plus the look's `variant`. */
type _terminal = Assert<KeepsBase<BaseTerminalProps, TerminalProps, never>>;
/** `TextViewProps` — `streamingCaret` also takes `true`, the library's caret. */
type _textView = Assert<KeepsBase<BaseTextViewProps, TextViewProps, "streamingCaret">>;
/** `TimeFieldProps` — `onChange` is `onValueChange`. */
type _timeField = Assert<KeepsBase<BaseTimeFieldProps, TimeFieldProps, "onChange">>;
/** `TitleBarProps` — every base prop; `contentStyle` is the part's own. */
type _titleBar = Assert<KeepsBase<BaseTitleBarProps, TitleBarProps, never>>;
/** `ToastProps`. */
type _toast = Assert<KeepsBase<BaseToastProps, ToastProps, never>>;
/** `ToggleGroupProps` — `axis` is the group's `orientation`. */
type _toggleGroup = Assert<KeepsBase<BaseToggleGroupProps, ToggleGroupProps, "axis">>;
/** `ToggleProps`. */
type _toggle = Assert<KeepsBase<BaseToggleProps, ToggleProps, "onChange">>;
/** `ToolbarProps`. */
type _toolbar = Assert<KeepsBase<BaseToolbarProps, ToolbarProps, never>>;
/** `ToolbarGroupProps`. */
type _toolbarGroup = Assert<KeepsBase<BaseToolbarGroupProps, ToolbarGroupProps, never>>;
/** `ToolbarSeparatorProps`. */
type _toolbarSeparator = Assert<KeepsBase<BaseToolbarSeparatorProps, ToolbarSeparatorProps, never>>;
/** `TooltipContentProps`. */
type _tooltipContent = Assert<
  KeepsBase<BaseTooltipProps, TooltipContentProps, "placement" | "offset" | "margin">
>;
/** `TraceButtonProps` — the step's parts are its content, and its label says what the press does
 * rather than repeating the step. */
type _traceButton = Assert<
  KeepsBase<
    BaseButtonProps,
    Omit<TraceButtonProps, "accessibilityLabel"> & Pick<BaseButtonProps, "accessibilityLabel">,
    "children" | "role"
  >
>;
/** `TraceLinkProps` — as a `TraceButton`'s, on a link. */
type _traceLink = Assert<
  KeepsBase<
    BaseLinkProps,
    Omit<TraceLinkProps, "accessibilityLabel"> & Pick<BaseLinkProps, "accessibilityLabel">,
    "children"
  >
>;
/** `TraceCollapsibleContentProps` — the root holds the open state (and whether it reveals), the
 * parts fill what the panel shows: its children. */
type _traceCollapsibleContent = Assert<
  KeepsBase<
    BaseCollapsibleProps,
    TraceCollapsibleContentProps,
    "open" | "content" | "children" | "reveal" | "revealSpring"
  >
>;
/** `TreeProps`. */
type _tree = Assert<
  KeepsBase<
    BaseTreeProps,
    TreeProps,
    "onExpandedChange" | "onSelectedChange" | "onExpand" | "onCollapse" | "onAction" | "onItemPress"
  >
>;

/**
 * Every part that draws a view or a text takes the props of the node it draws, whichever part of a
 * family it is: the open triggers and closes, the text and the blocks, and the plain views with no
 * control underneath.
 */
type _viewPropParts = [
  Assert<TakesViewProps<DialogTriggerProps>>,
  Assert<TakesViewProps<DialogCloseProps>>,
  Assert<TakesViewProps<DialogTitleProps>>,
  Assert<TakesViewProps<DialogDescriptionProps>>,
  Assert<TakesViewProps<DialogFooterProps>>,
  Assert<TakesViewProps<AlertDialogTriggerProps>>,
  Assert<TakesViewProps<SheetTriggerProps>>,
  Assert<TakesViewProps<SheetCloseProps>>,
  Assert<TakesViewProps<SheetHeaderProps>>,
  Assert<TakesViewProps<SheetFooterProps>>,
  Assert<TakesViewProps<SheetTitleProps>>,
  Assert<TakesViewProps<SheetDescriptionProps>>,
  Assert<TakesViewProps<PopoverTriggerProps>>,
  Assert<TakesViewProps<PopoverHeaderProps>>,
  Assert<TakesViewProps<PopoverTitleProps>>,
  Assert<TakesViewProps<PopoverDescriptionProps>>,
  Assert<TakesViewProps<HoverCardTriggerProps>>,
  Assert<TakesViewProps<TooltipTriggerProps>>,
  Assert<TakesViewProps<TooltipRowProps>>,
  Assert<TakesViewProps<MenuTriggerProps>>,
  Assert<TakesViewProps<ComboboxContentProps>>,
  Assert<TakesViewProps<ComboboxTriggerProps>>,
  Assert<TakesViewProps<ComboboxChipProps>>,
  Assert<TakesViewProps<ComboboxChipRemoveProps>>,
  Assert<TakesViewProps<ComboboxGroupProps>>,
  Assert<TakesViewProps<SelectTriggerProps>>,
  Assert<TakesViewProps<DatePickerTriggerProps>>,
  Assert<TakesViewProps<ContextMenuTriggerProps>>,
  Assert<TakesViewProps<StatProps>>,
  Assert<TakesViewProps<StatusProps>>,
  Assert<TakesViewProps<SpinnerProps>>,
  Assert<TakesViewProps<TreeRowProps>>,
  Assert<TakesViewProps<CollapsingHeaderBackdropProps>>,
  Assert<TakesViewProps<CollapsingHeaderDescriptionProps>>,
  Assert<TakesViewProps<CollapsingHeaderBarProps>>,
  Assert<TakesViewProps<CollapsingHeaderTitleProps>>,
  Assert<TakesViewProps<SplitViewHeaderProps>>,
  Assert<TakesViewProps<SplitViewTriggerProps>>,
  Assert<TakesViewProps<ToolbarItemProps>>,
  Assert<TakesViewProps<ToolbarOverflowProps>>,
];

/**
 * `#10`: the `nsh/base` types a shell's props, ref and callbacks name are exported by the
 * component's own file, so a call site names them from its copy and never imports `nsh/base`. The
 * tab is `DockTabValue` because `DockTab` is the component the tab is drawn with.
 */
const _dockAreaLayout: DockAreaLayout = {
  center: { type: "tabs", panels: ["readme"], activeIndex: 0 },
  left: { layout: { type: "tabs", panels: ["files"] }, size: 200, open: true },
};
const _dockNode: DockNode = { type: "split", axis: "horizontal", children: [], sizes: [null] };
const _dockPanel: DockPanel = { id: "readme" };
const _dockPanelOptions: DockPanelOptions = { id: "readme", visible: true };
const _dockTabValue: DockTabValue = {
  panel: "readme",
  group: 1,
  index: 0,
  active: true,
  closable: true,
  zoomed: false,
};
const _dockTarget: DockTarget = { group: 1, side: "left", index: 0 };
const _dockDropIndicator: DockDropIndicator = { group: 1, side: "left", index: null };
const _dockInfo: DockInfo = { placement: "left", open: true, size: 200, collapsible: true };
const _dockPlacement: DockPlacement = "center";
/** The refs, named where a call site takes one (`ref={…}`). */
const _dockAreaRef: DockAreaRef | null = null;
/** A block's content takes the selectable view itself, as a picker's trigger does. */
const _codeBlockContentRef: NonNullable<CodeBlockContentProps["ref"]> = null as unknown as ViewRef;

/** A palette's rows, sections and ref. */
const _commandItem: CommandItem = { id: "open", label: "Open", keywords: ["o"] };
const _commandEntry: CommandEntry = {
  id: "open",
  label: "Open",
  keywords: [],
  disabled: false,
  checked: false,
};
const _commandGroup: CommandGroup = { heading: "File" };
const _commandRef: CommandRef | null = null;

/** A text view's images and classes. */
const _textViewImage: TextViewImage = { src: "https://example.com/a.png", alt: "A", width: "50%" };
const _textViewClasses: TextViewClasses = { link: "text-primary-ink" };
const _textViewRef: TextViewRef | null = null;

/** The same treatment where the base's name is taken here: the reasons, the roles. */
const _menuReason: MenuOpenChangeReason = "cancel";
const _alertDialogRole: AlertDialogRole = "destructive";

/** An input's own axis, read off the props that declare it. */
type InputVariant = NonNullable<InputProps["variant"]>;

/**
 * The three families' axes (`#19`): each takes the words shadcn
 * has and no others, so a value from another design system is a type error at the call site.
 */
const _fieldOrientation: FieldOrientation = "responsive";
const _fieldLegendVariant: FieldLegendVariant = "label";
const _itemVariant: ItemVariant = "muted";
const _itemSize: ItemSize = "sm";
const _itemMediaVariant: ItemMediaVariant = "image";
/** An input's own axis: the field's fill and edge, a faint fill, or neither (`ghost`). */
const _inputGhost: InputVariant = "ghost";
/** A toggle is a bare `ghost` (the default), a field edge or a tinted chip: `default` is a button's. */
const _toggleGhost: ToggleVariant = "ghost";
// @ts-expect-error — a toggle is `ghost`, `outline` or `tinted`, not `default`.
const _toggleDefault: ToggleProps = { variant: "default" };
const _inputSoft: InputVariant = "soft";
const _inputDefault: InputVariant = "default";
// @ts-expect-error — an input is `default`, `soft` or `ghost`: `outline` is a button's.
const _inputOutline: InputVariant = "outline";
// @ts-expect-error — an input is `default`, `soft` or `ghost`, not `filled`.
const _inputFilled: InputVariant = "filled";
// @ts-expect-error — a field is `vertical`, `horizontal` or `responsive`, not stacked.
const _fieldStacked: FieldOrientation = "stacked";
// @ts-expect-error — a legend is `legend` or `label`, not `title`.
const _legendTitle: FieldLegendVariant = "title";
// @ts-expect-error — an item is `default`, `outline` or `muted`, not `bordered`.
const _itemBordered: ItemVariant = "bordered";
// @ts-expect-error — an item's sizes are `sm`, `md` and `lg`, not `xl`.
const _itemLg: ItemSize = "xl";
// @ts-expect-error — media is `default`, `icon` or `image`, not `avatar`.
const _mediaAvatar: ItemMediaVariant = "avatar";

/**
 * The values and props 0.3 dropped are not accepted: there are no aliases, so the compiler points
 * at the call site and the call site names the new word. Every line below fails without its
 * `@ts-expect-error`, which is the assertion.
 */
// @ts-expect-error — `primary` and `accent` are `default`.
const _droppedVariant: ButtonVariant = "primary";
// @ts-expect-error — `small` / `regular` / `large` are `sm` / `md` / `lg`.
const _droppedSize: ButtonSize = "small";
// @ts-expect-error — an icon button shows as chosen through the base's `selected`, not `on`.
const _iconButtonOn: IconButtonProps = { on: true };
// @ts-expect-error — a button that stays chosen is a `Toggle`, not `selected`.
const _buttonSelected: ButtonProps = { children: "Pin", selected: true };
// @ts-expect-error — an icon alone names nothing: `accessibilityLabel` is required.
const _iconButtonUnnamed: IconButtonProps = {};
// @ts-expect-error — a round icon button names nothing either: `accessibilityLabel` is required.
const _roundButtonUnnamed: RoundButtonProps = {};
/** Named, as every icon button must be. */
const _iconButtonNamed: IconButtonProps = { accessibilityLabel: "Search" };
// @ts-expect-error — a trigger's field or outline is a `variant`, not a `kind`.
const _selectTriggerKind: SelectTriggerProps = { kind: "outline" };
// @ts-expect-error — a box's size is `sm` / `md` / `lg`, not a scale.
const _checkboxScale: CheckboxProps = { scale: 0.8 };
// @ts-expect-error — a ring's size is `sm` / `md` / `lg`, not a scale.
const _radioScale: RadioGroupItemProps = { scale: 1.25 };
// @ts-expect-error — a ring is the radio's `default` variant, which needs no name.
const _radioRing: RadioGroupItemProps = { variant: "ring" };
// @ts-expect-error — a badge's edge is `variant="outline"`, not an `outline` prop.
const _badgeOutline: BadgeProps = { children: "Draft", outline: true };
// @ts-expect-error — a badge's word is its child, not `label`.
const _badgeLabel: BadgeProps = { children: "12", label: "12" };
// @ts-expect-error — a pager's edge is `variant="outline"`, not `outlined`.
const _paginationOutlined: PaginationProps = { page: 1, totalPages: 2, outlined: true };
// @ts-expect-error — a menu row's danger is `destructive`, not `danger`.
const _menuItemDanger: MenuItemProps = { danger: true };
// @ts-expect-error — an icon is a lucide node (`icon={ChevronRight}`), not a name.
const _iconName: IconProps = { name: "chevron" };

export {
  _alertDialogRole,
  _commandEntry,
  _commandGroup,
  _commandItem,
  _commandRef,
  _dockAreaLayout,
  _dockAreaRef,
  _dockDropIndicator,
  _dockInfo,
  _dockNode,
  _dockPanel,
  _dockPanelOptions,
  _dockPlacement,
  _dockTabValue,
  _dockTarget,
  _menuReason,
  _textViewClasses,
  _textViewImage,
  _textViewRef,
  _fieldLegendVariant,
  _fieldOrientation,
  _inputDefault,
  _inputGhost,
  _inputOutline,
  _inputFilled,
  _toggleGhost,
  _toggleDefault,
  _itemMediaVariant,
  _itemSize,
  _itemVariant,
  _fieldStacked,
  _legendTitle,
  _itemBordered,
  _itemLg,
  _mediaAvatar,
  _badgeLabel,
  _badgeOutline,
  _checkboxScale,
  _droppedSize,
  _droppedVariant,
  _iconButtonOn,
  _iconButtonUnnamed,
  _iconButtonNamed,
  _roundButtonUnnamed,
  _iconName,
  _menuItemDanger,
  _paginationOutlined,
  _radioRing,
  _radioScale,
  _selectTriggerKind,
};

export type {
  _accordion,
  _accordionItem,
  _accordionHeader,
  _accordionTrigger,
  _accordionPanel,
  _alertDialogContent,
  _avatar,
  _button,
  _iconButton,
  _roundButton,
  _calendar,
  _carousel,
  _carouselContent,
  _carouselItem,
  _carouselPagination,
  _carouselPaginationItem,
  _carouselPrevious,
  _carouselNext,
  _checkbox,
  _collapsibleContent,
  _comboboxContent,
  _command,
  _contextMenuContent,
  _datePickerContent,
  _dialogContent,
  _diffView,
  _dockArea,
  _editor,
  _richEditor,
  _hoverCard,
  _hoverCardContent,
  _input,
  _link,
  _menubar,
  _menuButton,
  _menuContent,
  _menuItem,
  _menuCheckboxItem,
  _menuRadioItem,
  _menuRadioGroup,
  _menuGroup,
  _menuShortcut,
  _menuAnchor,
  _menuSeparator,
  _menuSubContent,
  _numberInput,
  _otpInput,
  _pagination,
  _popoverContent,
  _pressable,
  _progress,
  _radioGroup,
  _radio,
  _rating,
  _resizablePanelGroup,
  _resizablePanel,
  _scrollbar,
  _segmentedControl,
  _segmentedControlItem,
  _selectContent,
  _sheetContent,
  _slider,
  _switch,
  _table,
  _tableHeader,
  _tableBody,
  _tableFooter,
  _tableRow,
  _tableHead,
  _tableCell,
  _tableCaption,
  _tabsList,
  _tabsSize,
  _tabsTrigger,
  _textView,
  _timeField,
  _toast,
  _toggleGroup,
  _toggle,
  _toolbar,
  _toolbarGroup,
  _toolbarSeparator,
  _tooltipContent,
  _tree,
  _viewPropParts,
};
