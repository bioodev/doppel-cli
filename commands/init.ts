import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { SSHService } from "../services/ssh.service.js";
import { ConfigService } from "../services/config.service.js";
import { OutputService } from "../lib/output.service.js";
import { t, tf } from "../lib/i18n.js";

export default defineCommand({
  name: "init",
  description: "Inicializa la configuración detectando hosts SSH existentes",
  handler: async () => {
    const configService = new ConfigService();
    await configService.load();

    OutputService.muted(t("INIT_SEARCHING"));
    const hosts = await SSHService.parseConfig();

    const candidates = hosts.filter(h =>
      h.HostName.includes("github.com") ||
      h.HostName.includes("gitlab.com")
    );

    if (candidates.length === 0) {
      OutputService.muted(t("INIT_NO_COMPATIBLE"));
      return;
    }

    for (const host of candidates) {
      const add = await prompts({
        type: 'confirm',
        name: 'value',
        message: tf("INIT_CONFIRM_HOST", { host: host.Host }),
        initial: true
      });

      if (add.value) {
        const email = await prompts({
          type: 'text',
          name: 'value',
          message: t("INIT_PROMPT_EMAIL")
        });
        const name = await prompts({
          type: 'text',
          name: 'value',
          message: t("INIT_PROMPT_NAME")
        });
        const id = await prompts({
          type: 'text',
          name: 'value',
          message: t("INIT_PROMPT_ID")
        });

        await configService.addProfile({
          id: id.value,
          sshAlias: host.Host,
          gitConfig: { name: name.value, email: email.value },
          matchDomains: [host.HostName],
          isDefault: false
        });
        OutputService.success(tf("INIT_PROFILE_SAVED", { id: id.value }));
      }
    }

    OutputService.success(t("INIT_CONFIG_SAVED"));
  }
});
