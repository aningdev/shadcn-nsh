import { Settings } from "lucide";
import { platform, signal, Text, View } from "nsh";
import { promptForUpdate } from "nsh/updater";

import { IconButton } from "@/components/ui/button";
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  menuItemLabel,
} from "@/components/ui/menu";
import { Icon } from "@/lib/ui/icons";
import { colors } from "@/lib/ui/theme";

import { ACCENT_COLORS } from "../../lib/accents";
import { updatesConfigured } from "../../lib/app";
import { PALETTES } from "../../lib/palettes";
import {
  accent,
  appearance,
  chooseAccent,
  choosePalette,
  palette,
  setAppearance,
  systemAccentShown,
  type Accent,
  type Appearance,
} from "../../lib/theme";

/** Where the primary comes from, in the menu's order: the palette's own colour, the system accent
 * where the platform reports one (not the web or iOS), then the colours to try. */
const accents = (): { id: Accent; label: string; color?: string }[] => [
  { id: "theme", label: "Built-in" },
  ...(systemAccentShown() ? [{ id: "system" as const, label: "System accent" }] : []),
  ...ACCENT_COLORS,
];

/** The appearance choices, in the menu's order. */
const APPEARANCES: { id: Appearance; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

/**
 * The app's settings, after NSH Gallery's: one gear opening the palettes, the
 * accents (a submenu) and the appearances, each a radio group. At the foot of the sidebar it opens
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
          <MenuRadioGroup
            value={palette()}
            onValueChange={(next) => {
              const chosen = PALETTES.find((entry) => entry.id === next);
              if (chosen) choosePalette(chosen.id);
            }}
          >
            <Each of={PALETTES}>
              {(entry) => <MenuRadioItem value={entry().id}>{entry().label}</MenuRadioItem>}
            </Each>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Accent color</MenuSubTrigger>
            <MenuSubContent sideOffset={4}>
              <MenuRadioGroup
                value={accent()}
                onValueChange={(next) => {
                  const chosen = accents().find((entry) => entry.id === next);
                  if (chosen) chooseAccent(chosen.id);
                }}
              >
                <Each of={accents()}>
                  {(entry) => (
                    <MenuRadioItem value={entry().id}>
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
            value={appearance()}
            onValueChange={(next) => {
              const chosen = APPEARANCES.find((entry) => entry.id === next);
              if (chosen) setAppearance(chosen.id);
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
