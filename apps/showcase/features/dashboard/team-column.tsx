import { signal, Text, View } from "nsh";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { colors } from "@/lib/ui/theme";

import { DELIVERY_METHODS, FAQ, TEAM } from "./data";
import { Face } from "./face";

const ROLES = ["Support lead", "Fulfilment", "Merchandising", "Finance"];

export function TeamCard() {
  const roles = signal<Record<string, string>>(
    Object.fromEntries(TEAM.map((member) => [member.name, member.role])),
  );
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team</CardTitle>
        <CardDescription>Who is on shift today.</CardDescription>
        <CardAction>
          <Button
            variant="secondary"
            size="sm"
            onPress={() =>
              toast("Invite sent", { description: "A teammate will receive a join link." })
            }
          >
            Invite
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ItemGroup>
          <Each of={TEAM} key={(member) => member.name}>
            {(member) => (
              <Item variant="outline" size="sm">
                <ItemMedia>
                  <Face name={member().name} />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{member().name}</ItemTitle>
                  <ItemDescription>{member().email}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Select
                    value={roles()[member().name] ?? member().role}
                    onValueChange={(value) => {
                      if (value) roles.set({ ...roles(), [member().name]: value });
                    }}
                  >
                    <SelectTrigger
                      size="sm"
                      accessibilityLabel={`Role for ${member().name}`}
                      style={{ width: 124 }}
                    />
                    <SelectContent>
                      <Each of={ROLES} key={(role) => role}>
                        {(role) => <SelectItem value={role()}>{role()}</SelectItem>}
                      </Each>
                    </SelectContent>
                  </Select>
                </ItemActions>
              </Item>
            )}
          </Each>
        </ItemGroup>
      </CardContent>
    </Card>
  );
}

export function DeliveryCard() {
  const method = signal(
    DELIVERY_METHODS.find((item) => item.defaultOn)?.id ?? DELIVERY_METHODS[0].id,
  );
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery method</CardTitle>
        <CardDescription>How this order reaches the customer.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          accessibilityLabel="Delivery methods"
          value={method()}
          onValueChange={(value) => method.set(value)}
          style={{ gap: 8 }}
        >
          <Each of={DELIVERY_METHODS} key={(item) => item.id}>
            {(item) => (
              <RadioGroupItem value={item().id}>
                <View style={{ flexGrow: 1, flexBasis: 0, minWidth: 0, gap: 2 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <Text style={{ color: colors.foreground }}>{item().label}</Text>
                    <Text style={{ color: colors.foreground }}>{item().price}</Text>
                  </View>
                  <Text style={{ color: colors.mutedForeground }}>{item().detail}</Text>
                </View>
              </RadioGroupItem>
            )}
          </Each>
        </RadioGroup>
      </CardContent>
    </Card>
  );
}

export function FaqCard() {
  const open = signal<string[]>([FAQ[0].value]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Frequently asked questions</CardTitle>
        <CardDescription>Answers the support team shares most often.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion value={open()} onValueChange={(value) => open.set(value)}>
          <Each of={FAQ} key={(item) => item.value}>
            {(item) => (
              <AccordionItem value={item().value}>
                <AccordionHeader>
                  <AccordionTrigger>{item().question}</AccordionTrigger>
                </AccordionHeader>
                <AccordionPanel reveal accessibilityLabel={item().question}>
                  <Text style={{ color: colors.mutedForeground }}>{item().answer}</Text>
                </AccordionPanel>
              </AccordionItem>
            )}
          </Each>
        </Accordion>
      </CardContent>
    </Card>
  );
}
