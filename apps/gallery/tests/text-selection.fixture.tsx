import { mount, signal, Text, View, type ViewRef } from "nsh";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Bubble,
  BubbleContent,
  BubbleReactions,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CodeBlock,
  CodeBlockContent,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../packages/ui";

/**
 * A selectable block per family, plus the chrome inside it. Each block reports what its selection
 * says, and a button selects the whole block through its ref, so the test asks the same question of
 * every family: what one drag over it would take.
 */
function App() {
  const notice = signal("none");
  const turn = signal("none");
  const block = signal("none");
  const empty = signal("none");
  const picked = signal(false);
  const plan = signal("none");
  const alert = signal<ViewRef | undefined>(undefined);
  const bubble = signal<ViewRef | undefined>(undefined);
  const blank = signal<ViewRef | undefined>(undefined);
  const code = signal<ViewRef | undefined>(undefined);
  const card = signal<ViewRef | undefined>(undefined);
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Alert
        ref={(view) => alert.set(view)}
        testID="notice"
        accessibilityLabel="Heads up"
        onSelectionChange={({ text }) => notice.set(text)}
      >
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Your session ends in five minutes.</AlertDescription>
      </Alert>
      <Button testID="select-notice" onPress={() => alert()?.selectAll()}>
        Select the notice
      </Button>

      <Bubble testID="bubble">
        <BubbleContent
          ref={(view) => bubble.set(view)}
          onSelectionChange={({ text }) => turn.set(text)}
        >
          A turn that came in.
        </BubbleContent>
        <BubbleReactions accessibilityLabel="Two reactions">👍 2</BubbleReactions>
      </Bubble>
      <Button testID="select-turn" onPress={() => bubble()?.selectAll()}>
        Select the turn
      </Button>

      <Empty
        ref={(view) => blank.set(view)}
        testID="empty"
        onSelectionChange={({ text }) => empty.set(text)}
      >
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Text>+</Text>
          </EmptyMedia>
          <EmptyTitle>No projects yet</EmptyTitle>
          <EmptyDescription>Create one to get started.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button testID="new" onPress={() => picked.set(true)}>
            New project
          </Button>
        </EmptyContent>
      </Empty>
      <Button testID="select-empty" onPress={() => blank()?.selectAll()}>
        Select the empty state
      </Button>

      <Card>
        <CardHeader
          ref={(view) => card.set(view)}
          testID="plan"
          onSelectionChange={({ text }) => plan.set(text)}
        >
          <CardTitle>Team plan</CardTitle>
          <CardDescription>Everything in Pro, for the whole team.</CardDescription>
          <CardAction>
            <Button testID="change" onPress={() => picked.set(true)}>
              Change
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Text>12 seats, unlimited projects.</Text>
        </CardContent>
        <CardFooter>
          <Button testID="renew" onPress={() => picked.set(true)}>
            Renews May 12.
          </Button>
        </CardFooter>
      </Card>
      <Button testID="select-card" onPress={() => card()?.selectAll()}>
        Select the card
      </Button>

      <CodeBlock>
        <CodeBlockContent
          ref={(view) => code.set(view)}
          onSelectionChange={({ text }) => block.set(text)}
        >
          {"const a = 1;\nconst b = 2;\n"}
        </CodeBlockContent>
      </CodeBlock>
      <Button testID="select-code" onPress={() => code()?.selectAll()}>
        Select the code
      </Button>

      <Text>{`notice=${notice()}`}</Text>
      <Text>{`turn=${turn()}`}</Text>
      <Text>{`block=${block()}`}</Text>
      <Text>{`empty=${empty()}`}</Text>
      <Text>{`plan=${plan()}`}</Text>
      <Text>{`picked=${picked()}`}</Text>
    </View>
  );
}

mount(App);
