import { mount, signal, Text, View } from "nsh";

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerItem,
  type MessageScrollerRef,
  MessageScrollerViewport,
} from "../../../packages/ui";

/** The edges as the scroller reports them, for the test to watch. */
function Edges(props: { scroller: () => MessageScrollerRef | undefined }) {
  return (
    <View>
      <Text>{`atStart=${props.scroller()?.atStart}`}</Text>
      <Text>{`atEnd=${props.scroller()?.atEnd}`}</Text>
    </View>
  );
}

function App() {
  const scroller = signal<MessageScrollerRef | undefined>(undefined);
  const offset = signal(0);
  const turns = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, text: `Turn ${i + 1}` }));
  return (
    <View style={{ gap: 8 }}>
      <MessageScroller
        ref={(made) => scroller.set(made)}
        defaultScrollPosition="start"
        style={{ width: 320, height: 240 }}
      >
        <MessageScrollerViewport
          each={turns}
          keyExtractor={(turn) => String(turn.id)}
          accessibilityLabel="Conversation"
          estimatedItemSize={60}
          onScroll={(e) => offset.set(Math.round(e.offset.y))}
        >
          {(item) => (
            <MessageScrollerItem messageId={() => String(item().id)}>
              <View style={{ height: 60 }}>
                <Text>{item().text}</Text>
              </View>
            </MessageScrollerItem>
          )}
        </MessageScrollerViewport>
        <MessageScrollerButton direction="end" />
      </MessageScroller>
      <Edges scroller={scroller} />
      <Text>{`offset=${offset()}`}</Text>
    </View>
  );
}

mount(App);
