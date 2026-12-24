// The app's entry. The kept theme, appearance and language are in before the first frame
// (`preferences.restore()`), and the frame
// that fits the window draws the rest: a sidebar on a desktop or a wide screen, tabs on a phone.
//
//   components/ui/  the shadcn-nsh components, copied in by `shadcn-nsh add`: yours to change
//   components/     the app's own components (layout/: the frame, the page, the headers, the window's menu)
//   features/       a feature's data, state and components (inbox/)
//   routes/         the route table (index.ts) and one file per page
//   lib/            the app's helpers (preferences, icons); lib/ui/ is the library's
//   locales/        the app's words (app.yml) and the components' (ui.yml)
import { ErrorBoundary, mount, View } from "nsh";

import { AppErrorFallback } from "@/components/layout/app-error";
import { AppShell } from "@/components/layout/app-shell";
import { AppWindow } from "@/components/layout/app-window";
import { preferences } from "@/lib/preferences";
import { ThemeTransition } from "@/lib/ui/motion";
import { activeTheme, colors, resolveSurface } from "@/lib/ui/theme";
import { destinations, goTo, section, type SectionId, stackOf } from "@/routes";

// Awaited at the top level, so the first frame draws in the kept choices, not the defaults.
await preferences.restore();

/** The app, with a failed screen replaced by the app's empty-state fallback. */
function App() {
  const onWindowMaterial = resolveSurface({ layer: "chrome" }).materialMode === "window";
  return (
    // On the desktops: the menu bar, with a Go menu of the sections, and the window's material,
    // which follows the theme.
    <AppWindow
      destinations={destinations()}
      value={section()}
      onValueChange={(id, details) => {
        if (details.reason === "reselect") stackOf(id as SectionId).popToRoot();
        else goTo(id as SectionId);
      }}
      onSettings={() => goTo("settings")}
    >
      <ErrorBoundary fallback={(_error, reset) => <AppErrorFallback reset={reset} />}>
        <View
          style={{
            flex: 1,
            ...(onWindowMaterial ? {} : { backgroundColor: colors.background }),
          }}
        >
          <AppShell />
          <ThemeTransition value={activeTheme().id} />
        </View>
      </ErrorBoundary>
    </AppWindow>
  );
}

mount(App);
