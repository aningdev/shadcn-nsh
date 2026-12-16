// Gallery fixture for listbox: a list the app holds (controlled), one that holds its own value, one
// that takes several, and a sectioned one with a disabled row. Each writes back what it holds and
// what its callback reported, so a test reads the state off the screen.
import { mount, signal, Text, View } from "nsh";

import {
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxSeparator,
} from "../../../packages/ui";

/** A value as the detail lines say it: `none`, a row's value, or a `multiple` list's values. */
function shown(value: string | string[] | null): string {
  if (value === null) return "none";
  return Array.isArray(value) ? `[${value.join(",")}]` : value;
}

/** A column of the page: one list and the lines it writes back. */
const column = { width: 168, flexDirection: "column", gap: 8 } as const;

function App() {
  // The app holds this list's value: what the callback reported, and what the list draws.
  const held = signal<string | string[] | null>("nearby");
  const holdReported = signal("none");
  // An uncontrolled list: this is only what its callback said, from its `defaultValue` on.
  const said = signal("none");
  const many = signal("none");
  const sectioned = signal("none");
  const typed = signal("none");
  const pages = signal("none");
  const deselected = signal("none");
  const readonlySaid = signal("none");
  const looped = signal("none");
  const why = signal("none");
  const note = (to: string | string[] | null, reason: string, source?: string) =>
    why.set(`${shown(to)} ${reason}${source ? ` ${source}` : ""}`);
  return (
    <View
      testID="page"
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "flex-start",
        gap: 12,
        padding: 12,
      }}
    >
      <View style={column}>
        <Text testID="held" class="text-muted-foreground">
          held={shown(held())}
        </Text>
        <Text testID="hold-reported" class="text-muted-foreground">
          holdReported={holdReported()}
        </Text>
        <Text testID="why" class="text-muted-foreground">
          why={why()}
        </Text>
        <Listbox
          testID="held-list"
          accessibilityLabel="Nearby"
          value={held()}
          onValueChange={(next, details) => {
            holdReported.set(shown(next));
            note(next, details.reason, details.source);
            held.set(next);
          }}
        >
          <ListboxItem
            testID="held-nearby"
            value="nearby"
            accessibilityState={{ busy: true, expanded: true }}
          >
            <ItemContent>
              <ItemTitle>Nearby</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ListboxItemIndicator testID="held-nearby-check" />
            </ItemActions>
          </ListboxItem>
          <ListboxItem testID="held-recent" value="recent">
            <ItemContent>
              <ItemTitle>Recent</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ListboxItemIndicator testID="held-recent-check" />
            </ItemActions>
          </ListboxItem>
          <ListboxItem testID="held-far" value="far">
            <ItemContent>
              <ItemTitle>Far away</ItemTitle>
            </ItemContent>
            <ItemActions>
              <ListboxItemIndicator testID="held-far-check" />
            </ItemActions>
          </ListboxItem>
        </Listbox>
      </View>

      <View style={column}>
        <Text testID="own-said" class="text-muted-foreground">
          ownSaid={said()}
        </Text>
        <Listbox
          testID="own-list"
          accessibilityLabel="Own"
          defaultValue="week"
          onValueChange={(next, details) => {
            said.set(shown(next));
            note(next, details.reason, details.source);
          }}
        >
          <ListboxItem testID="own-day" value="day">
            <ItemContent>
              <ItemTitle>Day</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="own-week" value="week">
            <ItemContent>
              <ItemTitle>Week</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>

        <Text testID="many-said" class="text-muted-foreground">
          manySaid={many()}
        </Text>
        <Listbox
          testID="many-list"
          accessibilityLabel="Many"
          multiple
          onValueChange={(next, details) => {
            many.set(shown(next));
            note(next, details.reason, details.source);
          }}
        >
          <ListboxItem testID="many-a" value="a">
            <ItemContent>
              <ItemTitle>A</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="many-b" value="b">
            <ItemContent>
              <ItemTitle>B</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="many-c" value="c">
            <ItemContent>
              <ItemTitle>C</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="many-off" value="off" disabled>
            <ItemContent>
              <ItemTitle>Off</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>
      </View>

      <View style={column}>
        <Text testID="sectioned-said" class="text-muted-foreground">
          sectionedSaid={sectioned()}
        </Text>
        <Listbox
          testID="sectioned-list"
          accessibilityLabel="Sectioned"
          onValueChange={(next, details) => {
            sectioned.set(shown(next));
            note(next, details.reason, details.source);
          }}
        >
          <ListboxGroup testID="group-recent">
            <ListboxGroupLabel testID="group-recent-label">Recent</ListboxGroupLabel>
            <ListboxItem testID="first" value="first">
              <ItemContent>
                <ItemTitle>First</ItemTitle>
                <ItemDescription>Above the others</ItemDescription>
              </ItemContent>
            </ListboxItem>
            <ListboxItem
              testID="gap"
              value="gap"
              disabled
              accessibilityState={{ busy: true, disabled: false }}
            >
              <ItemContent>
                <ItemTitle>Gap</ItemTitle>
              </ItemContent>
            </ListboxItem>
            <ListboxItem testID="second" value="second">
              <ItemContent>
                <ItemTitle>Second</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </ListboxGroup>
          <ListboxSeparator testID="sectioned-separator" />
          <ListboxGroup testID="group-old">
            <ListboxGroupLabel testID="group-old-label">Older</ListboxGroupLabel>
            <ListboxItem testID="third" value="third">
              <ItemContent>
                <ItemTitle>Third</ItemTitle>
              </ItemContent>
            </ListboxItem>
          </ListboxGroup>
        </Listbox>
      </View>

      <View style={column}>
        <Listbox
          testID="row-list"
          accessibilityLabel="Sideways"
          orientation="horizontal"
          onValueChange={(next, details) => note(next, details.reason, details.source)}
        >
          <ListboxItem testID="left" value="left">
            <ItemContent>
              <ItemTitle>Left</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="right" value="right">
            <ItemContent>
              <ItemTitle>Right</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>
      </View>
      <View style={column}>
        <Text testID="type-said" class="text-muted-foreground">
          typeSaid={typed()}
        </Text>
        <Listbox
          testID="type-list"
          accessibilityLabel="Typing"
          activation="automatic"
          onValueChange={(next, details) => {
            typed.set(shown(next));
            note(next, details.reason);
          }}
        >
          <ListboxItem testID="type-apple" value="one" textValue="Apple">
            <ItemContent>
              <ItemTitle>Apple</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="type-berry" value="two" textValue="Blueberry" disabled>
            <ItemContent>
              <ItemTitle>Blueberry</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="type-banana" value="three" textValue="Banana">
            <ItemContent>
              <ItemTitle>Banana</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="type-apricot" value="four" textValue="Apricot">
            <ItemContent>
              <ItemTitle>Apricot</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="type-cherry" value="five" textValue="Cherry">
            <ItemContent>
              <ItemTitle>Cherry</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>
      </View>
      <View style={column}>
        <Text testID="pages-said" class="text-muted-foreground">
          pagesSaid={pages()}
        </Text>
        <Listbox
          testID="pages-list"
          accessibilityLabel="Pages"
          multiple
          onValueChange={(next, details) => {
            pages.set(shown(next));
            note(next, details.reason);
          }}
        >
          <Each
            of={["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"]}
            key={(value: string) => value}
          >
            {(value) => (
              <ListboxItem
                testID={`page-${value()}`}
                value={value()}
                textValue={value().toUpperCase()}
              >
                <ItemContent>
                  <ItemTitle>{value().toUpperCase()}</ItemTitle>
                </ItemContent>
              </ListboxItem>
            )}
          </Each>
        </Listbox>
      </View>
      <View style={column}>
        <Text testID="deselect-said" class="text-muted-foreground">
          deselectSaid={deselected()}
        </Text>
        <Listbox
          testID="deselect-list"
          accessibilityLabel="Deselect"
          defaultValue="one"
          deselectable
          onValueChange={(next, details) => {
            deselected.set(shown(next));
            note(next, details.reason);
          }}
        >
          <ListboxItem testID="deselect-one" value="one">
            <ItemContent>
              <ItemTitle>One</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="deselect-two" value="two">
            <ItemContent>
              <ItemTitle>Two</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>
      </View>
      <View style={column}>
        <Text testID="readonly-said" class="text-muted-foreground">
          readonlySaid={readonlySaid()}
        </Text>
        <Listbox
          testID="readonly-list"
          accessibilityLabel="Read only"
          defaultValue="one"
          readOnly
          onValueChange={(next, details) => {
            readonlySaid.set(shown(next));
            note(next, details.reason);
          }}
        >
          <ListboxItem testID="readonly-one" value="one">
            <ItemContent>
              <ItemTitle>One</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="readonly-two" value="two">
            <ItemContent>
              <ItemTitle>Two</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>
      </View>
      <View style={column}>
        <Text testID="loop-said" class="text-muted-foreground">
          loopSaid={looped()}
        </Text>
        <Listbox
          testID="loop-list"
          accessibilityLabel="Loop"
          defaultValue="a"
          onValueChange={(next, details) => {
            looped.set(shown(next));
            note(next, details.reason);
          }}
        >
          <ListboxItem testID="loop-a" value="a">
            <ItemContent>
              <ItemTitle>A</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="loop-b" value="b">
            <ItemContent>
              <ItemTitle>B</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>
        <Listbox
          testID="no-loop-list"
          accessibilityLabel="No loop"
          defaultValue="a"
          loop={false}
          onValueChange={(next, details) => {
            looped.set(shown(next));
            note(next, details.reason);
          }}
        >
          <ListboxItem testID="no-loop-a" value="a">
            <ItemContent>
              <ItemTitle>A</ItemTitle>
            </ItemContent>
          </ListboxItem>
          <ListboxItem testID="no-loop-b" value="b">
            <ItemContent>
              <ItemTitle>B</ItemTitle>
            </ItemContent>
          </ListboxItem>
        </Listbox>
      </View>
    </View>
  );
}

mount(App);
