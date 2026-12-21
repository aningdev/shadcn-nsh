// A skeleton has no official example here, so this page is the library's own: a profile row, a
// list of rows and a card, each in the blocks the content will fill. Sizes are the caller's
// `style`, as shadcn's `className` is.
import { Loading, resource, signal, Text, View } from "nsh";

import { Swap } from "@/packages/ui";
import { Button } from "@/packages/ui/button";
import { Skeleton } from "@/packages/ui/skeleton";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";

/**
 * A line of text that is still coming: as tall as the type it will hold, as wide as it runs, and
 * no wider than its column (a narrow phone's).
 */
const line = (width: number) => ({ width, maxWidth: "100%" as const, height: 14 });

const ROWS = ["Design review", "Write release notes", "Ship the next build"];

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

function SkeletonRows() {
  return (
    <View style={{ gap: 12 }}>
      <Each of={ROWS}>
        {(_, index) => <Skeleton style={{ ...line(220 - index() * 30), height: 20 }} />}
      </Each>
    </View>
  );
}

function LoadedRows(props: { attempt: () => number }) {
  const rows = resource(async ({ signal }) => {
    await wait(1200, signal);
    return ROWS;
  });
  return (
    <Swap
      value={rows.state() === "ready" ? "content" : "skeleton"}
      fromScale={1}
      items={{
        skeleton: <SkeletonRows />,
        content: (
          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 13 }}>
              {() => (props.attempt() === 0 ? "First load" : `Reloaded ${props.attempt()} time(s)`)}
            </Text>
            <Each of={rows() ?? []}>
              {(row) => <Text style={{ fontSize: 14, lineHeight: 20 }}>{row()}</Text>}
            </Each>
          </View>
        ),
      }}
    />
  );
}

/** The rows load late; `Loading` holds `Skeleton` until the resource has its first value. */
function LoadingRows(props: { attempt: () => number }) {
  return (
    <Loading fallback={<SkeletonRows />}>
      <LoadedRows attempt={props.attempt} />
    </Loading>
  );
}

function App() {
  const attempt = signal(0);
  return (
    <DemoPage title="Skeleton">
      <DemoCard>
        <DemoSection title="Profile" axis="block">
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <Skeleton style={{ width: 48, height: 48, borderRadius: 24 }} />
            <View style={{ flexShrink: 1, minWidth: 0, gap: 8 }}>
              <Skeleton style={line(250)} />
              <Skeleton style={line(200)} />
            </View>
          </View>
        </DemoSection>

        <DemoSection title="List" axis="block">
          {[0, 1, 2].map(() => (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Skeleton style={{ width: 32, height: 32, borderRadius: 16 }} />
              <View style={{ flexGrow: 1, flexShrink: 1, minWidth: 0, gap: 6 }}>
                <Skeleton style={{ ...line(160), height: 12 }} />
                <Skeleton style={line(220)} />
              </View>
            </View>
          ))}
        </DemoSection>

        <DemoSection title="Card" axis="block">
          <View style={{ gap: 10 }}>
            <Skeleton style={{ ...line(180), height: 16 }} />
            <Skeleton style={line(320)} />
            <Skeleton style={line(260)} />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Skeleton style={{ width: 72, height: 28 }} />
              <Skeleton style={{ width: 72, height: 28 }} />
            </View>
          </View>
        </DemoSection>

        <DemoSection title="With Loading" axis="block">
          <Each of={[attempt()]} key={(n: number) => n}>
            {(n) => <LoadingRows attempt={n} />}
          </Each>
          <Button
            variant="secondary"
            size="sm"
            onPress={() => attempt.set(attempt() + 1)}
            style={{ alignSelf: "flex-start" }}
          >
            Reload
          </Button>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
