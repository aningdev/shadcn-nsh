// The link menu shared by the RichEditor and BlockEditor demos: a link's state, the address
// field, and the edits that set or remove a link. It lives beside the demos, not in the library.
import { signal } from "nsh";
import { chain, command, extendMarkRange, insertContent, type RichEditorSession } from "nsh/base";

/** What the link menu shows: nothing, a link's actions, or the address field. */
export type LinkMode = "closed" | "link" | "edit";

/** The link menu's state, shared by the toolbar's button and the bubble menu. */
export function createLinkMenu(editor: RichEditorSession, revision: () => number) {
  const editing = signal(false);
  const draft = signal("");
  const href = () => {
    void revision();
    const value = (editor.getAttributes("link") as { href?: unknown }).href;
    return typeof value === "string" ? value : "";
  };
  const inLink = () => {
    void revision();
    return editor.isActive("link");
  };
  const mode = (): LinkMode => (editing() ? "edit" : inLink() ? "link" : "closed");
  const edit = () => {
    draft.set(href());
    editing.set(true);
  };
  const close = () => {
    editing.set(false);
    // After this key: on the web the Enter that submitted the field is still being handled, and an
    // editor focused now would take it too (and replace the selection with a line break).
    setTimeout(() => editor.focus(), 0);
  };
  /** Sets the address: the whole link under the caret, the selection, or new linked text at the caret. */
  const apply = () => {
    const url = draft().trim();
    if (!url) {
      editor.run(chain([extendMarkRange("link"), command("unsetLink")]));
    } else if (inLink() || !editor.selection.empty) {
      editor.run(chain([extendMarkRange("link"), command("setLink", { href: url })]));
    } else {
      editor.run(
        insertContent({
          type: "text",
          text: url,
          marks: [{ type: "link", attrs: { href: url } }],
        }),
      );
    }
    close();
  };
  const remove = () => {
    editor.run(chain([extendMarkRange("link"), command("unsetLink")]));
    editor.focus();
  };
  return { mode, href, draft, edit, close, apply, remove };
}
