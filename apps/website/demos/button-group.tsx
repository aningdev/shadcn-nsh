// shadcn's button-group scenes with this library's parts: a row of outline buttons joined into
// one control, a column of them, a row of filled buttons divided by separators, a text addon,
// and a split button (a main action, a hairline, and the menu or icon button).
import { colors, iconSize } from "@shadcn-nsh/theme";
import { ArrowLeft, ArrowRight, ChevronDown, Plus } from "lucide";
import { mount, Text } from "nsh";

import { Icon } from "@/packages/ui";
import { Button } from "@/packages/ui/button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/packages/ui/button-group";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { groupJoin } from "./look";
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
            <Button variant="outline" icon={ArrowLeft} style={groupJoin("first")}>
              Back
            </Button>
            <Button variant="outline" style={groupJoin("middle")}>
              Archive
            </Button>
            <Button variant="outline" style={groupJoin("last")}>
              Next
              <Icon icon={ArrowRight} size={iconSize.md} tint={colors.foreground} />
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="A column">
          <ButtonGroup orientation="vertical">
            <Button variant="outline" style={groupJoin("first")}>
              Copy the path
            </Button>
            <Button variant="outline" style={groupJoin("middle")}>
              Open in a new window
            </Button>
            <Button variant="outline" style={groupJoin("last")}>
              Reveal in the file manager
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="With a separator">
          <ButtonGroup>
            <Button variant="secondary" style={groupJoin("first")}>
              Cut
            </Button>
            <ButtonGroupSeparator />
            <Button variant="secondary" style={groupJoin("middle")}>
              Copy
            </Button>
            <ButtonGroupSeparator />
            <Button variant="secondary" style={groupJoin("last")}>
              Paste
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="With a text addon">
          <ButtonGroup>
            <ButtonGroupText style={groupJoin("first")}>Path</ButtonGroupText>
            <Button variant="outline" style={groupJoin("last")}>
              Copy
            </Button>
          </ButtonGroup>
        </DemoSection>

        <DemoSection title="Split button">
          <ButtonGroup>
            <Button variant="default" style={groupJoin("first")}>
              Save
            </Button>
            <ButtonGroupSeparator />
            <Button
              variant="default"
              accessibilityLabel="More save options"
              style={groupJoin("last")}
              icon={ChevronDown}
            />
          </ButtonGroup>
          <ButtonGroup>
            <Button variant="secondary" style={groupJoin("first")}>
              Export
            </Button>
            <ButtonGroupSeparator />
            <Button
              variant="secondary"
              accessibilityLabel="More export options"
              style={groupJoin("last")}
              icon={Plus}
            />
          </ButtonGroup>
          <ButtonGroup>
            <Button variant="outline" style={groupJoin("first")}>
              Follow
            </Button>
            <Button
              variant="outline"
              accessibilityLabel="More follow options"
              style={groupJoin("last")}
              icon={ChevronDown}
            />
          </ButtonGroup>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
