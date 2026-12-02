import { mount, View } from "nsh";

import {
  Bubble,
  BubbleContent,
  Message,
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
          <MessageAvatar name="Ada Lovelace" />
          <MessageContent>
            <MessageHeader>Ada</MessageHeader>
            <Bubble>
              <BubbleContent testID="incoming-bubble">Hello there</BubbleContent>
            </Bubble>
            <MessageFooter>9:41</MessageFooter>
          </MessageContent>
        </Message>
        <Message testID="outgoing" align="end">
          <MessageAvatar name="You" />
          <MessageContent>
            <Bubble align="end">
              <BubbleContent testID="outgoing-bubble">Hi Ada</BubbleContent>
            </Bubble>
            <MessageFooter>9:42</MessageFooter>
          </MessageContent>
        </Message>
      </MessageGroup>
    </View>
  );
}

mount(App);
