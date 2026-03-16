import { defineCommand } from "@bunli/core";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "../lib/output.service.js";
import { SSH_DIR, SSH_CONFIG_FILE } from "../lib/constants.js";
import { t, tf, tp } from "../lib/i18n.js";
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
      OutputService.warning(tf("HOSTS_LIST_NO_FILE", { dir: SSH_DIR, file: SSH_CONFIG_FILE }));
      return;
    }

    OutputService.section("🔍", t("HOSTS_LIST_SECTION"));

    const hosts = await SSHService.parseConfig();

    if (hosts.length === 0) {
      OutputService.muted(t("HOSTS_LIST_EMPTY"));
      return;
    }

    hosts.forEach((host, index) => {
      console.log(chalk.bold(`${index + 1}. ${chalk.cyan(host.Host)}`));
      OutputService.info(t("LABEL_HOSTNAME"), host.HostName);
      if (host.User) OutputService.info("User", host.User);
      if (host.IdentityFile) OutputService.info(t("LABEL_IDENTITY_FILE"), host.IdentityFile);
      console.log();
    });

    OutputService.muted(tp("HOSTS_LIST_TOTAL", hosts.length));
  }
});
