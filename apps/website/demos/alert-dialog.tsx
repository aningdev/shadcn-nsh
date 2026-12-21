// The official alert dialog scene (`references/nsh/website/demos/el-alert-dialog.tsx`) with this
// library's parts: three alerts — a warning, one saving, and one sharing — each listed with what it
// is about and opened by a button with its name (the same on every screen), and an inspector holding what the last
// one resolved with. The parts register the text; `AlertDialogContent` shows the system's alert,
// which waits for one of its actions: a sheet that a dismissal closes is a `Sheet role="alertdialog"`.
import { Trash } from "lucide";
import { signal, Text, View } from "nsh";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/packages/ui/alert-dialog";

import { runDemo } from "./demo-entry";
import { DemoPage } from "./kit";
import { controlSize, sectionSurface } from "./look";
import { Panel, Split, ui } from "./stage";

type Role = "cancel" | "destructive" | undefined;

/** One alert: what it asks, the buttons it offers, and whether a press outside it dismisses it. */
type Alert = {
  id: string;
  label: string;
  detail: string;
  title: string;
  description: string;
  danger?: boolean;
  actions: { id: string; label: string; role?: Role }[];
};

const alerts: Alert[] = [
  {
    id: "delete",
    label: "Delete…",
    detail: "cancel + destructive roles",
    title: "Delete the photo?",
    description: "This cannot be undone.",
    danger: true,
    actions: [
      { id: "cancel", label: "Cancel", role: "cancel" },
      { id: "delete", label: "Delete", role: "destructive" },
    ],
  },
  {
    id: "save",
    label: "Save changes…",
    detail: "three actions",
    title: "Save changes?",
    description: "Your edits to “Trip notes” are not saved yet.",
    actions: [
      { id: "discard", label: "Don't save", role: "destructive" },
      { id: "cancel", label: "Cancel", role: "cancel" },
      { id: "save", label: "Save" },
    ],
  },
  {
    id: "share",
    label: "Share…",
    detail: "four actions, one destructive",
    title: "Share the photo",
    description: "Every label comes from the app.",
    actions: [
      { id: "copy", label: "Copy link" },
      { id: "save", label: "Save" },
      { id: "delete", label: "Delete", role: "destructive" },
      { id: "cancel", label: "Cancel", role: "cancel" },
    ],
  },
];

function App() {
  const answer = signal("–");
  const shown = signal(0);
  // The app's own copy of the open state: the component reports every change, the app follows.
  const open = signal<string | null>(null);
  const opened = (id: string) => {
    shown.update((n) => n + 1);
    open.set(id);
  };
  // An alert waits for an action: there is no dismissal to report, and a press outside it does
  // nothing. `onAction` is the only way out (`Sheet role="alertdialog"` is the dismissable one).
  const hint = "Choose an action: it is the only way the alert closes.";
  const chose = (action: string | null) =>
    answer.set(
      action === null
        ? "{ action: null } (closed without an action)"
        : `{ action: ${JSON.stringify(action)} }`,
    );

  return (
    <DemoPage title="Alert Dialog">
      <Text style={{ color: ui().muted }}>
        The platform's own alert; every label comes from the app.
      </Text>

      <Split
        gap={14}
        width={400}
        inspector={
          <>
            <Panel title={`AlertDialog.show resolved with (${shown()} shown)`}>
              <Text style={{ color: ui().accent, fontSize: 14, fontWeight: "600" }}>
                {answer()}
              </Text>
            </Panel>
            <Text style={{ color: ui().muted, fontSize: 12 }}>{hint}</Text>
          </>
        }
      >
        {/* A row per alert, on every screen: what it shows, and a button with its name at the end,
            as the official gallery opens the system's alert. */}
        <View style={{ ...sectionSurface(), overflow: "hidden" }}>
          {alerts.map((alert, i) => (
            <>
              {i > 0 ? (
                <View style={{ height: 1, marginLeft: 12, backgroundColor: ui().line }} />
              ) : null}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  minHeight: controlSize.row + 4,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Text style={{ flex: 1, fontSize: controlSize.detail, color: ui().muted }}>
                  {alert.detail}
                </Text>
                <AlertDialog
                  open={open() === alert.id}
                  onOpenChange={(next) => {
                    if (next) opened(alert.id);
                    else if (open() === alert.id) open.set(null);
                  }}
                  onAction={({ action }) => chose(action)}
                >
                  {/* The warning's trigger is the square one a heading holds, named for screen readers. */}
                  <If
                    when={alert.danger}
                    else={
                      <AlertDialogTrigger variant="secondary">{alert.label}</AlertDialogTrigger>
                    }
                  >
                    <AlertDialogTrigger
                      variant="destructive"
                      icon={Trash}
                      accessibilityLabel={alert.label}
                    />
                  </If>
                  <TheAlert alert={alert} />
                </AlertDialog>
              </View>
            </>
          ))}
        </View>
      </Split>
    </DemoPage>
  );
}

/** One alert's box, from its parts: the title and message the system draws, and its buttons. */
function TheAlert(props: { alert: Alert }) {
  return (
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{props.alert.title}</AlertDialogTitle>
        <AlertDialogDescription>{props.alert.description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        {props.alert.actions.map((action) => (
          <AlertDialogAction id={action.id} role={action.role}>
            {action.label}
          </AlertDialogAction>
        ))}
      </AlertDialogFooter>
    </AlertDialogContent>
  );
}

runDemo(App);
