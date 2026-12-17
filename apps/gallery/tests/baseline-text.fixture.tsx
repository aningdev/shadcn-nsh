import { mount, Text, View } from "nsh";

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "../../../packages/ui";

const LONG_GERMAN_WORD = "Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz";

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Button testID="button-box">Grüße senden</Button>
      <Badge testID="badge-box">Neu</Badge>
      <Item testID="item-box">
        <ItemContent>
          <ItemTitle>Listeneintrag</ItemTitle>
          <ItemDescription>Kurze Beschreibung für das Element.</ItemDescription>
        </ItemContent>
      </Item>
      <Card testID="card-box" style={{ width: 320 }}>
        <CardHeader>
          <CardTitle>Karte</CardTitle>
          <CardAction testID="card-action">
            <Button size="sm" variant="outline">
              Öffnen
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent testID="card-content">
          <Text>Inhalt zum Kopieren</Text>
        </CardContent>
      </Card>
      <View testID="narrow-box" style={{ width: 240 }}>
        <Item testID="long-item">
          <ItemContent>
            <ItemTitle>{LONG_GERMAN_WORD}</ItemTitle>
            <ItemDescription>{LONG_GERMAN_WORD}</ItemDescription>
          </ItemContent>
        </Item>
      </View>
      <View testID="narrow-badge-box" style={{ width: 120 }}>
        <Badge testID="long-badge">{LONG_GERMAN_WORD}</Badge>
      </View>
    </View>
  );
}

mount(App);
