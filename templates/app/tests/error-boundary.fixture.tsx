import { ErrorBoundary, mount, signal, Text } from "nsh";

import { AppErrorFallback } from "@/components/layout/app-error";

function Screen(props: { broken: () => boolean }) {
  if (props.broken()) throw new Error("screen broken");
  return <Text>Recovered screen</Text>;
}

function App() {
  const broken = signal(true);
  return (
    <ErrorBoundary
      fallback={(_error, reset) => (
        <AppErrorFallback
          reset={() => {
            broken.set(false);
            reset();
          }}
        />
      )}
    >
      <Screen broken={broken} />
    </ErrorBoundary>
  );
}

mount(App);
