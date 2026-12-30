// The official menu scene (`references/nsh/website/demos/el-menu.tsx`) with this library's parts:
// a File menu with a submenu, a View menu with settings and a choice of one, the platform's own
// menu (`MenuButton`) beside them, a dashed area that opens the same rows as a context menu, and an
// inspector holding the last choice, the settings and the last eight open or close lines.
import { Ellipsis, Share2 } from "lucide";
import { platform, signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/packages/ui/context-menu";
import {
  Menu,
  MenuButton,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuHeader,
  MenuItem,
  menuItemGlyph,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/packages/ui/menu";

import { runDemo } from "./demo-entry";
import { ContextMenuTarget, DemoPage } from "./kit";
import { desktop, Panel, Split, ui, wide } from "./stage";

const SORTS = ["Name", "Date modified", "Size"];

function App() {
  const last = signal("—");
  const reasons = signal<string[]>([]);
  const hidden = signal(false);
  const sidebar = signal(true);
  const minimap = signal(false);
  const sort = signal("Name");
  const pinned = signal(false);
  const changed = (name: string) => (open: boolean, details: { reason: string }) =>
    reasons.set(
      [`${name} ${open ? "opened" : "closed"} · ${details.reason}`, ...reasons()].slice(0, 8),
    );
  const choose = (what: string) => last.set(what);

  return (
    <DemoPage title="Menu">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click File; its trigger stays lit while open. Hover Share for its submenu. View has settings; right click the box below"
          : "Tap File: a sheet; Share shows its items in place. View has settings and a choice of one"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="onSelect · checked">
              <Text style={{ fontSize: 13, color: ui().text }}>{last()}</Text>
              <Text style={{ fontSize: 13, color: ui().muted }}>
                {`sidebar ${sidebar() ? "on" : "off"} · minimap ${minimap() ? "on" : "off"} · hidden files ${hidden() ? "shown" : "hidden"} · by ${sort()} · ${pinned() ? "pinned" : "not pinned"}`}
              </Text>
            </Panel>
            <Panel title="onOpenChange(open, { reason })" grow>
              <View style={{ gap: 2 }}>
                <Each of={reasons()} key="index">
                  {(line, i) => (
                    <Text style={{ fontSize: 12, color: i() === 0 ? ui().text : ui().muted }}>
                      {line()}
                    </Text>
                  )}
                </Each>
              </View>
            </Panel>
          </>
        }
      >
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Menu onOpenChange={(open, { reason }) => changed("File")(open, { reason })}>
            <MenuTrigger>File ▾</MenuTrigger>
            <MenuContent collisionPadding={8}>
              <MenuItem onSelect={() => choose("New")}>New</MenuItem>
              {/* A row with a line under its label: it grows past a one-line row. */}
              <MenuItem onSelect={() => choose("Open…")} description="A file, a folder or a link">
                Open…
              </MenuItem>
              <MenuItem disabled>Paste</MenuItem>
              <MenuSeparator />
              <MenuSub>
                <MenuSubTrigger leading={<Icon icon={Share2} {...menuItemGlyph()} />}>
                  Share
                </MenuSubTrigger>
                <MenuSubContent sideOffset={4}>
                  <MenuItem onSelect={() => choose("Share › Mail")}>Mail</MenuItem>
                  <MenuItem onSelect={() => choose("Share › Messages")}>Messages</MenuItem>
                  <MenuItem onSelect={() => choose("Share › Copy link")}>Copy link</MenuItem>
                </MenuSubContent>
              </MenuSub>
              <MenuSeparator />
              <MenuItem destructive onSelect={() => choose("Delete")}>
                Delete
              </MenuItem>
            </MenuContent>
          </Menu>

          <Menu onOpenChange={(open, { reason }) => changed("More")(open, { reason })}>
            <MenuTrigger variant="ghost" icon={Ellipsis} accessibilityLabel="More" />
            <MenuContent collisionPadding={8}>
              {/* What the rows act on: on a phone the sheet covers the trigger. */}
              <MenuHeader>Report.pdf</MenuHeader>
              <MenuItem onSelect={() => choose("Rename")}>Rename</MenuItem>
              <MenuItem destructive onSelect={() => choose("Remove")}>
                Remove
              </MenuItem>
            </MenuContent>
          </Menu>

          <Menu onOpenChange={(open, { reason }) => changed("View")(open, { reason })}>
            <MenuTrigger>View ▾</MenuTrigger>
            <MenuContent collisionPadding={8}>
              {/* Settings keep the menu open: each shows its new value at once. */}
              <MenuCheckboxItem checked={sidebar()} onCheckedChange={(next) => sidebar.set(next)}>
                Show sidebar
              </MenuCheckboxItem>
              <MenuCheckboxItem checked={minimap()} onCheckedChange={(next) => minimap.set(next)}>
                Show minimap
              </MenuCheckboxItem>
              <MenuCheckboxItem checked={hidden()} onCheckedChange={(next) => hidden.set(next)}>
                Show hidden files
              </MenuCheckboxItem>
              <MenuSeparator />
              <MenuGroupLabel>Sort by</MenuGroupLabel>
              {/* One choice of a group: choosing closes the menu. */}
              <MenuRadioGroup value={sort()} onValueChange={(next) => sort.set(next)}>
                {SORTS.map((by) => (
                  <MenuRadioItem value={by}>{by}</MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuContent>
          </Menu>

          {/* The platform's own menu: UIMenu on iOS, the popup menu on Android, a desktop's context menu. */}
          <MenuButton
            title="Sort by"
            accessibilityLabel="Sort by"
            // A browser has no menu of its own for a view: there the app draws `Menu`.
            disabled={platform.os === "web"}
            items={SORTS.map((by) => ({ id: by, label: by, checked: sort() === by }))}
            onSelect={(id) => choose(`system menu › ${id}`)}
          >
            Sort by ▾
          </MenuButton>
        </View>

        <ContextMenu onOpenChange={(open, { reason }) => changed("Context")(open, { reason })}>
          <ContextMenuTrigger>
            <ContextMenuTarget pinned={pinned()} />
          </ContextMenuTrigger>
          <ContextMenuContent collisionPadding={8}>
            <ContextMenuCheckboxItem
              checked={pinned()}
              onCheckedChange={(next) => pinned.set(next)}
            >
              Pinned
            </ContextMenuCheckboxItem>
            <ContextMenuItem inset onSelect={() => choose("Copy")}>
              Copy
            </ContextMenuItem>
            <ContextMenuItem inset onSelect={() => choose("Rename")}>
              Rename
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem inset destructive onSelect={() => choose("Delete")}>
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
