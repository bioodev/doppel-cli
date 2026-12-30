import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { SSHService } from "../services/ssh.service.js";
import { ConfigService } from "../services/config.service.js";
import { OutputService } from "../lib/output.service.js";
import { ValidationService } from "../lib/validation.service.js";
import { z } from "zod";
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
      h.HostName?.includes("github.com") ||
      h.HostName?.includes("gitlab.com")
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
          message: t("INIT_PROMPT_EMAIL"),
          validate: (v: string) => z.string().email().safeParse(v).success || t("INIT_EMAIL_INVALID")
        });
        const name = await prompts({
          type: 'text',
          name: 'value',
          message: t("INIT_PROMPT_NAME"),
          validate: (v: string) =>
            (v.trim().length > 0 && ValidationService.validateGitValue(v)) || t("INIT_NAME_INVALID")
        });
        const id = await prompts({
          type: 'text',
          name: 'value',
          message: t("INIT_PROMPT_ID"),
          validate: (v: string) => {
            if (!ValidationService.validateProfileId(v)) return t("INIT_ID_INVALID");
            if (configService.findById(v)) return t("INIT_ID_EXISTS");
            return true;
          }
        });

        // Ctrl+C en cualquier pregunta deja valores vacíos: no guardar un perfil a medias
        if (!email.value || !name.value || !id.value) {
          OutputService.warning(t("CANCELLED"));
          return;
        }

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
