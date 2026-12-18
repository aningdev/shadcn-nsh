// The app's entry. The kept theme, appearance and language are in before the first frame
// (`preferences.restore()`), and the shell
// that fits the window draws the rest: a sidebar on a desktop or a wide screen, tabs on a phone.
//
//   components/ui/  the shadcn-nsh components, copied in by `shadcn-nsh add`: yours to change
//   components/     the app's own components (layout/: the shells, the page, the headers)
//   features/       a feature's data, state and components (inbox/)
//   routes/         the route table (index.ts) and one file per page
//   lib/            the app's helpers (layout, preferences, icons); lib/ui/ is the library's
//   locales/        the app's words (app.yml) and the components' (ui.yml)
import { ErrorBoundary, mount, View } from "nsh";

import { AppErrorFallback } from "@/components/layout/app-error";
import { AppShell } from "@/components/layout/app-shell";
import { followWindowBackdrop, preferences } from "@/lib/preferences";
import { ThemeTransition } from "@/lib/ui/motion";
import { activeTheme, colors, layerSurface } from "@/lib/ui/theme";

// Awaited at the top level, so the first frame draws in the kept choices, not the defaults.
await preferences.restore();

/** The app, with a failed screen replaced by the app's empty-state fallback. */
function App() {
  followWindowBackdrop();
  const onWindowMaterial = layerSurface("chrome").materialMode === "window";
  return (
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
  );
}

mount(App);
