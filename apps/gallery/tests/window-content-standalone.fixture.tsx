import { declareWindowBackdrop, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { createNavStack, NavPage, NavStack } from "../../../packages/ui/nav-stack";

declareWindowBackdrop("window");
selectTheme(winui);

const nav = createNavStack([{ name: "root" }]);

function App() {
  return (
    <NavStack state={nav}>
      {() => (
        <NavPage testID="standalone-page" title="Standalone">
          <Text>Standalone body</Text>
        </NavPage>
      )}
    </NavStack>
  );
}

mount(App);
