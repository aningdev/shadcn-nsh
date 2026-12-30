// The context menu's scene, written like the menu example's dashed area
// (`references/nsh/website/demos/el-menu.tsx`): a surface that opens the rows at the pointer (a
// right click, a long press), one setting that keeps it open, and an inspector holding the last
// choice, the setting and the last six open or close lines.
import { signal, Text, View } from "nsh";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuHeader,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/packages/ui/context-menu";

import { runDemo } from "./demo-entry";
import { ContextMenuTarget, DemoPage } from "./kit";
import { desktop, Log, Panel, Split, ui, wide } from "./stage";

function App() {
  const last = signal("–");
  const pinned = signal(false);
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 6));

  return (
    <DemoPage title="Context Menu">
      <Text style={{ color: ui().muted }}>
        {desktop ? "Right click the box below" : "Hold a finger on the box below"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="onSelect · checked">
              <Text style={{ fontSize: 13, color: ui().text }}>{last()}</Text>
              <Text style={{ fontSize: 13, color: ui().muted }}>
                {pinned() ? "pinned" : "not pinned"}
              </Text>
            </Panel>
            <Log title="onOpenChange(open, { reason })" lines={events()} minHeight={92} />
          </>
        }
      >
        <ContextMenu
          onOpenChange={(open, { reason }) =>
            log(`Context ${open ? "opened" : "closed"} · ${reason}`)
          }
        >
          <ContextMenuTrigger>
            <ContextMenuTarget pinned={pinned()} />
          </ContextMenuTrigger>
          <ContextMenuContent collisionPadding={8}>
            <ContextMenuHeader>Release notes</ContextMenuHeader>
            <ContextMenuCheckboxItem
              checked={pinned()}
              onCheckedChange={(next) => {
                pinned.set(next);
                last.set(next ? "Pinned" : "Unpinned");
              }}
            >
              {pinned() ? "Pinned" : "Pin"}
            </ContextMenuCheckboxItem>
            <ContextMenuItem inset onSelect={() => last.set("Cut")}>
              Cut
            </ContextMenuItem>
            {/* A row with a line under its label: it grows past a one-line row. */}
            <ContextMenuItem
              inset
              onSelect={() => last.set("Copy")}
              description="With the formatting"
            >
              Copy
            </ContextMenuItem>
            <ContextMenuItem inset disabled>
              Paste
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem inset destructive onSelect={() => last.set("Delete")}>
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
