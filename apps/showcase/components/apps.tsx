// What the two apps of the Apps group share: the shell pieces the gallery keeps in its own `ui.tsx` (an entering block, an icon tile, a caps label). Nothing
// here belongs to a component: it is the scene's, drawn over this library's theme.
import { alpha, colors, terminal, controlFace } from "@shadcn-nsh/theme";
import { Icon } from "@shadcn-nsh/ui";
import type { IconNode } from "lucide";
import { pixelRatio, View } from "nsh";
import type { ViewStyle } from "nsh";

/** One device pixel, in points (reading it in a binding follows the screen). */
export const hairline = () => 1 / pixelRatio();

/** A rounded icon tile (decoration: none in the terminal). */
export function IconTile(props: { icon: IconNode; tint?: string; size?: number }) {
  if (terminal) return null;
  const size = props.size ?? 40;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.secondary,
        ...controlFace("raised").style,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon icon={props.icon} size={size * 0.5} tint={props.tint ?? colors.foreground} />
    </View>
  );
}

/** The modal scrim (`backdropStyle` of an overlay): the window dimmed behind a card. */
export const backdrop = (): ViewStyle => ({ backgroundColor: alpha(colors.background, 0.72) });
