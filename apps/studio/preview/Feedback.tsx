import { View } from "nsh";

// Feedback: alerts and progress bars.
import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { Progress } from "@/packages/ui/progress";

import { boardStyle, itemStyle } from "./layout";

export function FeedbackBoard() {
  return (
    <View style={boardStyle()}>
      <View style={itemStyle()}>
        <Alert variant="default">
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>
            A default alert: the theme's foreground, surface and edge.
          </AlertDescription>
        </Alert>
      </View>
      <View style={itemStyle()}>
        <Alert variant="destructive">
          <AlertTitle>Something went wrong</AlertTitle>
          <AlertDescription>A destructive alert uses the danger tone.</AlertDescription>
        </Alert>
      </View>

      <View style={{ ...itemStyle(), gap: 10 }}>
        <Progress value={35} accessibilityLabel="Upload progress" />
        <Progress value={75} accessibilityLabel="Sync progress" />
        <Progress value={100} accessibilityLabel="Done progress" />
        <Progress indeterminate accessibilityLabel="Loading progress" />
      </View>
    </View>
  );
}
