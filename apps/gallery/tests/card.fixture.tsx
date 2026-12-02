import { mount, Text, View } from "nsh";

import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12 }}>
      <Card testID="card">
        <CardHeader>
          <CardTitle>Team plan</CardTitle>
          <CardDescription>Everything in Pro, for the whole team.</CardDescription>
          <CardAction>
            <Button size="sm" variant="outline">
              Change
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Text>12 seats, unlimited projects.</Text>
        </CardContent>
        <CardFooter>
          <Text>Renews May 12.</Text>
        </CardFooter>
      </Card>
    </View>
  );
}

mount(App);
