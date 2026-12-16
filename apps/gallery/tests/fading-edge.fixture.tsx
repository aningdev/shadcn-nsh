import { mount, Text, View } from "nsh";

import {
  Dialog,
  DialogContent,
  MessageScroller,
  MessageScrollerItem,
  MessageScrollerViewport,
} from "../../../packages/ui";
import { CodeBlock, CodeBlockContent } from "../../../packages/ui/code-block";

const CODE = Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join("\n");

function App() {
  const turns = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, text: `Turn ${i + 1}` }));
  const list = (testID: string, fading?: number) => (
    <MessageScroller fadingEdgeLength={14} style={{ height: 160 }}>
      <MessageScrollerViewport
        testID={testID}
        fadingEdgeLength={fading}
        each={turns}
        keyExtractor={(turn) => String(turn.id)}
        estimatedItemSize={40}
      >
        {(item) => (
          <MessageScrollerItem messageId={() => String(item().id)}>
            <View style={{ height: 40 }}>
              <Text>{item().text}</Text>
            </View>
          </MessageScrollerItem>
        )}
      </MessageScrollerViewport>
    </MessageScroller>
  );
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View style={{ height: 120 }}>
        <CodeBlock>
          <CodeBlockContent testID="code-scroll" fadingEdgeLength={18}>
            {CODE}
          </CodeBlockContent>
        </CodeBlock>
      </View>
      <View style={{ height: 120 }}>
        <CodeBlock>
          <CodeBlockContent testID="code-default">{CODE}</CodeBlockContent>
        </CodeBlock>
      </View>
      <View style={{ height: 160 }}>{list("list-scroll", 14)}</View>
      <View style={{ height: 160 }}>{list("list-root")}</View>
      <View style={{ height: 160 }}>
        <MessageScroller fadingEdgeLength={14} style={{ height: 160 }}>
          <MessageScrollerViewport
            testID="list-override"
            fadingEdgeLength={20}
            each={turns}
            keyExtractor={(turn) => String(turn.id)}
            estimatedItemSize={40}
          >
            {(item) => (
              <MessageScrollerItem messageId={() => String(item().id)}>
                <View style={{ height: 40 }}>
                  <Text>{item().text}</Text>
                </View>
              </MessageScrollerItem>
            )}
          </MessageScrollerViewport>
        </MessageScroller>
      </View>
      <Dialog open>
        <DialogContent fadingEdgeLength={12}>
          <Text>Dialog fading edge</Text>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
