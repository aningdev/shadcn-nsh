// The Platform group's native file actions and Dock menu: the calls they make to `nsh/desktop`
// are recorded with module stand-ins, never touching this machine, and unsupported platforms show
// the unavailable line instead.
import { expect, open, test } from "nsh/test";

const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;
const phone = { platform: "ios", clock: {} } as const;

type App = Awaited<ReturnType<typeof open>>;

async function show(app: App, name: string, marker: string) {
  await app.press(`label:${name}`);
  await app.waitFor(`text:${marker}`);
}

interface MenuEntry {
  label?: string;
  onSelect?: () => void;
  submenu?: MenuEntry[];
}

test("Dock menu: the Dock menu is registered with its items and removed", async () => {
  const menus: (MenuEntry[] | null)[] = [];
  const app = await open("../App.tsx", {
    ...wide,
    modules: {
      "nsh/desktop": {
        isAvailable: true,
        "Menu.setDockMenu": (items: MenuEntry[] | null) => {
          menus.push(items);
        },
      },
    },
  });
  await app.setColorScheme("light");
  await show(app, "Dock menu", "Dock icon");
  expect(menus.length).toBe(0);
  await app.press("text:Install Dock menu");
  await app.waitFor("text:Dock menu installed");
  expect(menus.length).toBe(1);
  const menu = menus[0];
  expect(menu).not.toBe(null);
  expect(menu?.map((entry) => entry.label)).toEqual([
    "New Note",
    "Open Showcase",
    undefined,
    "Recent",
  ]);
  expect(menu?.[3].submenu?.[0].label).toBe("Release notes");
  await app.press("text:Remove");
  await app.waitFor("text:Dock menu not installed");
  expect(menus.length).toBe(2);
  expect(menus[1]).toBe(null);
});

test("Dock menu and File actions: unsupported platforms say 本平台不可用", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  await show(app, "Dock menu", "Dock icon");
  expect(app.texts()).toContain("本平台不可用");
  await app.back();
  await app.waitFor("text:PLATFORM");
  await show(app, "File actions", "Temporary file");
  expect(app.texts()).toContain("本平台不可用");
});

test("File actions: open, reveal and save path call nsh/desktop on the temporary sample", async () => {
  const calls: string[] = [];
  const written: string[] = [];
  const app = await open("../App.tsx", {
    ...wide,
    modules: {
      process: { dataDir: "/tmp/showcase-test-data" },
      "fs/promises": {
        mkdir: () => undefined,
        writeFile: (file: string) => {
          written.push(file);
        },
        exists: () => false,
        unlink: () => undefined,
        rmdir: () => undefined,
      },
      "nsh/desktop": {
        isAvailable: true,
        openPath: (file: string) => {
          calls.push(`open:${file}`);
        },
        revealPath: (file: string) => {
          calls.push(`reveal:${file}`);
        },
        "FileDialog.saveFile": (options: { fileName?: string; directory?: string }) => {
          calls.push(`pick:${options.fileName}:${options.directory}`);
          return "/tmp/chosen-note.txt";
        },
      },
    },
  });
  await app.setColorScheme("light");
  await show(app, "File actions", "Temporary file");
  await app.press("text:Open");
  await app.waitFor("text:Opened /tmp/showcase-test-data/showcase-file-actions/sample.txt");
  await app.press("text:Reveal");
  await app.waitFor("text:Revealed /tmp/showcase-test-data/showcase-file-actions/sample.txt");
  await app.press("text:Pick save path");
  await app.waitFor("text:Chose /tmp/chosen-note.txt");
  expect(calls).toEqual([
    "open:/tmp/showcase-test-data/showcase-file-actions/sample.txt",
    "reveal:/tmp/showcase-test-data/showcase-file-actions/sample.txt",
    "pick:showcase-note.txt:/tmp/showcase-test-data/showcase-file-actions",
  ]);
  expect(written).toContain("/tmp/showcase-test-data/showcase-file-actions/sample.txt");
});
