import { keyboardFrame, mount, Scroll, signal, Text, View } from "nsh";

import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  InputGroup,
  InputGroupInput,
  toast,
  Toaster,
} from "../../../packages/ui";

const rows = Array.from({ length: 20 }, (_, i) => `Line ${i + 1}`);

function App() {
  const plain = signal(0);
  const search = signal(0);
  const ime = signal(0);
  const scrolled = signal(0);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 12, gap: 10 }}>
        <Text>{`plain=${plain()}`}</Text>
        <Text>{`search=${search()}`}</Text>
        <Text>{`ime=${ime()}`}</Text>
        <Text>{`scrolled=${scrolled()}`}</Text>
        <Text>{() => `kb=${Math.round(keyboardFrame().height)}`}</Text>
        <Input testID="plain" placeholder="Plain field" onSubmit={() => plain.set(plain() + 1)} />
        <Input
          testID="search"
          placeholder="Search"
          keyboardType="default"
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          submitBehavior="submit"
          onSubmit={() => search.set(search() + 1)}
        />
        <InputGroup>
          <InputGroupInput
            testID="ime"
            placeholder="Search in group"
            submitBehavior="submit"
            onSubmit={() => ime.set(ime() + 1)}
          />
        </InputGroup>
        <Button testID="other" onPress={() => scrolled.set(scrolled())}>
          Elsewhere
        </Button>
        <Dialog>
          <DialogTrigger testID="open-dialog">Open dialog</DialogTrigger>
          <DialogContent testID="dialog-card">
            <DialogHeader>
              <DialogTitle>Message</DialogTitle>
            </DialogHeader>
            <Input testID="dialog-input" placeholder="Reply" />
          </DialogContent>
        </Dialog>
        <Button
          testID="show-toast"
          onPress={() => toast("Draft saved", { testID: "keyboard-toast", duration: Infinity })}
        >
          Show toast
        </Button>
      </View>
      <Scroll
        testID="page-scroll"
        accessibilityLabel="Page"
        keyboardDismissMode="on-drag"
        onScroll={(event) => scrolled.set(Math.round(event.offset.y))}
        style={{ flexGrow: 1, minHeight: 0 }}
      >
        <View style={{ gap: 4, padding: 12 }}>
          <Input testID="scrolled-input" placeholder="In the scroll" />
          <Each of={rows}>{(line) => <Text>{line()}</Text>}</Each>
        </View>
      </Scroll>
      <View testID="bottom-bar" style={{ height: 40, marginBottom: "env(keyboard-inset-height)" }}>
        <Text>Bottom bar</Text>
      </View>
      <Toaster />
    </View>
  );
}

mount(App);
