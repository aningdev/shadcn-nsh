import { mount, View } from "nsh";

import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "../../../packages/ui";

const LONG_WORD = "Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz";

function App() {
  return (
    <View style={{ padding: 12 }}>
      <Item testID="narrow-item">
        <ItemContent>
          <ItemTitle testID="narrow-title">{LONG_WORD}</ItemTitle>
          <ItemDescription testID="narrow-description">{LONG_WORD}</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="sm">Open</Button>
        </ItemActions>
      </Item>
    </View>
  );
}

mount(App);
