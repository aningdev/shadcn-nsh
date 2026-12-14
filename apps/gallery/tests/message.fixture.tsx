import { mount, View } from "nsh";

import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageActions,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, width: 320 }}>
      <MessageGroup>
        <Message testID="incoming">
          <MessageAvatar testID="incoming-avatar" name="Ada Lovelace" />
          <MessageContent>
            <MessageHeader testID="incoming-header">Ada</MessageHeader>
            <Bubble>
              <BubbleContent testID="incoming-bubble">Hello there</BubbleContent>
            </Bubble>
            <MessageFooter testID="incoming-footer">
              9:41
              <MessageActions testID="incoming-actions">
                <Button testID="incoming-copy" variant="ghost" size="sm">
                  Copy
                </Button>
              </MessageActions>
            </MessageFooter>
          </MessageContent>
        </Message>
        <Message testID="outgoing" align="end">
          <MessageAvatar name="You" />
          <MessageContent>
            <Bubble align="end">
              <BubbleContent testID="outgoing-bubble">Hi Ada</BubbleContent>
            </Bubble>
            <MessageFooter>
              9:42
              <MessageActions testID="outgoing-actions">
                <Button testID="outgoing-copy" variant="ghost" size="sm">
                  Copy
                </Button>
              </MessageActions>
            </MessageFooter>
          </MessageContent>
        </Message>
        <Message testID="ghost">
          <MessageContent>
            <MessageHeader testID="ghost-header">Assistant</MessageHeader>
            <Bubble variant="ghost">
              <BubbleContent testID="ghost-bubble">No frame at all</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      </MessageGroup>
    </View>
  );
}

mount(App);
