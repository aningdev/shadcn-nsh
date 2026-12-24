import { Settings } from "lucide";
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
import { Icon } from "@/lib/ui/icons";
import type { Appearance } from "@/lib/ui/preferences";
import { type AccentChoice, type AccentSource, activeTheme, colors } from "@/lib/ui/theme";

import { ACCENT_COLORS, type AccentColor } from "../../lib/accents";
import { updatesConfigured } from "../../lib/app";
import { CORE_PALETTES, type PaletteId, PRESET_PALETTES } from "../../lib/palettes";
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
const APPEARANCES: { id: Appearance; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

/** One tier of palettes, as a radio group over the one chosen theme. */
function PaletteChoices(props: { of: readonly { id: PaletteId; label: string }[] }) {
  return (
    <MenuRadioGroup
      value={preferences.value().theme}
      onValueChange={(next) => {
        const chosen = props.of.find((entry) => entry.id === next);
        if (chosen) preferences.set({ theme: chosen.id });
      }}
    >
      <Each of={props.of}>
        {(entry) => <MenuRadioItem value={entry().id}>{entry().label}</MenuRadioItem>}
      </Each>
    </MenuRadioGroup>
  );
}

/**
 * The app's settings, after NSH Gallery's: one gear opening the palettes (the
 * style presets in a submenu), the accents (a submenu) and the appearances, each a radio group. At the foot of the sidebar it opens
 * upward; in a phone's system header (`bar`) the trigger draws no fill of its own, the header's item
 * does.
 */
export function SettingsMenu(props: { bar?: boolean }) {
  const open = signal(false);
  return (
    <Menu open={open()} onOpenChange={(next) => open.set(next)}>
      <MenuTrigger>
        {props.bar ? (
          <View
            role="button"
            accessibilityLabel="App settings"
            style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
          >
            <Icon icon={Settings} size={20} tint={colors.foreground} />
          </View>
        ) : (
          <IconButton accessibilityLabel="App settings" icon={Settings} expanded={open()} />
        )}
      </MenuTrigger>
      <MenuContent
        side={props.bar ? "bottom" : "top"}
        align="end"
        sideOffset={6}
        collisionPadding={8}
        popupStyle={{ width: 220 }}
      >
        <>
          <MenuGroupLabel>Palette</MenuGroupLabel>
          <PaletteChoices of={CORE_PALETTES} />
          <MenuSub>
            <MenuSubTrigger>Style presets</MenuSubTrigger>
            <MenuSubContent sideOffset={4}>
              <PaletteChoices of={PRESET_PALETTES} />
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Accent color</MenuSubTrigger>
            <MenuSubContent sideOffset={4}>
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
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 6,
                                backgroundColor: color(),
                              }}
                            />
                          )}
                        </If>
                      </>
                    </MenuRadioItem>
                  )}
                </Each>
              </MenuRadioGroup>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuGroupLabel>Appearance</MenuGroupLabel>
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
          {/* Shown when nsh.json names an updater; a browser tab never does. */}
          <If when={updatesConfigured && platform.os !== "web"}>
            <MenuSeparator />
            <MenuItem onSelect={() => void promptForUpdate()}>Check for Updates…</MenuItem>
          </If>
        </>
      </MenuContent>
    </Menu>
  );
}
