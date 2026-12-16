import { mount, signal, Text, View } from "nsh";

import {
  Button,
  MessageScroller,
  MessageScrollerButton,
  type MessageScrollerRef,
  MessageScrollerViewport,
  MessageScrollerItem,
} from "../../../packages/ui";

/** A control beside the transcript, as an app's would be: it holds the scroller's ref and moves it. */
function Controls(props: { scroller: () => MessageScrollerRef | undefined }) {
  return (
    <Button
      variant="secondary"
      onPress={() => {
        props.scroller()?.scrollToMessage("2", { align: "center" });
      }}
    >
      Jump to 2
    </Button>
  );
}

function App() {
  const offset = signal(0);
  const content = signal(0);
  const count = signal(8);
  const direction = signal<"start" | "end">("end");
  const scroller = signal<MessageScrollerRef | undefined>(undefined);
  const turns = () =>
    Array.from({ length: count() }, (_, i) => ({ id: i + 1, text: `Turn ${i + 1}` }));
  return (
    <View style={{ gap: 8 }}>
      <View style={{ gap: 8 }}>
        <MessageScroller ref={(made) => scroller.set(made)} style={{ width: 320, height: 240 }}>
          <MessageScrollerViewport
            each={turns()}
            keyExtractor={(turn) => String(turn.id)}
            accessibilityLabel="Conversation"
            estimatedItemSize={60}
            onScroll={(e) => {
              offset.set(Math.round(e.offset.y));
              content.set(Math.round(e.contentSize.height));
            }}
          >
            {(item) => (
              <MessageScrollerItem messageId={() => String(item().id)}>
                <View style={{ height: 60 }}>
                  <Text>{item().text}</Text>
                </View>
              </MessageScrollerItem>
            )}
          </MessageScrollerViewport>
          <MessageScrollerButton direction={direction()} />
        </MessageScroller>
        <Controls scroller={scroller} />
        <Button
          variant="secondary"
          onPress={() => direction.set(direction() === "end" ? "start" : "end")}
        >
          Reverse
        </Button>
      </View>
      <Button onPress={() => count.set(count() + 1)}>Send</Button>
      <Text>{`offset=${offset()}`}</Text>
      <Text>{`content=${content()}`}</Text>
      <Text>{`turns=${count()}`}</Text>
    </View>
  );
}

mount(App);
