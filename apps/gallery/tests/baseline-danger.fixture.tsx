import { mount, signal, Text, View } from "nsh";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  toast,
  Toaster,
} from "../../../packages/ui";

function App() {
  const action = signal("none");
  const restored = signal(false);
  return (
    <View style={{ flex: 1, padding: 12, gap: 10 }}>
      <Text testID="action">{() => `action:${action()}`}</Text>
      <Text testID="restored">{() => `restored:${restored()}`}</Text>
      <Toaster />

      <AlertDialog onAction={(event) => action.set(event.action ?? "null")}>
        <AlertDialogTrigger testID="open-alert">Open delete</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete the photo?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction id="delete" role="destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Button
        testID="delete-draft"
        onPress={() =>
          toast("Draft deleted", {
            duration: Infinity,
            action: { label: "Undo", onPress: () => restored.set(true) },
          })
        }
      >
        Delete draft
      </Button>
    </View>
  );
}

mount(App);
