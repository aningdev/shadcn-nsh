import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Tooltip, TooltipContent, TooltipTrigger } from "../../../packages/ui";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Tooltip>
        <TooltipTrigger>{swapped() ? <Text>Element hover</Text> : "String hover"}</TooltipTrigger>
        <TooltipContent>Tip</TooltipContent>
      </Tooltip>
    </View>
  );
}

mount(App);
