import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { SSHService } from "../services/ssh.service.js";
import { ConfigService } from "../services/config.service.js";
import { OutputService } from "../lib/output.service.js";

export default defineCommand({
  name: "init",
  description: "Inicializa la configuración detectando hosts SSH existentes",
  handler: async () => {
    const configService = new ConfigService();
    await configService.load();

    OutputService.muted("Buscando hosts en ~/.ssh/config...");
    const hosts = await SSHService.parseConfig();

    const candidates = hosts.filter(h =>
      h.HostName.includes("github.com") ||
      h.HostName.includes("gitlab.com")
    );

    if (candidates.length === 0) {
      OutputService.muted("No se encontraron hosts compatibles.");
      return;
    }

    for (const host of candidates) {
      const add = await prompts({
        type: 'confirm',
        name: 'value',
        message: `¿Configurar perfil para '${host.Host}'?`,
        initial: true
      });

      if (add.value) {
        const email = await prompts({
          type: 'text',
          name: 'value',
          message: "Email de Git:"
        });
        const name = await prompts({
          type: 'text',
          name: 'value',
          message: "Nombre de Git:"
        });
        const id = await prompts({
          type: 'text',
          name: 'value',
          message: "ID corto (ej: work):"
        });

        await configService.addProfile({
          id: id.value,
          sshAlias: host.Host,
          gitConfig: { name: name.value, email: email.value },
          matchDomains: [host.HostName],
          isDefault: false
        });
        OutputService.success(`Perfil '${id.value}' guardado.`);
      }
    }

    OutputService.success("Configuración guardada en ~/.doppel/config.json");
  }
});
