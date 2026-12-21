// Listbox: one list of rows, one of them chosen; the keys walk the rows while the list has the
// focus. The inspector holds the value and the log of every change, the press and the key.
import { signal, Text, View } from "nsh";

import { ItemContent, ItemDescription, ItemTitle } from "@/packages/ui/item";
import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxSeparator,
} from "@/packages/ui/listbox";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

const shown = (value: string | string[] | null) =>
  value === null ? "none" : Array.isArray(value) ? `[${value.join(", ")}]` : value;

function App() {
  const order = signal<string | null>("recent");
  const held = signal<string[]>(["a"]);
  const events = signal<string[]>([]);
  const ranked = signal(["recent", "unread", "starred"]);
  const rankEvents = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));
  const rankLog = (line: string) => rankEvents.set([line, ...rankEvents()].slice(0, 3));
  const moveRank = (from: number, to: number) => {
    const next = [...ranked()];
    const [picked] = next.splice(from, 1);
    next.splice(to, 0, picked);
    ranked.set(next);
  };

  return (
    <DemoPage title="Listbox">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Press a row, or Tab to the list and walk the rows with the arrow keys"
          : "Tap a row: the list reports the value it holds"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text
                style={{ fontSize: 13, color: ui().text }}
              >{`${shown(order())} · ${shown(held())}`}</Text>
            </Panel>
            <Log title="onValueChange" lines={events()} minHeight={76} />
          </>
        }
      >
        <View style={{ gap: 14, maxWidth: 420 }}>
          {/* The list owns which row is chosen: each row carries its value, the list reports it. */}
          <Listbox
            accessibilityLabel="Sort order"
            value={order()}
            onValueChange={(next, details) => {
              order.set(typeof next === "string" ? next : null);
              log(`${shown(next)} → ${details.reason}`);
            }}
          >
            <ListboxItem value="recent" textValue="Recent">
              <ItemContent>
                <ItemTitle>Recent</ItemTitle>
                <ItemDescription>Newest first</ItemDescription>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
            <ListboxItem value="unread" textValue="Unread">
              <ItemContent>
                <ItemTitle>Unread</ItemTitle>
                <ItemDescription>Only what has not been read</ItemDescription>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
            <ListboxItem value="starred" textValue="Starred">
              <ItemContent>
                <ItemTitle>Starred</ItemTitle>
                <ItemDescription>What is starred, newest first</ItemDescription>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
          </Listbox>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Sections, and a row the user cannot pick" axis="block">
          <Listbox accessibilityLabel="Filing" defaultValue="today">
            <ListboxGroup>
              <ListboxGroupLabel>Today</ListboxGroupLabel>
              <ListboxItem value="today" textValue="Today's mail">
                <ItemContent>
                  <ItemTitle>Today's mail</ItemTitle>
                </ItemContent>
              </ListboxItem>
              <ListboxItem value="later" textValue="Later">
                <ItemContent>
                  <ItemTitle>Later</ItemTitle>
                </ItemContent>
              </ListboxItem>
            </ListboxGroup>
            <ListboxSeparator />
            <ListboxGroup>
              <ListboxGroupLabel>Earlier</ListboxGroupLabel>
              <ListboxItem value="last-week" textValue="Last week">
                <ItemContent>
                  <ItemTitle>Last week</ItemTitle>
                </ItemContent>
              </ListboxItem>
              <ListboxItem value="archive" textValue="Archive" disabled>
                <ItemContent>
                  <ItemTitle>Archive</ItemTitle>
                  <ItemDescription>Kept for a year, then deleted</ItemDescription>
                </ItemContent>
              </ListboxItem>
            </ListboxGroup>
          </Listbox>
        </DemoSection>

        <DemoSection title="Several at a time" axis="block">
          <Listbox
            accessibilityLabel="Labels"
            multiple
            value={held()}
            onValueChange={(next, details) => {
              held.set(Array.isArray(next) ? next : []);
              log(`${shown(next)} → ${details.reason}`);
            }}
          >
            <ListboxItem value="a" textValue="Work">
              <ItemContent>
                <ItemTitle>Work</ItemTitle>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
            <ListboxItem value="b" textValue="Personal">
              <ItemContent>
                <ItemTitle>Personal</ItemTitle>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
            <ListboxItem value="c" textValue="Receipts">
              <ItemContent>
                <ItemTitle>Receipts</ItemTitle>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
          </Listbox>
        </DemoSection>

        <DemoSection title="In a row" axis="block">
          <Listbox accessibilityLabel="View" orientation="horizontal" defaultValue="list">
            <ListboxItem value="list" textValue="List">
              <ItemContent>
                <ItemTitle>List</ItemTitle>
              </ItemContent>
            </ListboxItem>
            <ListboxItem value="grid" textValue="Grid">
              <ItemContent>
                <ItemTitle>Grid</ItemTitle>
              </ItemContent>
            </ListboxItem>
            <ListboxItem value="board" textValue="Board">
              <ItemContent>
                <ItemTitle>Board</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </Listbox>
        </DemoSection>

        <DemoSection title="Deselectable" axis="block">
          <Listbox accessibilityLabel="Deselectable filter" defaultValue="all" deselectable>
            <ListboxItem value="all" textValue="All">
              <ItemContent>
                <ItemTitle>All</ItemTitle>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
            <ListboxItem value="unread" textValue="Unread">
              <ItemContent>
                <ItemTitle>Unread</ItemTitle>
              </ItemContent>
              <ListboxItemIndicator />
            </ListboxItem>
          </Listbox>
        </DemoSection>

        <DemoSection title="Read only" axis="block">
          <Listbox accessibilityLabel="Read only sort order" defaultValue="recent" readOnly>
            <ListboxItem value="recent" textValue="Recent">
              <ItemContent>
                <ItemTitle>Recent</ItemTitle>
              </ItemContent>
            </ListboxItem>
            <ListboxItem value="oldest" textValue="Oldest">
              <ItemContent>
                <ItemTitle>Oldest</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </Listbox>
        </DemoSection>

        <DemoSection title="No loop" axis="block">
          <Listbox
            accessibilityLabel="Sort order without looping"
            defaultValue="recent"
            loop={false}
          >
            <ListboxItem value="recent" textValue="Recent">
              <ItemContent>
                <ItemTitle>Recent</ItemTitle>
              </ItemContent>
            </ListboxItem>
            <ListboxItem value="oldest" textValue="Oldest">
              <ItemContent>
                <ItemTitle>Oldest</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </Listbox>
        </DemoSection>

        <DemoSection title="Reordering" axis="block">
          <Text style={{ color: ui().muted }}>
            {desktop
              ? "Drag a row, or focus one and press Option/Alt + Up or Down"
              : "Press and hold a row, then drag it to a new place"}
          </Text>
          <Listbox
            accessibilityLabel="Ranked sort order"
            defaultValue="recent"
            onReorder={({ from, to }) => {
              rankLog(`${ranked()[from] ?? ""} · ${from} → ${to}`);
              moveRank(from, to);
            }}
          >
            <Each of={ranked()} key={(value) => value}>
              {(value) => (
                <ListboxItem value={value()} textValue={value()}>
                  <ItemContent>
                    <ItemTitle>{value().replace(/^./, (letter) => letter.toUpperCase())}</ItemTitle>
                  </ItemContent>
                </ListboxItem>
              )}
            </Each>
          </Listbox>
          <Log title="onReorder" lines={rankEvents()} minHeight={76} />
        </DemoSection>

        <DemoSection title="Disabled" axis="block">
          <Listbox accessibilityLabel="Disabled sort order" defaultValue="recent" disabled>
            <ListboxItem value="recent" textValue="Recent">
              <ItemContent>
                <ItemTitle>Recent</ItemTitle>
              </ItemContent>
            </ListboxItem>
            <ListboxItem value="unread" textValue="Unread">
              <ItemContent>
                <ItemTitle>Unread</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </Listbox>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
