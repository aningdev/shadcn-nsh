// Gallery fixture for file-input: a file input that takes PDFs and PNGs, opens the system's picker,
// takes the files dropped on it, lists what it holds and says what it refused — and a second one
// that holds a single file.

import { mount, signal, Text, View } from "nsh";

import {
  FileInput,
  FileInputDropzone,
  FileInputList,
  FileInputTrigger,
} from "../../../packages/ui";

function App() {
  const held = signal("");
  const refused = signal("");
  const single = signal("");
  const names = (files: { name: string }[]) => files.map((file) => file.name).join(",");
  const why = (entries: { file: { name: string }; reasons: string[] }[]) =>
    entries.map((entry) => `${entry.file.name}:${entry.reasons.join("+")}`).join(",");
  return (
    <View style={{ padding: 12, gap: 10, width: 320 }}>
      <FileInput
        accept=".pdf,image/png"
        maxSize={1024 * 1024}
        multiple
        onValueChange={(files, details) =>
          held.set(`${details.reason}:${details.source ?? "none"}=${names(files)}`)
        }
        onReject={(entries) => refused.set(why(entries))}
      >
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <FileInputTrigger testID="choose" />
        </View>
        <Text>{held()}</Text>
        <Text>{refused()}</Text>
        <FileInputDropzone testID="dropzone" />
        <FileInputList />
      </FileInput>
      <FileInput
        accept=".pdf"
        onValueChange={(files, details) =>
          single.set(`${details.reason}:${details.source ?? "none"}=${names(files)}`)
        }
        onReject={(entries) => refused.set(why(entries))}
      >
        <FileInputTrigger testID="choose-one" />
        <FileInputDropzone testID="dropzone-one" />
        <FileInputList />
        <Text>{single()}</Text>
      </FileInput>
    </View>
  );
}

mount(App);
