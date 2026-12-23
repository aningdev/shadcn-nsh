// `openPath`, `revealPath` and `FileDialog.saveFile` of nsh/desktop, shown on a sample file the app
// writes in its own temporary folder (never in the user's folders).
import { exists, mkdir, rmdir, unlink, writeFile } from "fs/promises";
import path from "path";
import process from "process";

import { cleanup, platform, signal, Text, View } from "nsh";
import { FileDialog, isAvailable, openPath, revealPath } from "nsh/desktop";

import { Button } from "@/components/ui/button";

import { DemoPage } from "../../components/kit";
import { Card, monoText, Note, Row } from "../../components/platform";

/** Desktop actions: desktops open files and the file manager; phones and web do not. */
const available = isAvailable && platform.desktop;

/** The demo's temporary folder, inside the app's data directory. */
function tempDirectory(): string {
  if (!process.dataDir) throw new Error("The host has no data directory configured");
  return path.join(process.dataDir, "showcase-file-actions");
}

function sampleFile(): string {
  return path.join(tempDirectory(), "sample.txt");
}

/** Writes the sample the actions open and reveal; returns its absolute path. */
async function ensureSample(): Promise<string> {
  const dir = tempDirectory();
  const file = sampleFile();
  await mkdir(dir, { recursive: true });
  await writeFile(file, "Written by the showcase file-actions demo.\n");
  return file;
}

/** Removes the demo's temporary folder, if this host has one. */
async function removeSample(): Promise<void> {
  if (!process.dataDir) return;
  try {
    const file = sampleFile();
    if (await exists(file)) await unlink(file);
    const dir = tempDirectory();
    if (await exists(dir)) await rmdir(dir);
  } catch {
    // Leaving the scene must not fail when the host has no directory to clean up.
  }
}

/** The file actions of nsh/desktop, each on a file the app writes itself. */
export function FileActionsDemo() {
  const result = signal("Ready");
  const busy = signal<string | null>(null);
  const disposed = signal(false);
  cleanup(() => {
    disposed.set(true);
    void removeSample();
  });
  /** No press while another action runs; the one that runs shows its own pending look. */
  const blocked = (name: string) => !available || (busy() !== null && busy() !== name);
  const run = async (name: string, action: () => Promise<string>) => {
    if (busy()) return;
    busy.set(name);
    try {
      const message = await action();
      if (!disposed()) result.set(message);
    } catch (error) {
      if (!disposed())
        result.set(`Error: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      if (!disposed()) busy.set(null);
    }
  };
  return (
    <DemoPage title="File actions">
      <Card
        title="Temporary file"
        subtitle={available ? "A file the app writes in its data directory" : "本平台不可用"}
      >
        <Row first>
          <Button
            variant="secondary"
            disabled={blocked("Create sample")}
            pending={busy() === "Create sample"}
            onPress={() =>
              run("Create sample", async () => {
                const file = await ensureSample();
                return `Created ${file}`;
              })
            }
          >
            Create sample
          </Button>
          <Button
            disabled={blocked("Open")}
            pending={busy() === "Open"}
            onPress={() =>
              run("Open", async () => {
                const file = await ensureSample();
                await openPath(file);
                return `Opened ${file}`;
              })
            }
          >
            Open
          </Button>
          <Button
            disabled={blocked("Reveal")}
            pending={busy() === "Reveal"}
            onPress={() =>
              run("Reveal", async () => {
                const file = await ensureSample();
                await revealPath(file);
                return `Revealed ${file}`;
              })
            }
          >
            Reveal
          </Button>
          <Button
            disabled={blocked("Pick save path")}
            pending={busy() === "Pick save path"}
            onPress={() =>
              run("Pick save path", async () => {
                const directory = tempDirectory();
                await mkdir(directory, { recursive: true });
                const chosen = await FileDialog.saveFile({
                  title: "Save a showcase note",
                  fileName: "showcase-note.txt",
                  directory,
                });
                return chosen ? `Chose ${chosen}` : "Save dialog cancelled";
              })
            }
          >
            Pick save path
          </Button>
        </Row>
        <View style={{ minHeight: 22 }}>
          <Text style={[monoText(13), { userSelect: "text" }]}>{result()}</Text>
        </View>
        <Note>
          The sample lives in a temporary folder under the app's data directory; open, reveal and
          save act on it and never touch your own folders.
        </Note>
      </Card>
    </DemoPage>
  );
}
