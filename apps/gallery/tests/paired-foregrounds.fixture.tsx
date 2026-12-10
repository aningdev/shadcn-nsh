// Every face names the ink its content takes: a card's title, a row's label and a popup's item
// follow the pair their theme states, and a fill the pointer puts on them (`accent`) brings that
// fill's own ink with it. The `Pairs` theme gives each pair a colour of its own, so content that
// still read the plain text colour would show.
import { defineTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../../packages/ui";
import { Alert, AlertTitle } from "../../../packages/ui/alert";
import { Attachment, AttachmentTitle } from "../../../packages/ui/attachment";
import { Badge } from "../../../packages/ui/badge";
import { Button } from "../../../packages/ui/button";
import { Card, CardTitle } from "../../../packages/ui/card";
import { Pagination } from "../../../packages/ui/pagination";
import { Table, TableBody, TableCell, TableRow } from "../../../packages/ui/table";

const { spec } = nshGallery;

/**
 * The same theme with a colour of its own for each pair: red on the card, green in a popup, blue
 * under the pointer's fill. The text colour stays what it was, so a face that reads it instead of
 * its own pair shows the difference.
 */
const pairs = defineTheme({
  extends: spec,
  id: "pairs",
  label: "Pairs",
  tokens: {
    light: {
      "card-foreground": "oklch(0.505 0.213 27.3)",
      "popover-foreground": "oklch(0.519 0.13 150.2)",
      "accent-foreground": "oklch(0.488 0.217 264.4)",
    },
    dark: {
      "card-foreground": "oklch(0.505 0.213 27.3)",
      "popover-foreground": "oklch(0.519 0.13 150.2)",
      "accent-foreground": "oklch(0.488 0.217 264.4)",
    },
  },
});

/**
 * The same colours, but the pointer washes a row with a primary tint instead of the accent: an ink
 * that pairs with the accent must not follow a fill the accent does not paint.
 */
const wash = defineTheme({
  extends: pairs.spec,
  id: "wash",
  label: "Wash",
  controls: { list: { item: { hover: { tint: "primary" } } } },
});

function App() {
  return (
    <>
      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button onPress={() => selectTheme(null)}>Build-time</Button>
          <Button onPress={() => selectTheme(pairs)}>Pairs</Button>
          <Button onPress={() => selectTheme(apple)}>Apple</Button>
          <Button onPress={() => selectTheme(shadcn)}>shadcn</Button>
          <Button onPress={() => selectTheme(wash)}>Wash</Button>
        </View>
        <Card>
          <CardTitle>Card ink</CardTitle>
        </Card>
        <Alert>
          <AlertTitle>Alert ink</AlertTitle>
        </Alert>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>Cell ink</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Attachment>
          <AttachmentTitle>Attachment ink</AttachmentTitle>
        </Attachment>
        <Pagination page={1} totalPages={3} accessibilityLabel="Pages" />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button variant="destructive">Destructive ink</Button>
          <Badge tone="destructive">Badge ink</Badge>
        </View>
        {/* Each pair as its own text, to compare a face's content against: a column, so no swatch is
          clipped off the edge of a narrow window. */}
        <View style={{ flexDirection: "column", gap: 2 }}>
          <Text class="text-card-foreground">Card pair</Text>
          <Text class="text-popover-foreground">Popover pair</Text>
          <Text class="text-accent-foreground">Accent pair</Text>
          <Text class="text-destructive">Destructive tone</Text>
          <Text class="text-destructive-foreground">Destructive pair</Text>
          <Text class="text-foreground">Plain ink</Text>
        </View>
      </View>
      <Menu>
        <MenuTrigger>Open</MenuTrigger>
        <MenuContent>
          <MenuItem>Menu row ink</MenuItem>
          <MenuItem>Menu rest ink</MenuItem>
        </MenuContent>
      </Menu>
    </>
  );
}

mount(App);
