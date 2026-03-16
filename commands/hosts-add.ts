import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "../lib/output.service.js";
import { ValidationService } from "../lib/validation.service.js";
import { SSH_DIR } from "../lib/constants.js";
import { t } from "../lib/i18n.js";
import { mkdir } from "fs/promises";
import { join, resolve } from "path";
import { homedir } from "os";

export default defineCommand({
  name: "hosts-add",
  description: "Agrega un nuevo host SSH a la configuración",
  handler: async () => {
    OutputService.section("🔧", t("HOSTS_ADD_SECTION"));

    const alias = await prompts({
      type: 'text',
      name: 'value',
      message: t("HOSTS_ADD_ALIAS_PROMPT"),
      validate: (value: string) => {
        if (!ValidationService.validateSSHAlias(value)) {
          return t("HOSTS_ADD_ALIAS_INVALID");
        }
        return true;
      }
    });

    if (!alias.value) {
      OutputService.warning(t("CANCELLED"));
      return;
    }

    const hostname = await prompts({
      type: 'text',
      name: 'value',
      message: t("HOSTS_ADD_HOSTNAME_PROMPT"),
      initial: 'github.com',
      validate: (value: string) => {
        if (!ValidationService.validateHostname(value)) {
          return t("HOSTS_ADD_HOSTNAME_INVALID");
        }
        return true;
      }
    });

    if (!hostname.value) {
      OutputService.warning(t("CANCELLED"));
      return;
    }

    const user = await prompts({
      type: 'text',
      name: 'value',
      message: t("HOSTS_ADD_USER_PROMPT"),
      initial: 'git'
    });

    const identityFile = await prompts({
      type: 'text',
      name: 'value',
      message: t("HOSTS_ADD_IDENTITY_PROMPT"),
      initial: `~/.ssh/${alias.value}_key`,
      validate: (value: string) => {
        const expandedPath = value.replace('~', homedir());
        const sshDir = join(homedir(), SSH_DIR);
        if (!ValidationService.validatePathInBase(expandedPath, sshDir)) {
          return t("HOSTS_ADD_IDENTITY_INVALID");
        }
        return true;
      }
    });

    const sshDir = join(homedir(), SSH_DIR);
    await mkdir(sshDir, { recursive: true });

    const expandedIdentityFile = identityFile.value?.replace('~', homedir());
    const resolvedIdentityFile = resolve(expandedIdentityFile);

    if (!ValidationService.validatePathInBase(resolvedIdentityFile, sshDir)) {
      OutputService.error(t("HOSTS_ADD_PATH_ERROR"));
      return;
    }

    const host = {
      Host: alias.value,
      HostName: hostname.value,
      User: user.value || 'git',
      IdentityFile: resolvedIdentityFile
    };

    await SSHService.addHost(host);

    OutputService.success(t("HOSTS_ADD_SUCCESS"));
    OutputService.info(t("LABEL_ALIAS"), host.Host);
    OutputService.info(t("LABEL_HOSTNAME"), host.HostName);
    OutputService.info(t("LABEL_IDENTITY_FILE"), host.IdentityFile);
    OutputService.separator();
    OutputService.muted(t("HOSTS_ADD_NEXT_STEP"));
  }
});
