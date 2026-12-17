// Same-family alignment: field controls at sm/default/lg, then actions at the same variants and
// sizes. Each field row is the same control at a step, so a field and a Button of one size share
// their height.
import { colors } from "@shadcn-nsh/theme";
import { Plus } from "lucide";
import { Text, View } from "nsh";

import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  ColorPopover,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Dialog,
  DialogTrigger,
  FileInput,
  FileInputTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  IconButton,
  Input,
  InputGroup,
  InputGroupInput,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NumberInput,
  OtpInput,
  Pagination,
  PasswordInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetTrigger,
  TimeField,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../packages/ui";

type Size = "sm" | "default" | "lg";
type Variant = "default" | "secondary" | "outline" | "ghost" | "destructive";

const sizes: readonly Size[] = ["sm", "default", "lg"];
const variants: readonly Variant[] = ["default", "secondary", "outline", "ghost", "destructive"];

function fieldControls(size: Size) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <Input
        testID={`align-input-${size}`}
        size={size}
        defaultValue="Text"
        style={{ width: 140 }}
      />
      <View testID={`align-password-${size}`}>
        <PasswordInput
          size={size}
          defaultValue="secret"
          accessibilityLabel="Password"
          style={{ width: 140 }}
        />
      </View>
      <InputGroup size={size} testID={`align-group-${size}`} style={{ width: 140 }}>
        <InputGroupInput accessibilityLabel="Group" defaultValue="Group" />
      </InputGroup>
      <Select defaultValue="a">
        <SelectTrigger
          testID={`align-select-${size}`}
          size={size}
          accessibilityLabel="Select"
          style={{ width: 140 }}
        >
          <SelectValue placeholder="Choose" />
        </SelectTrigger>
        <SelectContent listAccessibilityLabel="Select options">
          <SelectItem value="a">Alpha</SelectItem>
        </SelectContent>
      </Select>
      <View testID={`align-combobox-${size}`} style={{ width: 140 }}>
        <Combobox size={size} defaultValue="a" placeholder="Choose">
          <ComboboxTrigger accessibilityLabel="Combobox" />
          <ComboboxContent accessibilityLabel="Combobox options" style={{ width: 140 }}>
            <ComboboxItem value="a">Alpha</ComboboxItem>
          </ComboboxContent>
        </Combobox>
      </View>
      <NumberInput
        testID={`align-number-${size}`}
        size={size}
        accessibilityLabel="Quantity"
        defaultValue={1}
        style={{ width: 140 }}
      />
      <OtpInput testID={`align-otp-${size}`} size={size} maxLength={1} accessibilityLabel="Code" />
      <DatePicker defaultValue="2026-01-02">
        <DatePickerTrigger testID={`align-date-${size}`} size={size}>
          Jan 2
        </DatePickerTrigger>
        <DatePickerContent />
      </DatePicker>
      <TimeField
        testID={`align-time-${size}`}
        size={size}
        defaultValue="09:30"
        accessibilityLabel="Time"
        style={{ width: 140 }}
      />
      <FileInput size={size}>
        <FileInputTrigger testID={`align-file-${size}`}>Choose file</FileInputTrigger>
      </FileInput>
      <ColorPopover
        testID={`align-color-${size}`}
        size={size}
        name="Color"
        value="#336699"
        style={{ width: 140 }}
      />
      <View testID={`align-pagination-${size}`}>
        <Pagination
          size={size}
          page={2}
          totalPages={5}
          accessibilityLabel={`Pagination ${size}`}
          previousAccessibilityLabel="Previous"
          nextAccessibilityLabel="Next"
        />
      </View>
      <View testID={`align-pagination-outline-${size}`}>
        <Pagination
          size={size}
          variant="outline"
          page={2}
          totalPages={5}
          accessibilityLabel={`Outline pagination ${size}`}
          previousAccessibilityLabel="Previous"
          nextAccessibilityLabel="Next"
        />
      </View>
    </View>
  );
}

function variantActions(variant: Variant) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <Button testID={`align-button-${variant}-default`} variant={variant} size="default">
        Button
      </Button>
      {variant === "default" ? null : (
        <IconButton
          testID={`align-icon-${variant}-default`}
          variant={variant}
          size="default"
          icon={Plus}
          accessibilityLabel={`${variant} icon`}
        />
      )}
      <Dialog>
        <DialogTrigger testID={`align-dialog-${variant}-default`} variant={variant} size="default">
          Dialog
        </DialogTrigger>
      </Dialog>
      <Menu>
        <MenuTrigger testID={`align-menu-${variant}-default`} variant={variant} size="default">
          Menu
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="a">Item</MenuItem>
        </MenuContent>
      </Menu>
    </View>
  );
}

function sizeActions(size: Size) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <Button testID={`align-button-size-${size}`} variant="secondary" size={size}>
        Button
      </Button>
      <IconButton
        testID={`align-icon-size-${size}`}
        variant="secondary"
        size={size}
        icon={Plus}
        accessibilityLabel={`${size} icon`}
      />
      <Dialog>
        <DialogTrigger testID={`align-dialog-size-${size}`} variant="secondary" size={size}>
          Dialog
        </DialogTrigger>
      </Dialog>
      <Sheet>
        <SheetTrigger testID={`align-sheet-size-${size}`} variant="secondary" size={size}>
          Sheet
        </SheetTrigger>
      </Sheet>
      <Popover>
        <PopoverTrigger testID={`align-popover-size-${size}`} variant="secondary" size={size}>
          Popover
        </PopoverTrigger>
        <PopoverContent>
          <Text>Panel</Text>
        </PopoverContent>
      </Popover>
      <HoverCard>
        <HoverCardTrigger testID={`align-hovercard-size-${size}`} variant="secondary" size={size}>
          Hover card
        </HoverCardTrigger>
        <HoverCardContent>
          <Text>Panel</Text>
        </HoverCardContent>
      </HoverCard>
      <Menu>
        <MenuTrigger testID={`align-menu-size-${size}`} variant="secondary" size={size}>
          Menu
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="a">Item</MenuItem>
        </MenuContent>
      </Menu>
      <Tooltip>
        <TooltipTrigger testID={`align-tooltip-size-${size}`} variant="secondary" size={size}>
          Tooltip
        </TooltipTrigger>
        <TooltipContent>Hint</TooltipContent>
      </Tooltip>
    </View>
  );
}

function fieldRow(size: Size) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 11, color: colors.mutedForeground }}>Fields · {size}</Text>
      {fieldControls(size)}
    </View>
  );
}

function variantRow(variant: Variant) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{variant}</Text>
      {variantActions(variant)}
    </View>
  );
}

function sizeRow(size: Size) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{size}</Text>
      {sizeActions(size)}
    </View>
  );
}

export function AlignmentBoard() {
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        Field controls take sm, default and lg; each row's fields are as tall as the Button of the
        same size. Actions follow each size.
      </Text>
      {sizes.map((size) => fieldRow(size))}
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        Actions · variants at default size
      </Text>
      {variants.map((variant) => variantRow(variant))}
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        Actions · sizes at secondary variant
      </Text>
      {sizes.map((size) => sizeRow(size))}
    </View>
  );
}
