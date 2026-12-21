// SwipeActions: a list row slides aside to reveal actions; past the threshold it opens, a full
// swipe runs the first action. The inspector holds the side open and the log of every change.
import { signal, Text, View } from "nsh";

import { Item, ItemContent, ItemDescription, ItemTitle } from "@/packages/ui/item";
import { Listbox, ListboxItem } from "@/packages/ui/listbox";
import {
  SwipeAction,
  SwipeActions,
  SwipeActionsLeading,
  SwipeActionsTrailing,
} from "@/packages/ui/swipe-actions";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

type Mail = {
  id: number;
  from: string;
  subject: string;
  starred: boolean;
};

const SEED: readonly Mail[] = [
  { id: 1, from: "Maya Chen", subject: "Design review on Thursday", starred: false },
  { id: 2, from: "Liam Patel", subject: "Release notes draft", starred: true },
  { id: 3, from: "Sofia Rossi", subject: "Lunch next week?", starred: false },
];

function App() {
  const rows = signal<readonly Mail[]>(SEED);
  const openSide = signal("closed");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 4));
  const patch = (id: number, change: Partial<Mail>) =>
    rows.set(rows().map((row) => (row.id === id ? { ...row, ...change } : row)));
  const remove = (id: number) => rows.set(rows().filter((row) => row.id !== id));

  return (
    <DemoPage title="SwipeActions">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Hover a row, or focus it and use the left and right arrows; Escape closes it"
          : "Swipe a row aside: past half opens it, a full swipe runs its first action"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="open">
              <Text style={{ fontSize: 13, color: ui().text }}>{openSide()}</Text>
            </Panel>
            <Log title="onValueChange" lines={events()} minHeight={76} />
          </>
        }
      >
        <View style={{ gap: 14, maxWidth: 420 }}>
          <Listbox accessibilityLabel="Inbox">
            <Each of={rows()} key={(row) => row.id}>
              {(row) => (
                <SwipeActions
                  testID={`row-${row().id}`}
                  onValueChange={(next, details) => {
                    openSide.set(next ?? "closed");
                    log(`${row().id}: ${next ?? "closed"} (${details.reason})`);
                  }}
                >
                  <SwipeActionsLeading>
                    <SwipeAction
                      tone="primary"
                      accessibilityLabel={row().starred ? "Unstar" : "Star"}
                      onPress={() => {
                        patch(row().id, { starred: !row().starred });
                        log(`${row().id}: star`);
                      }}
                    >
                      {row().starred ? "Unstar" : "Star"}
                    </SwipeAction>
                  </SwipeActionsLeading>
                  <SwipeActionsTrailing>
                    <SwipeAction
                      accessibilityLabel="Archive"
                      onPress={() => {
                        remove(row().id);
                        log(`${row().id}: archive`);
                      }}
                    >
                      Archive
                    </SwipeAction>
                    <SwipeAction
                      tone="destructive"
                      accessibilityLabel="Delete"
                      onPress={() => {
                        remove(row().id);
                        log(`${row().id}: delete`);
                      }}
                    >
                      Delete
                    </SwipeAction>
                  </SwipeActionsTrailing>
                  <ListboxItem
                    value={String(row().id)}
                    textValue={`${row().from}, ${row().subject}`}
                  >
                    <ItemContent>
                      <ItemTitle>{row().subject}</ItemTitle>
                      <ItemDescription>{row().from}</ItemDescription>
                    </ItemContent>
                  </ListboxItem>
                </SwipeActions>
              )}
            </Each>
          </Listbox>
          <If when={rows().length === 0}>
            <Text style={{ color: ui().muted }}>All messages handled</Text>
          </If>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Action tones" axis="block">
          <View style={{ maxWidth: 420 }}>
            <SwipeActions testID="tones-row">
              <SwipeActionsLeading>
                <SwipeAction tone="primary">Primary</SwipeAction>
              </SwipeActionsLeading>
              <SwipeActionsTrailing>
                <SwipeAction tone="neutral">Neutral</SwipeAction>
                <SwipeAction tone="destructive">Destructive</SwipeAction>
              </SwipeActionsTrailing>
              <Item>
                <ItemContent>
                  <ItemTitle>Every action tone</ItemTitle>
                  <ItemDescription>
                    Swipe right for primary, left for neutral and destructive
                  </ItemDescription>
                </ItemContent>
              </Item>
            </SwipeActions>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
