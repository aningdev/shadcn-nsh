// A tooltip's bubble: an app's class restyles it, and a theme switch recolours it while shown.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "../../../packages/ui";

selectTheme(winui);

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(null)}>Gallery palette</Button>
      <Tooltip>
        <TooltipTrigger>Hover A</TooltipTrigger>
        <TooltipContent testID="restyled" class="bg-destructive">
          Tip A
        </TooltipContent>
      </Tooltip>
      <Tooltip open>
        <TooltipTrigger>Shown</TooltipTrigger>
        <TooltipContent testID="shown">Tip B</TooltipContent>
      </Tooltip>
      <View testID="reference" class="bg-destructive" style={{ width: 8, height: 8 }} />
    </View>
  );
}

mount(App);
