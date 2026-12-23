// Apple's modal material on a sheet's panel, and a panel whose app gives it a fill of its own.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { Sheet, SheetContent, SheetTrigger } from "../../../packages/ui";

selectTheme(apple);

function App() {
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Sheet>
        <SheetTrigger>Open Themed</SheetTrigger>
        <SheetContent testID="themed">
          <Text>Themed panel</Text>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger>Open Own</SheetTrigger>
        <SheetContent testID="own" style={{ backgroundColor: "#123456" }}>
          <Text>Own panel</Text>
        </SheetContent>
      </Sheet>
    </View>
  );
}

mount(App);
