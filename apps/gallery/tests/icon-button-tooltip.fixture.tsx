import { colors } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import {
  IconButton,
  RoundButton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  tooltipBubble,
} from "../../../packages/ui";
import { Icon, Plus, X } from "../../../packages/ui/lib/icons";

/**
 * An icon-only button names itself: a pointer resting on it reads its `accessibilityLabel`
 * (`tooltipBubble` of the same word), and a `tooltip` the app gives replaces it.
 */
function App() {
  return (
    <View style={{ padding: 20, gap: 24, alignItems: "flex-start" }}>
      <IconButton variant="ghost" accessibilityLabel="Close" onPress={() => {}}>
        <Icon icon={X} size={16} tint={colors.foreground} />
      </IconButton>
      <IconButton
        variant="ghost"
        accessibilityLabel="Add a file"
        tooltip={tooltipBubble("Add a file to this folder")}
        onPress={() => {}}
      >
        <Icon icon={Plus} size={16} tint={colors.foreground} />
      </IconButton>
      <Tooltip>
        <TooltipTrigger>
          <IconButton variant="ghost" accessibilityLabel="Share" onPress={() => {}}>
            <Icon icon={Plus} size={16} tint={colors.foreground} />
          </IconButton>
        </TooltipTrigger>
        <TooltipContent>Share with your team</TooltipContent>
      </Tooltip>
      <RoundButton accessibilityLabel="Play" onPress={() => {}}>
        <Icon icon={Plus} size={18} tint={colors.foreground} />
      </RoundButton>
    </View>
  );
}

mount(App);
