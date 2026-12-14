// The channel a menu row reports its `value` through. `MenuContent` and `ContextMenuContent` draw
// the same row parts, so the channel between a container and its rows belongs to neither file.

import { context } from "nsh";

import type { ChangeDetails } from "./state";

/** A row's `value` and how the user chose it, as the container above the row takes it. */
export type MenuAction = (value: string, details: ChangeDetails) => void;

/** Read by a row with a `value`; provided by the content above it (`null` where rows are not in one,
 * as in `MenuButton`'s platform menu). */
export const MenuActionContext = context<MenuAction | null>(null);
