import { mount, Text, View } from "nsh";

import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12 }}>
      <ItemGroup testID="inbox">
        <Item>
          <ItemContent>
            <ItemTitle>New comment</ItemTitle>
            <ItemDescription>Mira replied to your post in #design.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="ghost">
              Open
            </Button>
          </ItemActions>
        </Item>
        <ItemSeparator />
        <Item>
          <ItemContent>
            <ItemTitle role="header" accessibilityLevel={3}>
              Joined the team
            </ItemTitle>
            <ItemDescription>Designer, shipping the settings screens.</ItemDescription>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item>
          <ItemContent>
            <ItemTitle>Cover art</ItemTitle>
            <ItemDescription>1920 × 1080, ready to publish.</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
      <Text>End of the list</Text>
    </View>
  );
}

mount(App);
