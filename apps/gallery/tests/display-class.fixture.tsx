// The display family's look is classes: an app's `class` after it restyles the ground, the edge,
// the corners and the ink where it is used.
import { colors } from "@shadcn-nsh/theme";
import { Check, Info, Plus } from "lucide";
import { createAnimatedValue, mount, View } from "nsh";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarBadge,
  Badge,
  Card,
  CardContent,
  CardTitle,
  Empty,
  EmptyMedia,
  EmptyTitle,
  Icon,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Progress,
  ProgressStep,
  ProgressSteps,
  RefreshIndicator,
  Skeleton,
  Spinner,
  Stat,
  StatGroup,
  Status,
} from "../../../packages/ui";

function App() {
  const pull = createAnimatedValue(72);
  return (
    <View style={{ padding: 12, gap: 8, width: 700 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
        <Card testID="card" style={{ width: 200 }}>
          <CardTitle>Card</CardTitle>
          <CardContent>
            <Skeleton testID="skeleton" style={{ width: 40, height: 8 }} />
          </CardContent>
        </Card>
        <Card testID="card-over" class="bg-destructive" style={{ width: 200 }}>
          <CardTitle>Card over</CardTitle>
          <CardContent>
            <Skeleton
              testID="skeleton-over"
              class="bg-destructive"
              style={{ width: 40, height: 8 }}
            />
          </CardContent>
        </Card>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
        <Card
          testID="card-styled"
          class="bg-destructive"
          style={{ width: 200, backgroundColor: colors.accent }}
        >
          <CardTitle>Card styled</CardTitle>
        </Card>
        <Card testID="card-accent" style={{ width: 200, backgroundColor: colors.accent }}>
          <CardTitle>Card accent</CardTitle>
        </Card>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Progress
          testID="progress"
          value={40}
          height={8}
          style={{ width: 150 }}
          class="bg-destructive"
          indicatorClass="bg-destructive"
        />
        <Progress
          testID="progress-plain"
          value={40}
          height={8}
          style={{ width: 150 }}
          trackClass="bg-destructive"
        />
        <Progress testID="progress-over" value={40} height={8} style={{ width: 150 }}>
          <ProgressSteps>
            <ProgressStep testID="step" state="current" class="text-destructive">
              One
            </ProgressStep>
            <ProgressStep state="upcoming">Two</ProgressStep>
          </ProgressSteps>
        </Progress>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Item testID="item" variant="outline" style={{ width: 200 }}>
          <ItemContent>
            <ItemTitle>Item</ItemTitle>
            <ItemDescription>Quiet</ItemDescription>
          </ItemContent>
        </Item>
        <Item testID="item-over" variant="outline" class="bg-destructive" style={{ width: 200 }}>
          <ItemContent>
            <ItemTitle>Item over</ItemTitle>
            <ItemDescription>Quiet over</ItemDescription>
          </ItemContent>
        </Item>
        <ItemMedia testID="media" variant="icon">
          <Icon icon={Check} size={16} tint="#000000" />
        </ItemMedia>
        <ItemMedia testID="media-over" variant="icon" class="bg-destructive">
          <Icon icon={Check} size={16} tint="#000000" />
        </ItemMedia>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
        <Alert testID="alert" style={{ width: 210 }}>
          <Icon icon={Info} size={16} tint="#000000" />
          <AlertTitle>Alert</AlertTitle>
          <AlertDescription>Note</AlertDescription>
        </Alert>
        <Alert testID="alert-over" class="bg-destructive" style={{ width: 210 }}>
          <Icon icon={Info} size={16} tint="#000000" />
          <AlertTitle>Alert over</AlertTitle>
          <AlertDescription class="text-destructive">Note over</AlertDescription>
        </Alert>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Status testID="status-ink" label="Ink" labelClass="text-destructive" />
        <Item
          testID="item-state-on"
          class="selected:bg-destructive"
          accessibilityState={{ selected: true }}
          style={{ width: 200 }}
        >
          <ItemContent>
            <ItemTitle>On</ItemTitle>
          </ItemContent>
        </Item>
        <Item
          testID="item-state-off"
          class="selected:bg-destructive"
          accessibilityState={{ selected: false }}
          style={{ width: 200 }}
        >
          <ItemContent>
            <ItemTitle>Off</ItemTitle>
          </ItemContent>
        </Item>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Empty testID="empty">
          <EmptyMedia variant="icon" testID="empty-media">
            <Icon icon={Plus} size={20} tint="#000000" />
          </EmptyMedia>
          <EmptyMedia variant="icon" testID="empty-media-over" class="bg-destructive">
            <Icon icon={Plus} size={20} tint="#000000" />
          </EmptyMedia>
          <EmptyTitle testID="empty-title" class="text-destructive">
            Empty
          </EmptyTitle>
        </Empty>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Badge testID="badge">Badge</Badge>
        <Badge testID="badge-over" class="bg-destructive text-foreground">
          Badge over
        </Badge>
        <Status testID="status" label="Status" />
        <Status testID="status-dot" label="Status dot" dotClass="bg-destructive" />
        <Status testID="status-label" label="Status label" labelClass="text-destructive" />
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Spinner testID="spinner" tint="#000000" class="border-t-destructive" />
        <Avatar testID="avatar" fallback="NS" fallbackClass="bg-destructive" />
        <Avatar testID="avatar-badge" fallback="NS">
          <AvatarBadge testID="avatar-dot" class="bg-destructive" />
        </Avatar>
        <View style={{ width: 80, height: 72, overflow: "hidden" }}>
          <RefreshIndicator
            testID="refresh-chip"
            pull={pull}
            refreshing={false}
            chipClass="bg-destructive"
          />
        </View>
      </View>

      <StatGroup>
        <Stat
          testID="stat"
          label="Stat"
          value="42"
          valueClass="text-destructive"
          style={{ width: 120 }}
        />
      </StatGroup>
    </View>
  );
}

mount(App);
