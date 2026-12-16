// A file input: the files an app accepts and the ones it holds, picked from the system's picker or
// dropped on it, each listed in an attachment's frame and taken away from its list.

import type { JSX, PickFilesOptions, PickedFile, TextStyle, ViewProps, ViewStyle } from "nsh";
import { context, Picker, signal, split, Text, token, View } from "nsh";
import { t } from "nsh/i18n";

import { colors, feedback, rounded, shape, stroke, tints } from "../theme";
import {
  Attachment,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  type AttachmentProps,
} from "./attachment";
import { Button, IconButton, type ButtonProps, type IconButtonProps } from "./button";
import { fieldSize, type FieldSize } from "./lib/field-look";
import { File, X, type IconSource } from "./lib/icons";
import {
  createControllable,
  inputSource,
  type ChangeDetails,
  type ChangeSource,
} from "./lib/state";

/** How a file got into a file input, or out of it: `pick`, from the system's picker; `drop`, from
 * the files dropped on its dropzone; `remove`, from its list. */
export type FileInputReason = "pick" | "drop" | "remove";

/** Why a file input would not take a file: `fileType`, what `accept` leaves out; `tooManyFiles`,
 * more than `maxFiles`; `fileTooLarge`, over `maxSize`. */
export type FileInputRejectionReason = "fileType" | "tooManyFiles" | "fileTooLarge";

/**
 * A file a file input holds: what it is called, its type and size, and where its bytes are. One the
 * picker handed over comes with `file`; one dropped on it comes with `uri`, the `file:` URL the
 * platform dropped — its bytes are read by the app from there, and `size` is 0 until it does.
 */
export type FileInputFile = {
  /** What it is called, extension and all: `report.pdf`. */
  name: string;
  /** Its type as the platform reports it (`image/png`), empty when it does not. */
  type: string;
  /** How many bytes it is, 0 for a file dropped from a URL nothing has read. */
  size: number;
  /** How the platform gave it: `read`, its bytes are here; `tooLarge`, over the 512 MiB the picker
   * reads, so only its name and size came. */
  status: PickedFile["status"];
  /** The file itself, when the platform read it; `null` for one dropped from a `file:` URL. */
  file: File | null;
  /** The `file:` URL it was dropped or pasted from, empty for one the picker handed over. */
  uri: string;
};

/** A file a file input would not take, and every reason it refused it for. */
export type FileInputRejected = {
  /** The file it refused, as it would have held it. */
  file: FileInputFile;
  /** Why: what `accept`, `maxFiles` and `maxSize` leave out. */
  reasons: FileInputRejectionReason[];
};

/** A file input's props. Every `nsh` view prop passes through; `style` goes over the look's. */
export type FileInputProps = ViewProps & {
  /** The files it holds, when the app keeps them. `undefined` leaves it to the file input. */
  value?: FileInputFile[] | null;
  /** What it holds before the user touches it: empty by default.
   * @default []
   */
  defaultValue?: FileInputFile[] | null;
  /** Called with the files it holds after every pick, drop and removal, and why. `details.cancel()`
   * refuses the change while the app gives no `value`. */
  onValueChange?: (value: FileInputFile[], details: ChangeDetails<FileInputReason>) => void;
  /** What it takes, comma separated: extensions (`.pdf`, `png`), types (`application/pdf`), and a
   * type's whole family (`image/*`). Empty takes anything. A file whose type the platform does not
   * report is let through: only its name is left to check. */
  accept?: string;
  /** Whether it holds more than one: `false`, a new pick replaces the one it holds.
   * @default false
   */
  multiple?: boolean;
  /** The most files it holds. One by default, as many as the app allows when `multiple`. */
  maxFiles?: number;
  /** The most bytes a file may be; what the picker reads in one go too. Larger files come back
   * refused, `fileTooLarge`. */
  maxSize?: number;
  /** Called with the files it refused, and why. A refusal leaves the files it holds as they were. */
  onReject?: (rejected: FileInputRejected[]) => void;
  /** The dropzone's and the trigger's step: `sm`, `default` or `lg`. Unset, the dropzone is
   * `default` and the trigger `sm`. */
  size?: FieldSize;
};

/**
 * The files an app accepts, and the ones it holds: `FileInputTrigger` opens the system's picker,
 * `FileInputDropzone` takes the files dropped on it, and `FileInputList` draws what it holds, one
 * `FileInputItem` each — in an `Attachment`'s frame. The value is the part's while the app gives
 * none, and the app's the moment it passes `value`.
 */
export function FileInput(props: FileInputProps) {
  const multiple = () => props.multiple ?? false;
  const disabled = () => !!props.disabled;
  /** The most it holds: one unless `multiple`, and `maxFiles` when the app allows more. */
  const room = () => props.maxFiles ?? (multiple() ? Number.POSITIVE_INFINITY : 1);
  const maxSize = () => props.maxSize ?? null;
  const rules = () => acceptRules(props.accept);
  const state = createControllable<FileInputFile[] | null, FileInputReason>({
    get value() {
      return props.value;
    },
    defaultValue: props.defaultValue ?? [],
    onValueChange: (value, details) => props.onValueChange?.(value ?? [], details),
  });
  const files = () => state.value() ?? [];

  /** Whether a file may join the `count` already kept. */
  const refusal = (file: FileInputFile, count: number): FileInputRejectionReason[] => {
    const reasons: FileInputRejectionReason[] = [];
    const cap = maxSize();
    if (file.status === "tooLarge" || (cap != null && file.size > cap))
      reasons.push("fileTooLarge");
    if (!accepted(file, rules())) reasons.push("fileType");
    if (count >= room()) reasons.push("tooManyFiles");
    return reasons;
  };

  /** Adds what it takes, reports what it does not. A refusal changes nothing: the files it holds
   * stay as they were. */
  const add = (incoming: FileInputFile[], reason: FileInputReason, source = inputSource()) => {
    const before = files();
    // One at a time unless `multiple`: a new pick replaces the one it holds.
    const next = multiple() ? [...before] : [];
    const rejected: FileInputRejected[] = [];
    let taken = 0;
    for (const file of incoming) {
      const reasons = refusal(file, next.length);
      if (reasons.length > 0) rejected.push({ file, reasons });
      else {
        next.push(file);
        taken += 1;
      }
    }
    // A picker that hands over nothing it accepts leaves the files as they were.
    if (
      taken > 0 &&
      (next.length !== before.length || next.some((file, index) => before[index] !== file))
    ) {
      state.setValue(next, { reason, source });
    }
    if (rejected.length > 0) props.onReject?.(rejected);
  };

  const remove = (file: FileInputFile) => {
    const held = files();
    const next = held.filter((held) => held !== file);
    if (next.length !== held.length)
      state.setValue(next, { reason: "remove", source: inputSource() });
  };

  /** Opens the system's picker. A picker hands over what it will — a system's may let files
   * through its filters — so every file it hands over is checked here too. */
  const open = async () => {
    if (disabled()) return;
    const source = inputSource();
    const picked = await Picker.pickFiles(pickOptions());
    add(picked.map(held), "pick", source);
  };

  const pickOptions = (): PickFilesOptions => {
    const cap = maxSize();
    const extensions = rules().extensions;
    return {
      multiple: multiple(),
      limit: Number.isFinite(room()) ? Math.max(1, Math.min(100, room())) : null,
      filters: extensions.length > 0 ? [{ name: t("ui.fileInput.files"), extensions }] : null,
      maxSize: cap,
    };
  };

  const [, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "accept",
    "multiple",
    "maxFiles",
    "maxSize",
    "onReject",
    "size",
    "children",
    "class",
    "classList",
    "style",
  ]);
  return (
    <FileInputContext.Provider
      value={{
        files,
        multiple,
        disabled,
        open,
        add,
        remove,
        size: () => props.size,
      }}
    >
      <View
        {...rest}
        class={props.class}
        classList={props.classList}
        style={[fileInputLook.root, props.style ?? null]}
      >
        {props.children}
      </View>
    </FileInputContext.Provider>
  );
}

/** The trigger's props: this library's `Button`, whose press opens the system's picker. */
export type FileInputTriggerProps = Omit<ButtonProps, "onPress">;

/** The button that opens the system's picker. Its own name says what it does.
 * `Choose file`, or `Choose files` when the input holds more than one. */
export function FileInputTrigger(props: FileInputTriggerProps) {
  const input = FileInputContext() ?? unattached;
  const [, rest] = split(props, [
    "variant",
    "size",
    "disabled",
    "children",
    "class",
    "classList",
    "style",
  ]);
  return (
    <Button
      {...rest}
      variant={props.variant ?? "outline"}
      // A file input of no step keeps its trigger small, beside the dropzone's note.
      size={props.size ?? input.size() ?? "sm"}
      disabled={props.disabled ?? input.disabled()}
      onPress={() => input.open()}
      class={props.class}
      classList={props.classList}
      style={props.style}
    >
      {props.children ??
        (input.multiple() ? t("ui.fileInput.chooseFiles") : t("ui.fileInput.chooseFile"))}
    </Button>
  );
}

/** The dropzone's props: a view's, with the file events it answers. */
export type FileInputDropzoneProps = ViewProps & {
  /** The dropzone's step: `sm`, `default` or `lg` (default: the file input's `size`). */
  size?: FieldSize;
};

/**
 * A well the files dropped on it join the file input: dashed while it is empty, in the accent's
 * tint while files are over it. On the desktops the platform hands over the `file:` URLs they were
 * dropped from, and their `uri` is what the app reads; the web hands over the files themselves.
 */
export function FileInputDropzone(props: FileInputDropzoneProps) {
  const input = FileInputContext() ?? unattached;
  const over = signal(false);
  const size = () => props.size ?? input.size() ?? "default";
  const look = () => fileInputLook.dropzone(over(), input.disabled(), size());
  const [, rest] = split(props, [
    "size",
    "onFileDragEnter",
    "onFileDragLeave",
    "onFileDrop",
    "children",
    "class",
    "classList",
    "style",
  ]);
  return (
    <View
      {...rest}
      onFileDragEnter={(event) => {
        over.set(true);
        props.onFileDragEnter?.(event);
      }}
      onFileDragLeave={() => {
        over.set(false);
        props.onFileDragLeave?.();
      }}
      onFileDrop={(event) => {
        over.set(false);
        if (!input.disabled()) input.add(dropped(event), "drop", "pointer");
        props.onFileDrop?.(event);
      }}
      class={props.class}
      classList={props.classList}
      style={[look(), props.style ?? null]}
    >
      {props.children ?? (
        <Text style={fileInputLook.hint(size())}>{t("ui.fileInput.dropHere")}</Text>
      )}
    </View>
  );
}

/** The list's props: how each file is drawn, and a view's. */
export type FileInputListProps = Omit<ViewProps, "children"> & {
  /** How one file is drawn: a `FileInputItem` unless told otherwise. */
  children?: (file: FileInputFile) => JSX.Element;
};

/** The files the input holds, one under the other, eight points apart. It is one list for a screen
 * reader, named `Files`, and each file in it a row. */
export function FileInputList(props: FileInputListProps) {
  const input = FileInputContext() ?? unattached;
  const draw = props.children;
  /** Read here, once: the rows follow the files it holds, and a file added or removed rebuilds
   * them — NSH builds children by position, so no key is needed. */
  const rows = (): JSX.Element[] => {
    const out: JSX.Element[] = [];
    for (const file of input.files()) {
      out.push(draw ? draw(file) : <FileInputItem file={file} />);
    }
    return out;
  };
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  return (
    <View
      {...rest}
      role="list"
      accessibilityLabel={props.accessibilityLabel ?? t("ui.fileInput.files")}
      class={props.class}
      classList={props.classList}
      style={[fileInputLook.list, props.style ?? null]}
    >
      {rows()}
    </View>
  );
}

/** One held file's props: an attachment's, over the file it shows. */
export type FileInputItemProps = Omit<AttachmentProps, "state" | "progress"> & {
  /** The file it shows. */
  file: FileInputFile;
  /** The glyph its media draws: a file's own by default. */
  icon?: IconSource;
  /** What is said under its name: how many bytes it is, by default. */
  description?: string;
};

/** A held file: an `Attachment` in the file's name, with the buttons that take it away in its
 * corner. Its actions are its own — pressing the frame does nothing, so it carries no trigger. */
export function FileInputItem(props: FileInputItemProps) {
  const input = FileInputContext() ?? unattached;
  const file = () => props.file;
  const [, rest] = split(props, [
    "file",
    "icon",
    "description",
    "size",
    "orientation",
    "children",
    "class",
    "classList",
    "style",
  ]);
  return (
    <FileItemContext.Provider
      value={{ file, disabled: input.disabled, remove: () => input.remove(file()) }}
    >
      <Attachment
        {...rest}
        role="row"
        size={props.size ?? "sm"}
        orientation={props.orientation ?? "horizontal"}
        state="done"
        class={props.class}
        classList={props.classList}
        style={props.style}
      >
        <AttachmentMedia icon={props.icon ?? File} />
        <AttachmentContent>
          <AttachmentTitle>{file().name}</AttachmentTitle>
          <AttachmentDescription>
            {props.description ?? formatFileSize(file().size)}
          </AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <FileInputItemRemove />
        </AttachmentActions>
        {props.children}
      </Attachment>
    </FileItemContext.Provider>
  );
}

/** The remove button's props: an `IconButton`'s, but its icon, its name and what its press does. */
export type FileInputItemRemoveProps = Omit<IconButtonProps, "accessibilityLabel" | "icon">;

/** Takes its file away: named `Remove report.pdf`, quiet until the pointer is over it, and out of
 * the tab order's way behind the row it sits in on a touch screen. */
export function FileInputItemRemove(props: FileInputItemRemoveProps) {
  const item = FileItemContext();
  const file = () => item?.file() ?? null;
  const [, rest] = split(props, ["size", "disabled", "onPress", "class", "classList", "style"]);
  return (
    <IconButton
      {...rest}
      icon={X}
      size={props.size ?? "sm"}
      accessibilityLabel={
        file() == null ? t("ui.close") : t("ui.fileInput.removeNamed", { name: file()!.name })
      }
      disabled={props.disabled ?? item?.disabled() ?? true}
      onPress={() => {
        void props.onPress?.();
        item?.remove();
      }}
      class={props.class}
      classList={props.classList}
      style={props.style}
    />
  );
}

/** How many bytes, in words: `2.4 MB`, `850 KB`, `12 B`. */
export function formatFileSize(bytes: number): string {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const shown =
    unit === 0 ? `${Math.round(value)}` : value < 10 ? value.toFixed(1) : `${Math.round(value)}`;
  return `${shown} ${UNITS[unit]}`;
}

// Private helpers & looks

/** The units a size is read in, smallest first. */
const UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/** What `accept` names, split the way the picker and the check after it need it. */
type AcceptRules = { extensions: string[]; types: string[] };

/** Reads `accept`: `.pdf`, `png` and `*.png` name an extension; `image/*` and `application/pdf` a
 * type. */
const acceptRules = (accept: string | undefined): AcceptRules => {
  const extensions: string[] = [];
  const types: string[] = [];
  for (const entry of (accept ?? "").split(",")) {
    const token = entry.trim().toLowerCase();
    if (token === "") continue;
    if (token.startsWith(".")) extensions.push(token.slice(1));
    else if (token.startsWith("*.")) extensions.push(token.slice(2));
    else types.push(token);
  }
  return { extensions, types };
};

/** Whether a file is one `accept` names: its extension, or its type — a type the platform does not
 * report is let through, since only its name is left to check. */
const accepted = (file: FileInputFile, rules: AcceptRules): boolean => {
  if (rules.extensions.length === 0 && rules.types.length === 0) return true;
  const name = file.name.toLowerCase();
  if (rules.extensions.some((extension) => name.endsWith(`.${extension}`))) return true;
  const type = file.type.toLowerCase();
  if (type === "") return true;
  return rules.types.some((rule) =>
    rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule,
  );
};

/** What the platform hands over when files are dropped on a view. */
type DropEvent = Parameters<NonNullable<ViewProps["onFileDrop"]>>[0];

/** The files dropped on a view, as a file input holds them: the ones the platform read, or the
 * `file:` URLs a desktop dropped instead. */
const dropped = (event: DropEvent): FileInputFile[] =>
  event.files && event.files.length > 0
    ? event.files.map((file) => ({ ...file, uri: "" }))
    : (event.uris ?? []).map(fromUri);

/** A file the picker handed over, as a file input holds it. */
const held = (picked: PickedFile): FileInputFile => ({
  name: picked.name,
  type: picked.type,
  size: picked.size,
  status: picked.status,
  file: picked.file,
  uri: "",
});

/** A `file:` URL, as a file input holds it: the name at its end, nothing read yet. */
const fromUri = (uri: string): FileInputFile => ({
  name: nameOf(uri),
  type: "",
  size: 0,
  status: "read",
  file: null,
  uri,
});

/** The last part of a URL, decoded: `file:///Users/ana/report%20draft.pdf` → `report draft.pdf`. */
const nameOf = (uri: string): string => {
  const last = uri.slice(Math.max(uri.lastIndexOf("/"), uri.lastIndexOf("\\")) + 1);
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};

/** What the file input's parts are told: the files it holds, what it takes, and how to change
 * them. Read where used, so a part follows its root. */
interface FileInputAxes {
  files: () => FileInputFile[];
  multiple: () => boolean;
  disabled: () => boolean;
  /** The file input's `size`, unset when the app gave none. */
  size: () => FieldSize | undefined;
  open: () => Promise<void>;
  add: (incoming: FileInputFile[], reason: FileInputReason, source?: ChangeSource) => void;
  remove: (file: FileInputFile) => void;
}

/** What a part of a file input is told, or `null` when it is drawn on its own. */
const FileInputContext = context<FileInputAxes | null>(null);

/** What a part wears when it is not under a `FileInput`. */
const unattached: FileInputAxes = {
  files: () => [],
  multiple: () => false,
  disabled: () => true,
  size: () => undefined,
  open: async () => {},
  add: () => {},
  remove: () => {},
};

/** What the parts of one `FileInputItem` are told: the file it shows, and the press that removes
 * it. `null` for a part drawn on its own. */
type FileItemAxes = {
  file: () => FileInputFile;
  disabled: () => boolean;
  remove: () => void;
};

/** What a part of an item is told, or `null` when it is drawn on its own. */
const FileItemContext = context<FileItemAxes | null>(null);

/** A file input's parts as the styles they wear: spread each one onto the part that matches its
 * name. */
interface FileInputLook {
  /** The file input (`FileInput`): its parts one above the other, eight points apart. */
  readonly root: ViewStyle;
  /** The files it holds (`FileInputList`): a column eight points apart, as wide as its root. */
  readonly list: ViewStyle;
  /** The well files are dropped on (`FileInputDropzone`): dashed, the muted fill, the card's
   * corners, the note's size in the muted ink in the middle — in the accent's tint while files are
   * over it, and faded while it is disabled. */
  dropzone(over: boolean, disabled: boolean, size?: FieldSize): ViewStyle;
  /** What the dropzone says (`Drop files here`): the field's size at its step, centred, in the muted ink. */
  hint(size?: FieldSize): TextStyle;
}

/**
 * A file input's look, after shadcn/ui's: its parts in a column, its list in a column of attachment
 * frames eight points apart, and its dropzone a dashed well of the muted fill with the card's
 * corners and the note's size in the middle — the accent's tint while files are over it.
 */
const fileColumn = (): ViewStyle => ({
  flexDirection: "column",
  alignItems: "stretch",
  gap: 8,
  maxWidth: "100%",
});

const fileInputLook: FileInputLook = {
  get root(): ViewStyle {
    return fileColumn();
  },
  get list(): ViewStyle {
    return fileColumn();
  },
  dropzone: (over: boolean, disabled: boolean, size: FieldSize = "default"): ViewStyle => ({
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minHeight: size === "sm" ? 56 : size === "lg" ? 76 : 64,
    padding: size === "sm" ? 8 : size === "lg" ? 16 : 12,
    ...rounded(shape.container),
    borderWidth: stroke.hairline,
    borderStyle: "dashed",
    borderColor: over ? colors.primaryInk : colors.border,
    backgroundColor: over ? tints.primary : token("muted"),
    ...(disabled ? { opacity: feedback.passive.valueOpacity } : {}),
  }),
  hint: (size: FieldSize = "default"): TextStyle => ({
    fontSize: fieldSize(size).font,
    color: colors.mutedForeground,
    textAlign: "center",
  }),
};
