// What the app shows when a screen throws: the library's empty state with the words the app
// already has and one action, `reset`, which builds the screen again.
import { View } from "nsh";
import { t } from "nsh/i18n";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { colors } from "@/lib/ui/theme";

export type AppErrorFallbackProps = {
  /** Builds the children again: the ErrorBoundary's reset. */
  reset: () => void;
};

/** The app's fallback: a centered empty state, in the app's background. */
export function AppErrorFallback(props: AppErrorFallbackProps) {
  return (
    <View
      testID="app-error"
      style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", padding: 24 }}
    >
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{t("app.error.title")}</EmptyTitle>
          <EmptyDescription>{t("app.error.description")}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button testID="app-error-retry" onPress={props.reset}>
            {t("app.error.retry")}
          </Button>
        </EmptyContent>
      </Empty>
    </View>
  );
}
