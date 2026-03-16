import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "../lib/output.service.js";
import { ValidationService } from "../lib/validation.service.js";
import { SSH_DIR } from "../lib/constants.js";
import { mkdir } from "fs/promises";
import { join, resolve } from "path";
import { homedir } from "os";

export default defineCommand({
  name: "hosts-add",
  description: "Agrega un nuevo host SSH a la configuración",
  handler: async () => {
    OutputService.section("🔧", "Agregar nuevo host SSH");

    const alias = await prompts({
      type: 'text',
      name: 'value',
      message: 'Alias del host (ej: github.com-trabajo):',
      validate: (value: string) => {
        if (!ValidationService.validateSSHAlias(value)) {
          return 'Alias inválido. Solo usa alfanuméricos, puntos, guiones y guiones bajos.';
        }
        return true;
      }
    });

    if (!alias.value) {
      OutputService.warning("Cancelado");
      return;
    }

    const hostname = await prompts({
      type: 'text',
      name: 'value',
      message: 'HostName (ej: github.com):',
      initial: 'github.com',
      validate: (value: string) => {
        if (!ValidationService.validateHostname(value)) {
          return 'Hostname inválido';
        }
        return true;
      }
    });

    if (!hostname.value) {
      OutputService.warning("Cancelado");
      return;
    }

    const user = await prompts({
      type: 'text',
      name: 'value',
      message: 'Usuario (default: git):',
      initial: 'git'
    });

    const identityFile = await prompts({
      type: 'text',
      name: 'value',
      message: 'Ruta de la clave SSH (ej: ~/.ssh/id_rsa):',
      initial: `~/.ssh/${alias.value}_key`,
      validate: (value: string) => {
        const expandedPath = value.replace('~', homedir());
        const sshDir = join(homedir(), SSH_DIR);
        if (!ValidationService.validatePathInBase(expandedPath, sshDir)) {
          return 'La ruta debe estar dentro de ~/.ssh/';
        }
        return true;
      }
    });

    // Verificar si existe el directorio ~/.ssh
    const sshDir = join(homedir(), SSH_DIR);
    await mkdir(sshDir, { recursive: true });

    // Expandir ~ y sanitizar el path
    const expandedIdentityFile = identityFile.value?.replace('~', homedir());
    const resolvedIdentityFile = resolve(expandedIdentityFile);

    // Verificar que está dentro de .ssh
    if (!ValidationService.validatePathInBase(resolvedIdentityFile, sshDir)) {
      OutputService.error("La ruta del archivo debe estar dentro de ~/.ssh/");
      return;
    }

    const host = {
      Host: alias.value,
      HostName: hostname.value,
      User: user.value || 'git',
      IdentityFile: resolvedIdentityFile
    };

    await SSHService.addHost(host);

    OutputService.success("Host agregado correctamente");
    OutputService.info("Alias", host.Host);
    OutputService.info("HostName", host.HostName);
    OutputService.info("IdentityFile", host.IdentityFile);
    OutputService.separator();
    OutputService.muted("Ahora puedes ejecutar 'doppel init' para crear un perfil con este host.");
  }
});
