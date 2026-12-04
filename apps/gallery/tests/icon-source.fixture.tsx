/**
 * Icons from an image source: `IconSource` is a lucide node or a string, so a component draws
 * either. The string here stands in for an icon set's (`nsh-icon-lucide`): a lucide-shaped SVG
 * stroked in `currentColor`, as a set ships it.
 */
import { colors } from "@shadcn-nsh/theme";
import { Search } from "lucide";
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Icon } from "../../../packages/ui";
import { Button } from "../../../packages/ui/button";

/** A lucide search glyph as a set hands it over: an SVG `data:` URI stroked in `currentColor`. */
const SEARCH_URI = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.34-4.34"/></svg>`,
)}`;

function App() {
  const size = signal(24);
  return (
    <View style={{ gap: 8 }}>
      <View testID="string-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <Icon icon={SEARCH_URI} size={size()} tint={colors.foreground} />
      </View>
      <View testID="node-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <Icon icon={Search} size={size()} tint={colors.foreground} />
      </View>

      <Button testID="button-string" icon={SEARCH_URI}>
        <Text>Search</Text>
      </Button>
      <Button testID="button-node" icon={Search}>
        <Text>Search</Text>
      </Button>
      <Button testID="button-none">
        <Text>Search</Text>
      </Button>

      <BaseButton onPress={() => size.set(size() === 24 ? 40 : 24)}>
        <Text>Flip size</Text>
      </BaseButton>
    </View>
  );
}

mount(App);
