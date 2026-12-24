import { colors, stroke, surfaceBorderBottom } from "@shadcn-nsh/theme";
import { Clipboard, type JSX, signal, Text, View, windowSize } from "nsh";
import { isAvailable as hasWindow } from "nsh/desktop";

import { CORE_PALETTES, type PaletteId, PRESET_PALETTES } from "@/apps/showcase/lib/palettes";
import { Button, IconButton } from "@/packages/ui/button";
import { Check, Copy, Undo2 } from "@/packages/ui/lib/icons";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
} from "@/packages/ui/select";
import { TitleBar } from "@/packages/ui/title-bar";

import { toSource } from "../../lib/config";
import {
  type Appearance,
  appearance,
  config,
  resetConfig,
  setAppearance,
  updateConfig,
} from "../../lib/state";

const copyState = signal(false);

/** The base theme Select; shared by the desktop header and the compact Edit view. */
export function BaseSelect(props: { width?: number | "100%" }) {
  return (
    <View style={{ width: props.width ?? 150, flexShrink: 1 }}>
      <Select
        value={config().base}
        placeholder="Base theme"
        onValueChange={(next) => {
          if (next === null) return;
          updateConfig({ ...config(), base: next as PaletteId });
        }}
      >
        <SelectTrigger
          variant="default"
          accessibilityLabel="Base theme"
          style={{ width: "100%" }}
        />
        <SelectContent listAccessibilityLabel="Base theme">
          <SelectGroup>
            <SelectGroupLabel>Built-in</SelectGroupLabel>
            <Each of={CORE_PALETTES}>
              {(palette) => <SelectItem value={palette().id}>{palette().label}</SelectItem>}
            </Each>
          </SelectGroup>
          <SelectGroup>
            <SelectGroupLabel>Style presets</SelectGroupLabel>
            <Each of={PRESET_PALETTES}>
              {(palette) => <SelectItem value={palette().id}>{palette().label}</SelectItem>}
            </Each>
          </SelectGroup>
        </SelectContent>
      </Select>
    </View>
  );
}

function HeaderBar(props: { children: JSX.Element }) {
  const compact = () => windowSize().width < 760;
  const fill = () => ({ backgroundColor: colors.background });
  const edge = () => {
    const line = surfaceBorderBottom("chrome");
    return line === null ? {} : { borderBottomWidth: stroke.hairline, borderBottomColor: line };
  };
  return hasWindow ? (
    <TitleBar
      style={fill()}
      contentStyle={{ paddingHorizontal: compact() ? 12 : 16, paddingVertical: 6 }}
    >
      {props.children}
    </TitleBar>
  ) : (
    <View
      style={{ ...fill(), ...edge(), paddingHorizontal: compact() ? 12 : 16, paddingVertical: 10 }}
    >
      {props.children}
    </View>
  );
}

export function Header() {
  const compact = () => windowSize().width < 760;
  const copied = () => copyState();
  const copy = () => {
    void Clipboard.writeText(toSource(config()));
    copyState.set(true);
    setTimeout(() => copyState.set(false), 1600);
  };
  return (
    <HeaderBar>
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: compact() ? 6 : 8,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 }}>
          <Text
            style={{
              flexShrink: 1,
              fontSize: compact() ? 14 : 16,
              fontWeight: "600",
              color: colors.foreground,
              numberOfLines: 1,
            }}
          >
            {compact() ? "Studio" : "Theme Studio"}
          </Text>
          {compact() ? null : <BaseSelect />}
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: compact() ? 4 : 8,
            flexShrink: 0,
          }}
        >
          <SegmentedControl
            size="sm"
            accessibilityLabel="Appearance"
            value={appearance()}
            onValueChange={(value) => setAppearance(value as Appearance)}
          >
            <SegmentedControlItem value="system">System</SegmentedControlItem>
            <SegmentedControlItem value="light">Light</SegmentedControlItem>
            <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
          </SegmentedControl>
          {compact() ? (
            <>
              <IconButton
                variant="ghost"
                size="sm"
                icon={Undo2}
                accessibilityLabel="Reset"
                onPress={resetConfig}
              />
              <IconButton
                variant="ghost"
                size="sm"
                icon={copied() ? Check : Copy}
                accessibilityLabel={copied() ? "Copied" : "Copy code"}
                onPress={copy}
              />
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onPress={resetConfig}>
                Reset
              </Button>
              <Button variant="outline" size="sm" onPress={copy}>
                {copied() ? "Copied" : "Copy code"}
              </Button>
            </>
          )}
        </View>
      </View>
    </HeaderBar>
  );
}
