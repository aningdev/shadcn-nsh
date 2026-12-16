import { keymap, mount, signal, Text, View } from "nsh";

import { Dialog, DialogContent, DialogTrigger } from "../../../packages/ui/dialog";

function OverlayKeys(props: { onRun: () => void }) {
  // The open overlay owns its shortcut while it is mounted, even over the app's own binding.
  keymap.bind("mod+k", () => props.onRun(), { overFocused: true });
  return <Text>Overlay shortcut ready</Text>;
}

function App() {
  const outer = signal(0);
  const inner = signal(0);
  const open = signal(false);
  keymap.bind("mod+k", () => outer.set(outer() + 1));
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{`outer=${outer()} inner=${inner()}`}</Text>
      <Dialog open={open()} onOpenChange={(next) => open.set(next)}>
        <DialogTrigger testID="open-dialog">Open dialog</DialogTrigger>
        <DialogContent>
          {open() ? <OverlayKeys onRun={() => inner.set(inner() + 1)} /> : null}
          <Text>Dialog body</Text>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
