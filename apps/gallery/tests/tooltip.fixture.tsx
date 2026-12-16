import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Button,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipRow,
  TooltipTrigger,
  tooltipBubble,
} from "../../../packages/ui";

function App() {
  const off = signal(false);
  const last = signal("");
  const picked = signal("");
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Text>{`last=${last()}`}</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <Tooltip
        onOpenChange={(open, details) =>
          last.set(`${open} ${details.reason} ${details.source ?? "none"}`)
        }
      >
        <TooltipTrigger>
          <Button variant="secondary" disabled={off()}>
            Hover A
          </Button>
        </TooltipTrigger>
        <TooltipContent>Tip A</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger>Hover B</TooltipTrigger>
        <TooltipContent>Tip B</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger>Hover C</TooltipTrigger>
        <TooltipContent shortcut="mod+k">Delete forever</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger>Hover D</TooltipTrigger>
        <TooltipContent rich title="Approved by 3 reviewers">
          <TooltipRow note="2h ago">Alex Chen</TooltipRow>
          <TooltipRow note="1h ago">Sam Rivera</TooltipRow>
        </TooltipContent>
      </Tooltip>
      <Tooltip open side="bottom" align="end" sideOffset={20} collisionPadding={12}>
        <TooltipTrigger>Hover E</TooltipTrigger>
        <TooltipContent testID="tip-e" style={{ width: 120 }}>
          Tip E
        </TooltipContent>
      </Tooltip>
      <Menu>
        <MenuTrigger>
          <View
            role="button"
            accessibilityLabel="Actions"
            tooltip={tooltipBubble("More actions")}
            style={{ padding: 8, borderWidth: 1, borderColor: "#00000022", borderRadius: 6 }}
          >
            <Text>Actions</Text>
          </View>
        </MenuTrigger>
        <MenuContent>
          <MenuItem onSelect={() => picked.set("chosen")}>
            <Text>Choose</Text>
          </MenuItem>
        </MenuContent>
      </Menu>
      <Text>{`picked ${picked()}`}</Text>
    </View>
  );
}

mount(App);
