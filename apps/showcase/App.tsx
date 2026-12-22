// The showcase's shell, after the official NSH Gallery:
// a desktop gets the window's own frame — a sidebar of the demos grouped by what each is for, sliding
// over the demo beside it, under a title-bar row each; a phone gets the index as grouped cards, and
// a press pushes the demo onto a nav stack. A search field filters the sidebar.
//
// The parts are the installed components, and the colors come from the theme, never a literal; the
// palette and the appearance are chosen from one settings menu, at the foot of the sidebar or in a
// phone's header (`lib/preferences.ts`), and switch live. What is not here: sounds, and the Gallery's own
// demo-adapter layer (`Stage`, `Split`, …), which belongs to the docs demos alone.

import { mount, Text, View } from "nsh";
import { promptForUpdate } from "nsh/updater";

import { TitleBar } from "@/components/ui/title-bar";
import { ThemeTransition } from "@/lib/ui/motion";
import { activeTheme, colors } from "@/lib/ui/theme";

import { BrandMark } from "./components/layout/brand-mark";
import { Desktop, onWindowMaterial } from "./components/layout/demo-pane";
import { Phone } from "./components/layout/phone";
import { updatesConfigured } from "./lib/app";
import { desktop } from "./lib/layout";
import { rememberSidebar } from "./lib/navigation";
import { preferences } from "./lib/preferences";
import { followWindowBackdrop } from "./lib/window-backdrop";

// Awaited at the top level, so the first frame draws in the kept choices, not the defaults.
await preferences.restore();

function App() {
  followWindowBackdrop();
  rememberSidebar();
  // NSH's own prompt, as Sparkle's: shown only when the latest release is newer and not skipped,
  // or installed on quit once the user chose automatic updates. The prompt runs when nsh.json
  // names an updater.
  if (updatesConfigured) void promptForUpdate({ quiet: true });
  return (
    <View
      style={{
        flex: 1,
        ...(onWindowMaterial() ? {} : { backgroundColor: colors.background }),
      }}
    >
      <ThemeTransition value={activeTheme().id} />
      {/* The phone layout in a desktop window is still the window's: its own title bar drags it. */}
      <If when={!desktop()}>
        <TitleBar>
          <BrandMark size={16} />
          <Text
            style={{
              flex: 1,
              minWidth: 0,
              numberOfLines: 1,
              fontSize: 13,
              fontWeight: "600",
              color: colors.foreground,
            }}
          >
            Showcase
          </Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>shadcn-nsh</Text>
        </TitleBar>
      </If>
      <If when={desktop()} else={<Phone />}>
        <Desktop />
      </If>
    </View>
  );
}

mount(App);
