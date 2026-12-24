import { mount, signal, Text, View } from "nsh";
import { setLocale } from "nsh/i18n";

import { Button } from "../../../packages/ui/button";
import { toast, type ToastDismissDetails, Toaster } from "../../../packages/ui/toast";

/** Why a toast went, as the log says it. */
function reasonOf(details: ToastDismissDetails): string {
  return details.actionLabel ? `${details.reason} ${details.actionLabel}` : details.reason;
}

function App() {
  const status = signal("idle");
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Text>{`status=${status()}`}</Text>
      <Button
        onPress={() => {
          const id = toast("Hello", {
            id: "a",
            duration: Infinity,
            onDismiss: (details) => status.set(`dismissed ${reasonOf(details)}`),
          });
          status.set(`raised ${id}`);
        }}
      >
        Raise
      </Button>
      <Button
        onPress={() => status.set(toast.update("a", { title: "Updated" }) ? "updated" : "missing")}
      >
        Update
      </Button>
      <Button
        onPress={() => {
          toast("Gone", {
            id: "b",
            duration: Infinity,
            action: { label: "Undo" },
            onDismiss: (details) => status.set(`dismissed ${reasonOf(details)}`),
          });
        }}
      >
        With undo
      </Button>
      <Button onPress={() => toast.dismiss("a")}>Dismiss</Button>
      <Button
        onPress={() => {
          toast("Closable", { id: "c", duration: Infinity, closeButton: {} });
        }}
      >
        With close
      </Button>
      <Button
        onPress={() => {
          toast("Own words", { id: "d", duration: Infinity, closeButton: { label: "Dismiss it" } });
        }}
      >
        With label
      </Button>
      <Button onPress={() => setLocale("zh-CN")}>Chinese</Button>
      <Button onPress={() => setLocale(null)}>Device language</Button>
      <Button onPress={() => status.set(toast.update("missing", { title: "x" }) ? "yes" : "no")}>
        Missing
      </Button>
      <Button
        onPress={() => {
          toast("Saving", { id: "load", testID: "load", type: "loading", duration: Infinity });
        }}
      >
        Loading
      </Button>
      <Button
        onPress={() => {
          toast.update("load", { title: "Saved", type: "success" });
        }}
      >
        Done
      </Button>
      <Toaster />
    </View>
  );
}

mount(App);
