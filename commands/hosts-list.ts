import { defineCommand } from "@bunli/core";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "../lib/output.service.js";
import { SSH_DIR, SSH_CONFIG_FILE } from "../lib/constants.js";
import { existsSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import chalk from "chalk";

export default defineCommand({
  name: "hosts-list",
  description: "Lista todos los hosts SSH configurados",
  handler: async () => {
    const configPath = join(homedir(), SSH_DIR, SSH_CONFIG_FILE);

    if (!existsSync(configPath)) {
      OutputService.warning(`No existe el archivo ~/.${SSH_DIR}/${SSH_CONFIG_FILE}`);
      return;
    }

    OutputService.section("🔍", "Hosts SSH configurados");

    const hosts = await SSHService.parseConfig();

    if (hosts.length === 0) {
      OutputService.muted("No se encontraron hosts configurados.");
      return;
    }

    hosts.forEach((host, index) => {
      console.log(chalk.bold(`${index + 1}. ${chalk.cyan(host.Host)}`));
      OutputService.info("HostName", host.HostName);
      if (host.User) OutputService.info("User", host.User);
      if (host.IdentityFile) OutputService.info("IdentityFile", host.IdentityFile);
      console.log();
    });

    OutputService.muted(`Total: ${hosts.length} host${hosts.length !== 1 ? 's' : ''}`);
  }
});
