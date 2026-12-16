import { mount, Text, View } from "nsh";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Tabs,
  TabsList,
  TabsTrigger,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 16, gap: 12, width: 360 }}>
      <View testID="button-box">
        <Button testID="button">Save changes</Button>
      </View>

      <Field testID="field">
        <FieldLabel testID="field-label">Email address</FieldLabel>
        <FieldDescription testID="field-description">We send the receipt here.</FieldDescription>
        <Input testID="field-input" placeholder="you@example.com" />
      </Field>

      <Select placeholder="Team">
        <SelectTrigger testID="select-trigger" style={{ width: 240 }} />
        <SelectContent>
          <SelectItem value="team">Team</SelectItem>
        </SelectContent>
      </Select>

      <Tabs value="overview">
        <TabsList testID="tabs-list">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
      </Tabs>

      <Alert testID="alert">
        <AlertTitle testID="alert-title">Heads up</AlertTitle>
        <AlertDescription testID="alert-description">
          Your session ends in five minutes.
        </AlertDescription>
      </Alert>

      <Card testID="card">
        <CardHeader>
          <CardTitle>Team plan</CardTitle>
          <CardDescription>Manage your team and billing.</CardDescription>
        </CardHeader>
        <CardContent>
          <Text>Everything in Starter, plus unlimited projects.</Text>
        </CardContent>
      </Card>

      <View testID="badge-box">
        <Badge testID="badge">New</Badge>
      </View>
    </View>
  );
}

mount(App);
