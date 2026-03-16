#!/usr/bin/env bun
import { createCLI } from "@bunli/core";
import initCommand from "./commands/init.js";
import statusCommand from "./commands/status.js";
import cloneCommand from "./commands/clone.js";
import linkCommand from "./commands/link.js";
import switchCommand from "./commands/switch.js";
import hostsAddCommand from "./commands/hosts-add.js";
import hostsListCommand from "./commands/hosts-list.js";
import auditCommand from "./commands/audit.js";
import tunnelCommand from "./commands/tunnel.js";
import keysGenerateCommand from "./commands/keys-generate.js";
import logsCommand from "./commands/logs.js";

const cli = await createCLI({
  name: "doppel",
  version: "1.0.0",
  description: "Manage multiple SSH identities and Git profiles seamlessly",
});

// Comandos principales
cli.command(initCommand);
cli.command(statusCommand);
cli.command(cloneCommand);
cli.command(linkCommand);
cli.command(switchCommand);

// Comandos de hosts
cli.command(hostsAddCommand);
cli.command(hostsListCommand);

// Comandos adicionales
cli.command(auditCommand);
cli.command(tunnelCommand);
cli.command(keysGenerateCommand);
cli.command(logsCommand);

await cli.run();
