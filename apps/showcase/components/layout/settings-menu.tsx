import { type IconNode, Moon, Palette, Pipette, RefreshCw, Settings, Sun, SunMoon } from "lucide";
import type { JSX } from "nsh";
import { accentColor, platform, signal, Text, View } from "nsh";
import { promptForUpdate } from "nsh/updater";

import { IconButton } from "@/components/ui/button";
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  menuItemLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu";
import { tooltipBubble } from "@/components/ui/tooltip";
import { Icon } from "@/lib/ui/icons";
import type { Appearance } from "@/lib/ui/preferences";
import { type AccentChoice, type AccentSource, activeTheme, colors } from "@/lib/ui/theme";

import { ACCENT_COLORS, type AccentColor } from "../../lib/accents";
import { updatesConfigured } from "../../lib/app";
import { CORE_PALETTES, PALETTES, PRESET_PALETTES } from "../../lib/palettes";
import { preferences } from "../../lib/preferences";

/** Whether the system accent can show anything: the web, iOS and the terminal report none. */
const systemAccentShown = () => platform.os !== "web" && accentColor() !== null;

/** Where the primary comes from, in the menu's order: the palette's own color, the system accent
 * where the platform reports one, then the colors to try. */
const accents = (): { value: AccentSource | AccentColor; label: string; color?: string }[] => [
  { value: "theme", label: "Built-in" },
  ...(systemAccentShown() ? [{ value: "system" as const, label: "System accent" }] : []),
  ...ACCENT_COLORS.map((entry) => ({ ...entry, value: entry.color })),
];

/** The accent in effect: the one chosen, else the one the palette states itself. */
const accent = (): AccentChoice =>
  preferences.value().accent ?? activeTheme().spec.accent ?? "theme";

/** The appearance choices, in the menu's order. */
const APPEARANCES: { id: Appearance; label: string; icon: IconNode }[] = [
  { id: "system", label: "System", icon: SunMoon },
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
];

/** The palettes: the core themes, then the style presets under a line, one choice over both. */
function PaletteChoices() {
  return (
    <MenuRadioGroup
      value={preferences.value().theme}
      onValueChange={(next) => {
        const chosen = PALETTES.find((entry) => entry.id === next);
        if (chosen) preferences.set({ theme: chosen.id });
      }}
    >
      <Each of={CORE_PALETTES}>
        {(entry) => <MenuRadioItem value={entry().id}>{entry().label}</MenuRadioItem>}
      </Each>
      <MenuSeparator />
      <Each of={PRESET_PALETTES}>
        {(entry) => <MenuRadioItem value={entry().id}>{entry().label}</MenuRadioItem>}
      </Each>
    </MenuRadioGroup>
  );
}

/** Where the primary comes from, each color with its swatch. */
function AccentChoices() {
  return (
    <MenuRadioGroup
      value={accent()}
      onValueChange={(next) => {
        const chosen = accents().find((entry) => entry.value === next);
        if (chosen) preferences.set({ accent: chosen.value });
      }}
    >
      <Each of={accents()}>
        {(entry) => (
          <MenuRadioItem value={entry().value}>
            <>
              <Text style={menuItemLabel()}>{entry().label}</Text>
              <If when={entry().color}>
                {(color) => (
                  <View
                    style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color() }}
                  />
                )}
              </If>
            </>
          </MenuRadioItem>
        )}
      </Each>
    </MenuRadioGroup>
  );
}

/** Light, dark, or as the system is. */
function AppearanceChoices() {
  return (
    <MenuRadioGroup
      value={preferences.value().appearance}
      onValueChange={(next) => {
        const chosen = APPEARANCES.find((entry) => entry.id === next);
        if (chosen) preferences.set({ appearance: chosen.id });
      }}
    >
      <Each of={APPEARANCES}>
        {(entry) => <MenuRadioItem value={entry().id}>{entry().label}</MenuRadioItem>}
      </Each>
    </MenuRadioGroup>
  );
}

/** One switch of the window's top row: an icon opening its own menu. */
function Switch(props: { label: string; icon: IconNode; width: number; children: JSX.Element }) {
  const open = signal(false);
  return (
    <Menu open={open()} onOpenChange={(next) => open.set(next)}>
      <MenuTrigger>
        <IconButton
          accessibilityLabel={props.label}
          tooltip={tooltipBubble(props.label, { side: "bottom" })}
          icon={props.icon}
          expanded={open()}
        />
      </MenuTrigger>
      <MenuContent
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={8}
        popupStyle={{ width: props.width }}
      >
        {props.children}
      </MenuContent>
    </Menu>
  );
}

/** The desktop layout's switches, in the window's top trailing corner: the palette, the accent and
 * the appearance, whose icon is the one chosen. */
export function ThemeSwitches() {
  const appearance = () => APPEARANCES.find((entry) => entry.id === preferences.value().appearance);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
      <Switch label="Palette" icon={Palette} width={180}>
        <PaletteChoices />
      </Switch>
      <Switch label="Accent color" icon={Pipette} width={180}>
        <AccentChoices />
      </Switch>
      <Switch label="Appearance" icon={appearance()?.icon ?? SunMoon} width={150}>
        <AppearanceChoices />
      </Switch>
    </View>
  );
}

/** Whether the app can check for updates: nsh.json names an updater, and a browser tab never does. */
const canCheckForUpdates = updatesConfigured && platform.os !== "web";

/** The desktop layout's update check; nothing where the build names no updater. */
export function UpdateButton() {
  return (
    <If when={canCheckForUpdates}>
      <IconButton
        accessibilityLabel="Check for Updates…"
        tooltip={tooltipBubble("Check for Updates…")}
        icon={RefreshCw}
        onPress={() => void promptForUpdate()}
      />
    </If>
  );
}

/**
 * The phone layout's settings: one gear in the system header, whose item draws the fill, so the
 * trigger draws none. The long list of palettes comes last, so the short choices need no scroll.
 */
export function SettingsMenu() {
  const open = signal(false);
  return (
    <Menu open={open()} onOpenChange={(next) => open.set(next)}>
      <MenuTrigger>
        <View
          role="button"
          accessibilityLabel="App settings"
          style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
        >
          <Icon icon={Settings} size={20} tint={colors.foreground} />
        </View>
      </MenuTrigger>
      <MenuContent
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={8}
        popupStyle={{ width: 220 }}
      >
        <>
          <If when={canCheckForUpdates}>
            <MenuItem onSelect={() => void promptForUpdate()}>Check for Updates…</MenuItem>
            <MenuSeparator />
          </If>
          <MenuGroupLabel>Appearance</MenuGroupLabel>
          <AppearanceChoices />
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Accent color</MenuSubTrigger>
            <MenuSubContent sideOffset={4}>
              <AccentChoices />
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuGroupLabel>Palette</MenuGroupLabel>
          <PaletteChoices />
        </>
      </MenuContent>
    </Menu>
  );
}
