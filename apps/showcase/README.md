# Showcase

A Native Shell app of scenes built from the installed components. Copy it and delete the scenes you do not want.

## Where things are

- `App.tsx` is the entry. `components/layout/` is the shell: sidebar, demo pane, phone, settings menu, brand mark.
- `lib/layout.ts` sets the desktop layout and the sidebar width. `lib/navigation.ts` holds the shell's shared state and saves the sidebar when the app quits. `lib/preferences.ts` is the palette, the accent, and the appearance the user chose: kept, and switched live. `lib/palettes.ts` and `lib/accents.ts` are the lists it offers, `lib/themes.ts` the theme behind each palette. `lib/window-backdrop.ts` turns the window's material on for the themes that ask for one. `lib/app.ts` reads this build's URL scheme and whether `nsh.json` names an updater.
- `components/kit.tsx` is the page, card, row, and timer every scene shares. `components/<group>.tsx` holds parts one group shares. `components/lazy.tsx` loads a scene when it is opened.
- `routes/index.ts` lists the scenes by group. `routes/<group>/<scene>.tsx` is one scene.
- `features/` holds parts only some scenes use: `chat/`, `stocks/`, `editors/`.
- `assets/` holds images, fonts, and media. `locales/` holds strings. `nsh.json` holds the id, the schemes, and the capabilities.

```sh
nsh run .
nsh check .
nsh test .
```

## Delete a scene

1. Delete `routes/<group>/<scene>.tsx`.
2. Remove that scene's entry from `routes/index.ts`.
3. Delete a `features/` module only when no remaining scene imports it.
4. Drop a capability in `nsh.json` only when no remaining scene uses it. The table below says which scene uses each one.

`features/chat/` is only the Chat scene (`routes/apps/chat.tsx`). `features/stocks/` is only Stocks (`routes/apps/stocks.tsx`). `features/editors/editor-sample.ts` and `editor-server.ts` are only the Editor scene (`routes/documents/editor.tsx`). `features/editors/editor-link.ts` is used by both the Block editor and the Rich editor; keep it while either scene stays.

`application` belongs to the shell (`lib/navigation.ts` saves the sidebar on quit). Deleting a scene does not drop it.

## Capabilities

| Capability                               | Where it is used                                                                                                                                                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `network.hosts: ["*"]`                   | System scene `fetch` to `https://jsonplaceholder.typicode.com`. Standard APIs WebSocket echo on `127.0.0.1:9877`. That port is not in `network.sockets`.                                                              |
| `network.sockets: ["127.0.0.1:9876"]`    | Standard APIs `net.connect` only.                                                                                                                                                                                     |
| `fs.read` and `fs.write` on `${dataDir}` | Standard APIs (`fs` under the data directory) and File Actions (`showcase-file-actions` under `process.dataDir`).                                                                                                     |
| `process.exit: false`                    | Standard APIs calls `process.exit(0)` to show the denial. Removing that scene does not require flipping the flag.                                                                                                     |
| `process.execute`                        | Standard APIs spawns `echo`, `cat`, and `cmd.exe`. Terminal spawns `sh -c` or `cmd.exe`. Chat (`features/chat/local.ts`) spawns `claude` or `codex`. `bash` and `zsh` are declared, and no scene spawns them by name. |
| `process.env`                            | `NSH_GALLERY_DEMO` and `NSH_GALLERY_SECTION` are the only names `process.env` may include. Standard APIs prints `JSON.stringify(process.env)`. No scene reads those two names.                                        |
| `webview.hosts: ["*"]`                   | WebView scene only.                                                                                                                                                                                                   |
| `statusBar`                              | System scene sets a dialog's `statusBar`. Patterns' `statusBarTranslucent` is an Android view prop, not this capability.                                                                                              |
| `clipboard`                              | Chat and the Button scene, both `Clipboard.writeText`.                                                                                                                                                                |
| `openUrl.schemes`                        | `https` and the app's own scheme. Button `openUrl(href)`, Block editor and Rich editor `openUrl(menu.href())`, Updater `openUrl(found.url)`, and the URL scheme scene opens `<scheme>://demo/linking`.                |
| `picker`                                 | Chat's `Picker.pickImages` only. File Actions uses `nsh/desktop` `FileDialog.saveFile`, `openPath`, and `revealPath`.                                                                                                 |
| `speech`                                 | Declared. No scene calls `Speech`.                                                                                                                                                                                    |
| `notifications`                          | Notifications scene only.                                                                                                                                                                                             |
| `audio`                                  | Declared. No scene plays `Audio`. The Video scene does not need it.                                                                                                                                                   |
| `windows.kinds`                          | Windows scene only: document and controls use the default kind, preferences is `dialog`, the inspector is `panel`, and the command palette is `popup`.                                                                |
| `application`                            | The shell. `lib/navigation.ts` saves the sidebar on quit.                                                                                                                                                             |
| `homeDir`                                | Standard APIs `os.homedir()`.                                                                                                                                                                                         |

## Before you publish

Change `nsh.json` `id`. If the app is no longer this one, change `name`, `schemes`, and `openUrl.schemes` together: `schemes` and `openUrl.schemes` must name the same custom scheme. Links the app opens use `schemes[0]`.

An updater is optional. Add `"updater"` with `github` (an owner and a repo) or `url`, plus `publicKey`, and the settings item and the startup prompt appear. Without that key they stay hidden. A browser tab never shows the item.

The title bar and the tray still link to `https://shadcn-nsh.aning.dev/`. Change those strings when the app should not.
