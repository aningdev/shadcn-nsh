// A sheet's body takes an app's class: `bodyClass` restyles the scrolling body and the text in it,
// and a text class on `popupClass` is the panel's ink.
import { mount, Text, View } from "nsh";

import { Sheet, SheetContent } from "../../../packages/ui/sheet";

function App() {
  return (
    <View class="bg-background gap-2">
      {/* What the theme's own classes resolve to, for the test to compare against. */}
      <View testID="ref-fill" class="bg-destructive" style={{ width: 8, height: 8 }} />
      <Text class="text-destructive">Reference ink</Text>

      <Sheet defaultOpen>
        <SheetContent bodyClass="text-destructive">
          <Text>Body class text</Text>
        </SheetContent>
      </Sheet>
      <Sheet defaultOpen>
        <SheetContent popupClass="text-destructive">
          <Text>Popup class text</Text>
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
