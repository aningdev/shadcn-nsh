import {
  Archive,
  Bold,
  Copy,
  Italic,
  PackageX,
  Printer,
  Send,
  Star,
  Trash2,
  Truck,
  Underline,
} from "lucide";
import { signal, Text, View } from "nsh";

import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button, IconButton } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Message, MessageAvatar, MessageContent, MessageGroup } from "@/components/ui/message";
import { Rating } from "@/components/ui/rating";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import { colors } from "@/lib/ui/theme";

import { CHAT, NOTIFICATIONS } from "./data";

interface ChatLine {
  id: string;
  from: string;
  mine: boolean;
  text: string;
}
const REVIEW_BADGES = [
  ["Verified purchase", "success"],
  ["Fast shipping", "info"],
  ["Bestseller", "primary"],
  ["Limited stock", "warning"],
  ["Gift idea", "neutral"],
  ["Final sale", "destructive"],
] as const;

export function ChatCard() {
  const messages = signal<ChatLine[]>(
    CHAT.slice(0, 2).map(({ id, from, mine, text }) => ({ id, from, mine, text })),
  );
  const draft = signal("");
  const send = () => {
    const text = draft().trim();
    if (!text) return;
    messages.update((list) => [
      ...list,
      { id: `reply-${list.length}`, from: "You", mine: true, text },
    ]);
    draft.set("");
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer conversation</CardTitle>
        <CardDescription>{CHAT[0].from}</CardDescription>
        <CardAction>
          <Badge tone="success" size="sm">
            Online
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent style={{ gap: 8 }}>
        <MessageGroup>
          <Each of={messages()} key={(line) => line.id}>
            {(line) => (
              <Message align={line().mine ? "end" : "start"}>
                <MessageAvatar name={line().from} />
                <MessageContent>
                  <Bubble variant={line().mine ? "default" : "muted"}>
                    <BubbleContent>{line().text}</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>
            )}
          </Each>
          <Message align="start">
            <MessageAvatar name={CHAT[2].from} />
            <MessageContent>
              <Bubble variant="muted">
                <BubbleContent>
                  <View class="flex-row items-center gap-1.5">
                    <Spinner
                      size="sm"
                      tint={colors.mutedForeground}
                      accessibilityLabel="Customer is typing"
                    />
                    <Text class="text-muted-foreground">Typing…</Text>
                  </View>
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        </MessageGroup>
        <InputGroup>
          <InputGroupInput
            value={draft()}
            onValueChange={(value) => draft.set(value)}
            placeholder="Write a reply…"
            accessibilityLabel="Message to customer"
            returnKeyType="send"
          />
          <InputGroupAddon align="inline-end">
            <IconButton
              variant="secondary"
              size="sm"
              icon={Send}
              accessibilityLabel="Send message"
              disabled={draft().trim().length === 0}
              onPress={send}
            />
          </InputGroupAddon>
        </InputGroup>
      </CardContent>
    </Card>
  );
}

/** What is done to the order on the desk: every kind of button in one place. */
export function OrderActionsCard() {
  const starred = signal(true);
  const note = signal<string[]>(["bold"]);
  const done = (title: string) => toast(title, { description: "Order NW-2045" });
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order NW-2045</CardTitle>
        <CardAction>
          <Badge tone="warning" size="sm">
            Packing
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent style={{ gap: 10 }}>
        <View class="flex-row flex-wrap gap-2">
          <Button icon={Truck} onPress={() => done("Order fulfilled")}>
            Fulfil
          </Button>
          <Button variant="secondary" icon={Printer} onPress={() => done("Label printed")}>
            Print label
          </Button>
          <Button variant="outline" onPress={() => done("Invoice sent")}>
            Invoice
          </Button>
          <Button variant="destructive" onPress={() => done("Refund started")}>
            Refund
          </Button>
          <Button variant="ghost" onPress={() => done("Order on hold")}>
            Hold
          </Button>
          <Button variant="outline" disabled>
            Return
          </Button>
        </View>
        <View class="flex-row flex-wrap items-center gap-2">
          <ToggleGroup
            multiple
            value={note()}
            onValueChange={(value) => note.set(value)}
            accessibilityLabel="Note style"
          >
            <Toggle value="bold" size="sm" icon={Bold} accessibilityLabel="Bold" />
            <Toggle value="italic" size="sm" icon={Italic} accessibilityLabel="Italic" />
            <Toggle value="underline" size="sm" icon={Underline} accessibilityLabel="Underline" />
          </ToggleGroup>
          <Toggle
            variant="outline"
            size="sm"
            icon={Star}
            pressed={starred()}
            onPressedChange={(pressed) => starred.set(pressed)}
            accessibilityLabel="Star order"
          />
          <IconButton
            variant="outline"
            size="sm"
            icon={Copy}
            accessibilityLabel="Copy order link"
            onPress={() => done("Link copied")}
          />
          <IconButton
            variant="secondary"
            size="sm"
            icon={Archive}
            accessibilityLabel="Archive order"
            onPress={() => done("Order archived")}
          />
          <IconButton
            variant="destructive"
            size="sm"
            icon={Trash2}
            accessibilityLabel="Delete order"
            onPress={() => done("Order deleted")}
          />
        </View>
      </CardContent>
    </Card>
  );
}

export function NotificationPrefsCard() {
  const enabled = signal<Record<string, boolean>>({
    [NOTIFICATIONS[0].id]: true,
    [NOTIFICATIONS[1].id]: false,
    [NOTIFICATIONS[2].id]: false,
  });
  const frequency = signal<string[]>(["daily"]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification preferences</CardTitle>
      </CardHeader>
      <CardContent style={{ gap: 10 }}>
        <ItemGroup style={{ gap: 0 }}>
          <Each of={NOTIFICATIONS.slice(0, 3)} key={(item) => item.id}>
            {(item, index) => (
              <Item size="sm" style={{ paddingHorizontal: 0 }}>
                <ItemContent>
                  <ItemTitle>{item().title}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <Switch
                    checked={enabled()[item().id] ?? false}
                    disabled={index() === 2}
                    accessibilityLabel={item().title}
                    onCheckedChange={(checked) =>
                      enabled.set({ ...enabled(), [item().id]: checked })
                    }
                  />
                </ItemActions>
              </Item>
            )}
          </Each>
        </ItemGroup>
        <View class="flex-row items-center justify-between gap-2">
          <Text class="text-muted-foreground">Summary</Text>
          <ToggleGroup
            value={frequency()}
            onValueChange={(value) => frequency.set(value)}
            deselectable={false}
            accessibilityLabel="Summary frequency"
          >
            <Toggle value="daily" size="sm" text>
              Daily
            </Toggle>
            <Toggle value="weekly" size="sm" text>
              Weekly
            </Toggle>
            <Toggle value="monthly" size="sm" text>
              Monthly
            </Toggle>
          </ToggleGroup>
        </View>
      </CardContent>
    </Card>
  );
}

export function ReviewCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Latest review</CardTitle>
      </CardHeader>
      <CardContent style={{ gap: 10 }}>
        <View class="flex-row flex-wrap items-center gap-2.5">
          <Rating value={4} readOnly accessibilityLabel="Rated 4 out of 5" />
          <Text class="text-muted-foreground">4.0 out of 5 · 128 reviews</Text>
        </View>
        <Text style={{ color: colors.foreground }}>
          “The grain is beautiful and it has held up through a month of daily use.”
        </Text>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={REVIEW_BADGES} key={(badge) => badge[0]}>
            {(badge) => (
              <Badge tone={badge()[1]} size="sm">
                {badge()[0]}
              </Badge>
            )}
          </Each>
        </View>
      </CardContent>
    </Card>
  );
}

export function SyncCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Syncing catalog</CardTitle>
      </CardHeader>
      <CardContent style={{ gap: 8 }}>
        <View class="flex-row items-center gap-2">
          <Spinner size="sm" tint={colors.primary} accessibilityLabel="Syncing catalog" />
          <Text class="text-muted-foreground">Inventory…</Text>
        </View>
        <View style={{ gap: 8 }}>
          <Skeleton style={{ width: "82%", height: 14 }} />
          <Skeleton style={{ width: "56%", height: 14 }} />
        </View>
      </CardContent>
    </Card>
  );
}

export function ReturnsEmptyCard() {
  return (
    <Card>
      <CardContent>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon" icon={PackageX} />
            <EmptyTitle>No returns</EmptyTitle>
          </EmptyHeader>
        </Empty>
      </CardContent>
    </Card>
  );
}
