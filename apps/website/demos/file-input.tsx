// The library's own page: a file input in a composer, taking PDFs and pictures from the system's
// picker or dropped on its frame, listing what it holds and saying what it refused; and one that
// holds a single file. Every change and every refusal writes to the log beside them.
import { FileImage, FileText } from "lucide";
import { signal, Text, View } from "nsh";

import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputList,
  FileInputTrigger,
} from "@/packages/ui/file-input";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { Log, Split, ui } from "./stage";

function App() {
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 5));
  const count = (files: unknown[]) => (files.length === 1 ? "1 file" : `${files.length} files`);

  return (
    <DemoPage title="FileInput">
      <Text style={{ color: ui().muted }}>
        {
          "The files an app takes and the ones it holds: chosen from the system's picker or dropped on the frame, each listed in an attachment's frame, and taken away from its row."
        }
      </Text>

      <Split gap={14} inspector={<Log title="Files" lines={events()} minHeight={92} />}>
        <DemoCard>
          <DemoSection title="Files for a message" axis="block">
            <FileInput
              accept=".pdf,image/*"
              maxSize={8 * 1024 * 1024}
              multiple
              onReject={(rejected) => {
                for (const entry of rejected)
                  log(`${entry.file.name} refused: ${entry.reasons.join(", ")}`);
              }}
              onValueChange={(files, details) => log(`${details.reason}: ${count(files)}`)}
            >
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                <FileInputTrigger />
                <Text style={{ color: ui().muted, fontSize: 12 }}>
                  {"PDF or picture, up to 8 MB"}
                </Text>
              </View>
              <FileInputDropzone />
              <FileInputList>
                {(file) => (
                  <FileInputItem
                    icon={file.type.startsWith("image/") ? FileImage : FileText}
                    file={file}
                  />
                )}
              </FileInputList>
            </FileInput>
          </DemoSection>

          {/* Without `multiple` the file it holds is the one it holds: a new pick replaces it. */}
          <DemoSection title="A single file" axis="block">
            <FileInput accept="image/*" onValueChange={(files) => log(`cover: ${count(files)}`)}>
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                <FileInputTrigger />
                <Text style={{ color: ui().muted, fontSize: 12 }}>A cover picture</Text>
              </View>
              <FileInputDropzone />
              <FileInputList />
            </FileInput>
          </DemoSection>

          <DemoSection title="Sizes" axis="block">
            <FileInput size="sm" accept="image/*">
              <FileInputTrigger />
              <FileInputDropzone />
            </FileInput>
            <FileInput size="md" accept="image/*">
              <FileInputTrigger />
              <FileInputDropzone />
            </FileInput>
            <FileInput size="lg" accept="image/*">
              <FileInputTrigger />
              <FileInputDropzone />
            </FileInput>
          </DemoSection>
        </DemoCard>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
