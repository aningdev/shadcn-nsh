import { colors } from "@shadcn-nsh/theme";
import { View } from "nsh";

/** The small primary-ink dot a changed setting or tab shows. */
export function ChangedDot(props: { testID?: string }) {
  return (
    <View
      testID={props.testID}
      style={{
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.primaryInk,
        flexShrink: 0,
      }}
    />
  );
}
