import { FileImage } from "lucide";
import { mount, signal, Text, View } from "nsh";

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "../../../packages/ui";

function App() {
  const opened = signal(false);
  const removed = signal(false);
  return (
    <View style={{ padding: 12, gap: 10, width: 320 }}>
      <Attachment testID="report">
        <AttachmentMedia>
          <Text>PDF</Text>
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>Quarterly report</AttachmentTitle>
          <AttachmentDescription>2.4 MB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction accessibilityLabel="Remove report" onPress={() => removed.set(true)}>
            ×
          </AttachmentAction>
        </AttachmentActions>
        <AttachmentTrigger
          testID="open-report"
          accessibilityLabel="Open report"
          onPress={() => opened.set(true)}
        />
      </Attachment>
      <Attachment
        testID="uploading"
        state="uploading"
        size="sm"
        orientation="vertical"
        progress={0.5}
      >
        <AttachmentMedia testID="uploading-media" icon={FileImage} />
        <AttachmentContent>
          <AttachmentTitle>Sunset.jpg</AttachmentTitle>
          <AttachmentDescription>Uploading…</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Text>{`opened=${opened()} removed=${removed()}`}</Text>
    </View>
  );
}

mount(App);
