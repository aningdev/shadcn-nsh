import { colors } from "@shadcn-nsh/theme";
import { Text, View } from "nsh";

// Overview: buttons at every variant and size (and disabled), badges, an avatar and a table.
import { Avatar } from "@/packages/ui/avatar";
import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/packages/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/packages/ui/table";

import { boardStyle, itemStyle } from "./layout";

const VARIANTS = ["default", "secondary", "outline", "ghost", "destructive"] as const;

function labelOf(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function OverviewBoard() {
  return (
    <View style={boardStyle()}>
      <Card style={itemStyle()}>
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
          <CardDescription>Every variant, every size, and the disabled state.</CardDescription>
        </CardHeader>
        <CardContent>
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              <Each of={VARIANTS}>
                {(variant) => <Button variant={variant()}>{labelOf(variant())}</Button>}
              </Each>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="lg">Large</Button>
              <Button disabled>Disabled</Button>
            </View>
          </View>
        </CardContent>
      </Card>

      <Card style={itemStyle()}>
        <CardHeader>
          <CardTitle>Badges and identity</CardTitle>
          <CardDescription>Tones, outline, sizes, and an avatar.</CardDescription>
        </CardHeader>
        <CardContent>
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="primary">Primary</Badge>
              <Badge tone="info">Info</Badge>
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Badge tone="destructive">Destructive</Badge>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <Badge variant="outline" tone="neutral">
                Outline
              </Badge>
              <Badge size="sm" tone="info">
                Small
              </Badge>
              <Badge size="lg" tone="success">
                Large
              </Badge>
              <Avatar name="Ada Lovelace" style={{ width: 36, height: 36, flexShrink: 0 }} />
            </View>
          </View>
        </CardContent>
      </Card>

      <Card style={itemStyle()}>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>A table of a few rows.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>Orders this week</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Alex Chen</TableCell>
                <TableCell>#1042</TableCell>
                <TableCell>$128.00</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Maya Patel</TableCell>
                <TableCell>#1043</TableCell>
                <TableCell>$64.50</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Sam Rivera</TableCell>
                <TableCell>#1044</TableCell>
                <TableCell>$212.00</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <View style={{ ...itemStyle(), gap: 4 }}>
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
          The preview follows the live theme as the panel changes.
        </Text>
      </View>
    </View>
  );
}
