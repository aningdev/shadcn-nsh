import { spawn } from "process";

export type Provider = "Claude" | "Codex";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Runs one local CLI turn. Credentials stay in the CLI's own login store. */
export function localReply(
  provider: Provider,
  prompt: string,
  text: (chunk: string) => void,
  done: (error?: string) => void,
): () => void {
  const command = provider === "Claude" ? "claude" : "codex";
  const args =
    provider === "Claude"
      ? [
          "--print",
          "--verbose",
          "--output-format",
          "stream-json",
          "--include-partial-messages",
          "--tools",
          "",
          "--strict-mcp-config",
          "--no-session-persistence",
        ]
      : ["exec", "--json", "--skip-git-repo-check", "--ephemeral", "--sandbox", "read-only", "-"];
  let stopped = false;
  let output = false;
  let stderr = "";
  let failure = "";
  const child = spawn(command, args, { stdin: "pipe", lines: true, timeoutMs: 120000 });
  child.on("stdout", (line) => {
    if (stopped) return;
    let event: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(line);
      if (!isRecord(parsed)) return;
      event = parsed;
    } catch {
      return;
    }
    let chunk = "";
    if (provider === "Claude") {
      const delta = event.type === "stream_event" ? event.event : undefined;
      if (isRecord(delta) && delta.type === "text_delta") chunk = stringOf(delta.text);
      if (event.type === "result") {
        if (event.is_error) {
          const errors = event.errors;
          const joined = Array.isArray(errors)
            ? errors.filter((entry): entry is string => typeof entry === "string").join("\n")
            : "";
          failure = stringOf(event.result) || joined || "Claude could not complete this reply.";
        } else if (!output) chunk = stringOf(event.result);
      }
    } else {
      const item = event.item;
      if (event.type === "item.completed" && isRecord(item) && item.type === "agent_message")
        chunk = stringOf(item.text);
      if (event.type === "error" || event.type === "turn.failed") {
        const error = event.error;
        const message = isRecord(error) ? stringOf(error.message) : "";
        failure = stringOf(event.message) || message || "Codex could not complete this reply.";
      }
    }
    if (chunk) {
      output = true;
      text(chunk);
    }
  });
  child.on("stderr", (chunk) => {
    stderr = (stderr + chunk + "\n").slice(-3000);
  });
  child.on("exit", (result) => {
    if (stopped) return;
    if (result.code !== 0 || result.error || failure || !output) {
      done(
        `${provider}: ${result.error || failure || stderr.trim() || `exited with ${result.code ?? result.signal ?? "no reply"}`}. Install ${command} on PATH and sign in with ${command} in a terminal, then retry.`,
      );
    } else done();
  });
  child.write(prompt);
  child.end();
  return () => {
    stopped = true;
    child.kill();
  };
}
