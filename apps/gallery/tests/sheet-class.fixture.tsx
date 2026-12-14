// A sheet's panel takes an app's class: a text class on `SheetContent`'s `class` is the panel's ink
// and reaches the text the body holds.
import { mount, Text, View } from "nsh";

import { Sheet, SheetContent } from "../../../packages/ui/sheet";

function App() {
  return (
    <View class="bg-background gap-2">
      {/* What the theme's own classes resolve to, for the test to compare against. */}
      <View testID="ref-fill" class="bg-destructive" style={{ width: 8, height: 8 }} />
      <Text class="text-destructive">Reference ink</Text>

      <Sheet defaultOpen>
        <SheetContent class="text-destructive">
          <Text>Panel class text</Text>
        </SheetContent>
      </Sheet>
      <Sheet defaultOpen>
        <SheetContent>
          <Text>Plain text</Text>
        </SheetContent>
      </Sheet>
    </View>
  );
}

mount(App);
