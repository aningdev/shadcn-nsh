import { RotateCcw, Trash2 } from "lucide";
import { signal, View } from "nsh";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  FileInput,
  FileInputDropzone,
  FileInputList,
  FileInputTrigger,
} from "@/components/ui/file-input";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Slider, SliderValue } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

import { CATEGORY_OPTIONS, TAG_OPTIONS } from "./data";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const row = { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: 12 };

export function ProductFormCard() {
  const name = signal("Ceramic pour-over kettle");
  const sku = signal("NW-KET-01");
  const description = signal(
    "Hand-glazed stoneware kettle with a brass handle. Fits a 500 ml carafe.",
  );
  const category = signal("Kitchen");
  const stock = signal<number | null>(18);
  const discount = signal(15);
  const tags = signal<string[]>(["Featured", "Handmade"]);
  const published = signal(true);
  const emailAlerts = signal(true);
  const smsAlerts = signal(false);
  const deleteOpen = signal(false);

  // The listing keeps this SKU until another one is typed.
  const skuTaken = () => sku().trim() === "NW-KET-01";

  const discard = () => {
    name.set("Ceramic pour-over kettle");
    sku.set("NW-KET-01");
    description.set("Hand-glazed stoneware kettle with a brass handle. Fits a 500 ml carafe.");
    category.set("Kitchen");
    stock.set(18);
    discount.set(15);
    tags.set(["Featured", "Handmade"]);
    published.set(true);
    emailAlerts.set(true);
    smsAlerts.set(false);
  };
  const save = async () => {
    await wait(700);
    toast("Product saved", { description: `${name() || "Untitled product"} was updated.` });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit product</CardTitle>
        <CardDescription>Update the listing, stock and merchandising details.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="product-name">Name</FieldLabel>
            <Input
              id="product-name"
              value={name()}
              onValueChange={(value) => name.set(value)}
              placeholder="Product name"
            />
          </Field>
          <Field invalid={skuTaken()}>
            <FieldLabel htmlFor="product-sku">SKU</FieldLabel>
            <Input
              id="product-sku"
              value={sku()}
              onValueChange={(value) => sku.set(value)}
              invalid={skuTaken()}
            />
            {skuTaken() ? <FieldError>SKU already exists.</FieldError> : null}
          </Field>
          <Field>
            <FieldLabel htmlFor="product-description">Description</FieldLabel>
            <Input
              id="product-description"
              value={description()}
              onValueChange={(value) => description.set(value)}
              multiline
              style={{ minHeight: 76 }}
              placeholder="What makes this product worth buying?"
            />
          </Field>
          <View style={row}>
            <View style={{ flexGrow: 1, flexBasis: 180, minWidth: 0 }}>
              <Field>
                <FieldLabel htmlFor="product-category">Category</FieldLabel>
                <Select
                  value={category()}
                  onValueChange={(value) => {
                    if (value) category.set(value);
                  }}
                >
                  <SelectTrigger id="product-category" style={{ width: "100%" }} />
                  <SelectContent>
                    <Each of={CATEGORY_OPTIONS} key={(option) => option}>
                      {(option) => <SelectItem value={option()}>{option()}</SelectItem>}
                    </Each>
                  </SelectContent>
                </Select>
              </Field>
            </View>
            <View style={{ flexGrow: 1, flexBasis: 140, minWidth: 0 }}>
              <Field>
                <FieldLabel htmlFor="product-stock">Stock</FieldLabel>
                <NumberInput
                  id="product-stock"
                  value={stock()}
                  min={0}
                  max={999}
                  onValueChange={(value) => stock.set(value)}
                />
              </Field>
            </View>
          </View>
          <Field>
            <FieldLabel htmlFor="product-discount">Discount</FieldLabel>
            <Slider
              id="product-discount"
              value={discount()}
              min={0}
              max={50}
              step={5}
              onValueChange={(value: number | [number, number]) =>
                discount.set(typeof value === "number" ? value : value[0])
              }
            >
              <SliderValue format={(value) => `${Math.round(value)}%`} />
            </Slider>
          </Field>
          <Field>
            <FieldLabel htmlFor="product-tags">Tags</FieldLabel>
            <Combobox
              multiple
              cleanable
              value={tags()}
              placeholder="Add tags"
              onValueChange={(value) => tags.set(value)}
            >
              <ComboboxChips />
              <ComboboxTrigger accessibilityLabel="Product tags" />
              <ComboboxEmpty>No tags match</ComboboxEmpty>
              <ComboboxContent accessibilityLabel="Product tags" style={{ width: "100%" }}>
                <Each of={TAG_OPTIONS} key={(option) => option}>
                  {(option) => <ComboboxItem value={option()}>{option()}</ComboboxItem>}
                </Each>
              </ComboboxContent>
            </Combobox>
          </Field>
          <Field>
            <FieldLabel htmlFor="product-image">Image</FieldLabel>
            <FileInput accept="image/*" maxSize={5 * 1024 * 1024} size="sm">
              <FileInputTrigger />
              <FileInputDropzone />
              <FileInputList />
            </FileInput>
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel>Published</FieldLabel>
              <FieldDescription>Show this product in the storefront.</FieldDescription>
            </FieldContent>
            <Switch checked={published()} onCheckedChange={(checked) => published.set(checked)} />
          </Field>
          <View style={{ gap: 8 }}>
            <Checkbox
              checked={emailAlerts()}
              onCheckedChange={(checked) => emailAlerts.set(checked)}
            >
              Send me email updates for this product
            </Checkbox>
            <Checkbox checked={smsAlerts()} onCheckedChange={(checked) => smsAlerts.set(checked)}>
              Send me SMS updates for this product
            </Checkbox>
            <Checkbox checked disabled>
              Auto-reorder when stock runs out
            </Checkbox>
          </View>
        </FieldGroup>
      </CardContent>
      <CardFooter>
        <View
          style={{
            ...row,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            width: "100%",
          }}
        >
          <Button variant="ghost" size="sm" icon={Trash2} onPress={() => deleteOpen.set(true)}>
            Delete
          </Button>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button variant="outline" size="sm" icon={RotateCcw} onPress={discard}>
              Discard
            </Button>
            <Button size="sm" onPress={save}>
              Save product
            </Button>
          </View>
        </View>
      </CardFooter>
      <AlertDialog open={deleteOpen()} onOpenChange={(open) => deleteOpen.set(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              The listing and its history will be removed from the storefront.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction id="keep" role="cancel">
              Keep product
            </AlertDialogAction>
            <AlertDialogAction id="confirm" role="destructive">
              Delete product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
