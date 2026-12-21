// shadcn's button-group scenes with this library's parts: a row of outline buttons joined into
// one control, a column of them, a row of filled buttons divided by separators, a text addon,
// and a split button (a main action, a hairline, and the menu or icon button).
import { colors, iconSize } from "@shadcn-nsh/theme";
import { ArrowLeft, ArrowRight, ChevronDown, Plus } from "lucide";
import { Text } from "nsh";

import { Icon } from "@/packages/ui";
import { Button } from "@/packages/ui/button";
import {
  ButtonGroup,
  buttonGroupItem,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/packages/ui/button-group";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { ui } from "./stage";

function App() {
  return (
    <DemoPage title="Button group">
      <Text style={{ color: ui().muted }}>
        {"Buttons joined into one control, in a row or a column."}
      </Text>

      <DemoCard>
        <DemoSection title="A row">
          <ButtonGroup>
            <Button variant="outline" icon={ArrowLeft} {...buttonGroupItem("first")}>
              Back
            </Button>
            <Button variant="outline" {...buttonGroupItem("middle")}>
              Archive
            </Button>
            <Button variant="outline" {...buttonGroupItem("last")}>
              Next
              <Icon icon={ArrowRight} size={iconSize.md} tint={colors.foreground} />
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="A column">
          <ButtonGroup orientation="vertical">
            <Button variant="outline" {...buttonGroupItem("first")}>
              Copy the path
            </Button>
            <Button variant="outline" {...buttonGroupItem("middle")}>
              Open in a new window
            </Button>
            <Button variant="outline" {...buttonGroupItem("last")}>
              Reveal in the file manager
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="With a separator">
          <ButtonGroup>
            <Button variant="secondary" {...buttonGroupItem("first")}>
              Cut
            </Button>
            <ButtonGroupSeparator />
            <Button variant="secondary" {...buttonGroupItem("middle")}>
              Copy
            </Button>
            <ButtonGroupSeparator />
            <Button variant="secondary" {...buttonGroupItem("last")}>
              Paste
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="With a text addon">
          <ButtonGroup>
            <ButtonGroupText {...buttonGroupItem("first")}>Path</ButtonGroupText>
            <Button variant="outline" {...buttonGroupItem("last")}>
              Copy
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="Split button">
          <ButtonGroup>
            <Button variant="default" {...buttonGroupItem("first")}>
              Save
            </Button>
            <ButtonGroupSeparator />
            <Button
              variant="default"
              accessibilityLabel="More save options"
              {...buttonGroupItem("last")}
              icon={ChevronDown}
            />
          </ButtonGroup>
          <ButtonGroup>
            <Button variant="secondary" {...buttonGroupItem("first")}>
              Export
            </Button>
            <ButtonGroupSeparator />
            <Button
              variant="secondary"
              accessibilityLabel="More export options"
              {...buttonGroupItem("last")}
              icon={Plus}
            />
          </ButtonGroup>
          <ButtonGroup>
            <Button variant="outline" {...buttonGroupItem("first")}>
              Follow
            </Button>
            <Button
              variant="outline"
              accessibilityLabel="More follow options"
              {...buttonGroupItem("last")}
              icon={ChevronDown}
            />
          </ButtonGroup>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
