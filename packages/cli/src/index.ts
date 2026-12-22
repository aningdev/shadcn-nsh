import { Command } from "commander";

import packageJson from "../package.json" with { type: "json" };
import { add } from "./commands/add";
import { build } from "./commands/build";
import { create } from "./commands/create";
import { diff } from "./commands/diff";
import { init } from "./commands/init";
import { list } from "./commands/list";
import { serve } from "./commands/serve";
import { update } from "./commands/update";
import { view } from "./commands/view";

const program = new Command()
  .name("shadcn-nsh")
  .description("Add styled NSH components (copy-into-app) from the shadcn-nsh registry")
  .version(packageJson.version);

program.addCommand(create);
program.addCommand(init);
program.addCommand(add);
program.addCommand(update);
program.addCommand(list);
program.addCommand(view);
program.addCommand(diff);
program.commandsGroup("Hosting a registry:");
program.addCommand(build);
program.addCommand(serve);

program.parseAsync().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`shadcn-nsh: ${message}`);
  process.exit(1);
});
