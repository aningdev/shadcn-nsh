// nsh/updater: asks the source in nsh.json's "updater" for a newer version, then downloads it and
// replaces the app, or sends the user to its link where the app cannot replace itself. The
// released showcase checks its GitHub releases (`apps/showcase/release.json`); a development run
// names no source, so there the check answers that there is nothing to install.
import { colors } from "@shadcn-nsh/theme";
import { signal } from "nsh";
import { Text } from "nsh";
import { openUrl } from "nsh";
import { checkForUpdate, downloadUpdate, installAndRestart, type AppUpdate } from "nsh/updater";

import { Button } from "@/packages/ui/button";

import { DemoPage } from "../../components/kit";
import { Card, Note } from "../../components/platform";

/** `nsh/updater`'s check, download and replacement, with what each step reported. */
export function UpdaterDemo() {
  const status = signal("Not checked yet");
  const update = signal<AppUpdate | null>(null);

  const check = async () => {
    status.set("Checking…");
    update.set(null);
    try {
      // A run that names no source answers at once: the shortest wait lets the check be seen.
      const [found] = await Promise.all([
        checkForUpdate(),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
      update.set(found);
      status.set(found ? `Version ${found.version} is available` : "No update available");
    } catch (error) {
      status.set(`Check failed: ${(error as Error).message}`);
    }
  };

  const install = async () => {
    const found = update();
    if (!found) return;
    if (!found.canInstall) {
      await openUrl(found.url);
      return;
    }
    try {
      await downloadUpdate(({ received, total }) =>
        status.set(
          total
            ? `Downloading ${Math.round((received / total) * 100)}%`
            : `Downloading ${received} bytes`,
        ),
      );
      status.set("Installing…");
      await installAndRestart();
    } catch (error) {
      status.set(`Update failed: ${(error as Error).message}`);
    }
  };

  return (
    <DemoPage title="Updater">
      <Card title="App update" subtitle="From GitHub Releases or a host of your own">
        <Text style={{ fontSize: 14, color: colors.foreground }}>{status()}</Text>
        <Button onPress={check}>Check for updates</Button>
        <If when={update()}>
          <Button onPress={install}>Install</Button>
        </If>
        <Note>
          The released showcase checks its GitHub releases for a newer version, signed with the
          project's key; a development run names no source, so the check reports no update.
        </Note>
      </Card>
    </DemoPage>
  );
}
