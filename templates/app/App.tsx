// The app's entry. The theme is chosen before the first frame (`applyPreferences`), and the shell
// that fits the window draws the rest: a sidebar on a desktop or a wide screen, tabs on a phone.
//
//   components/ui/  the shadcn-nsh components, copied in by `shadcn-nsh add`: yours to change
//   components/     the app's own components (layout/: the shells, the page, the headers)
//   features/       a feature's data, state and components (inbox/)
//   routes/         the route table (index.ts) and one file per page
//   lib/            the app's helpers (layout, preferences, icons); lib/ui/ is the library's
//   locales/        the app's words (app.yml) and the components' (ui.yml)
import { mount, View } from "nsh";

import { AppShell } from "@/components/layout/app-shell";
import { applyPreferences } from "@/lib/preferences";
import { ThemeTransition } from "@/lib/ui/motion";
import { activeTheme, colors } from "@/lib/ui/theme";

applyPreferences();

/** The app. */
function App() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppShell />
      <ThemeTransition value={activeTheme().id} />
    </View>
  );
}

mount(App);
