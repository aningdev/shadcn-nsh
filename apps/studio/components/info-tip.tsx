import { Text } from "nsh";

import { IconButton } from "@/packages/ui/button";
import { Info } from "@/packages/ui/lib/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/packages/ui/tooltip";

/** A small info button that explains a setting in a rich tooltip. */
export function InfoTip(props: { label: string; text: string }) {
  return (
    <Tooltip delay={250}>
      <TooltipTrigger>
        <IconButton
          variant="ghost"
          size="sm"
          icon={Info}
          accessibilityLabel={`About ${props.label}`}
          style={{ width: 20, height: 20, padding: 0 }}
        />
      </TooltipTrigger>
      <TooltipContent rich side="bottom" align="start" collisionPadding={8}>
        <Text style={{ width: 240, fontSize: 12, lineHeight: 17 }}>{props.text}</Text>
      </TooltipContent>
    </Tooltip>
  );
}
