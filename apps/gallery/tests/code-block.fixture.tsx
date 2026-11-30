import { mount, signal, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "../../../packages/ui/code-block";

const highlighted = `// a comment
const answer: number = 42;
console.log("ready", answer);
`;
const oneLine = "const answer = 42;\n";

function App() {
  // The short block's code, which a press replaces: the highlighted block follows its child.
  const short = signal(oneLine);
  return (
    <View>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle>route.ts</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={"const a = 1;\nconst b = 2;"} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers startLine={8}>
          {"const a = 1;\nconst b = 2;\n"}
        </CodeBlockContent>
      </CodeBlock>
      <CodeBlock variant="destructive" size="sm">
        <CodeBlockContent lineNumbers>
          <CodeBlockLine>first</CodeBlockLine>
          <CodeBlockLine variant="added">second</CodeBlockLine>
        </CodeBlockContent>
      </CodeBlock>
      <View testID="highlighted-tall">
        <CodeBlock>
          <CodeBlockContent language="tsx" lineNumbers>
            {highlighted}
          </CodeBlockContent>
        </CodeBlock>
      </View>
      <View testID="highlighted-short">
        <CodeBlock>
          <CodeBlockContent language="tsx">{short()}</CodeBlockContent>
        </CodeBlock>
      </View>
      <Button testID="grow" onPress={() => short.set(highlighted)}>
        Grow
      </Button>
    </View>
  );
}

mount(App);
