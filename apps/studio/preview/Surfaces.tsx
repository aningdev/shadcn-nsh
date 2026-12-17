import { colors } from "@shadcn-nsh/theme";
import { Text, View, signal } from "nsh";

// Surfaces: cards, tabs, and a static menu-style panel built from Card and ghost Buttons.
import { Button } from "@/packages/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/packages/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { boardStyle, itemStyle } from "./layout";

export function SurfacesBoard() {
  const section = signal("account");
  return (
    <View style={boardStyle()}>
      <Card style={itemStyle()}>
        <CardHeader>
          <CardTitle>Project settings</CardTitle>
          <CardDescription>A card header, content, footer and action.</CardDescription>
          <CardAction>
            <Button variant="outline" size="sm">
              Edit
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Text style={{ fontSize: 13, color: colors.foreground }}>
            Card content uses the theme's card surface, ink and border.
          </Text>
        </CardContent>
        <CardFooter>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <Button size="sm">Save</Button>
            <Button size="sm" variant="ghost">
              Cancel
            </Button>
          </View>
        </CardFooter>
      </Card>

      <Card style={itemStyle()}>
        <CardHeader>
          <CardTitle>Tabs</CardTitle>
          <CardDescription>Three sections, one chosen.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={section()} onValueChange={(value) => section.set(value)}>
            <TabsList variant="line" fill>
              <TabsTrigger value="account">Account</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
            </TabsList>
            <TabsContent value="account">
              <Text style={{ fontSize: 13, color: colors.foreground }}>
                Account details live here.
              </Text>
            </TabsContent>
            <TabsContent value="billing">
              <Text style={{ fontSize: 13, color: colors.foreground }}>
                Billing details live here.
              </Text>
            </TabsContent>
            <TabsContent value="team">
              <Text style={{ fontSize: 13, color: colors.foreground }}>
                Team details live here.
              </Text>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card style={itemStyle()}>
        <CardHeader>
          <CardTitle>Menu panel</CardTitle>
          <CardDescription>A static open panel on the card surface.</CardDescription>
        </CardHeader>
        <CardContent>
          <View style={{ gap: 4 }}>
            <Button variant="ghost" size="sm">
              New file
            </Button>
            <Button variant="ghost" size="sm">
              Rename
            </Button>
            <Button variant="ghost" size="sm">
              Duplicate
            </Button>
            <Button variant="ghost" size="sm">
              Delete
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}
