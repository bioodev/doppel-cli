import { defineCommand } from "@bunli/core";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "../lib/output.service.js";
import { readdir, stat } from "fs/promises";
import { join } from "path";
import { homedir } from "os";
import { existsSync } from "fs";
import chalk from "chalk";

export default defineCommand({
  name: "audit",
  description: "Revisa la seguridad de tu configuración SSH",
  handler: async () => {
    OutputService.section("🔒", "Auditoría de Seguridad SSH");

    const sshDir = join(homedir(), ".ssh");
    let issues = 0;
    let warnings = 0;

    // 1. Verificar permisos del directorio ~/.ssh
    console.log(chalk.bold("1. Permisos del directorio ~/.ssh"));
    try {
      const sshStat = await stat(sshDir);
      const mode = (sshStat.mode & parseInt('777', 8)).toString(8);
      if (mode !== '700' && mode !== '755') {
        OutputService.error(`Permisos incorrectos: ${mode} (debería ser 700)`);
        issues++;
      } else {
        OutputService.success(`Permisos correctos: ${mode}`);
      }
    } catch {
      OutputService.warning("No se pudo verificar el directorio ~/.ssh");
      warnings++;
    }

    // 2. Verificar permisos de archivos de clave
    console.log(chalk.bold("\n2. Permisos de archivos de clave"));
    try {
      const files = await readdir(sshDir);
      const keyFiles = files.filter(f =>
        (f.includes('id_rsa') || f.includes('id_ed25519') || f.includes('.pem')) && !f.endsWith('.pub')
      );

      for (const file of keyFiles) {
        const filePath = join(sshDir, file);
        try {
          const fileStat = await stat(filePath);
          const mode = (fileStat.mode & parseInt('777', 8)).toString(8);
          if (mode !== '600' && mode !== '400') {
            OutputService.error(`${file}: ${mode} (debería ser 600)`);
            issues++;
          } else {
            OutputService.success(`${file}: ${mode}`);
          }
        } catch {
          OutputService.muted(`- ${file}: no se pudo verificar`);
        }
      }

      if (keyFiles.length === 0) {
        OutputService.muted("No se encontraron archivos de clave");
      }
    } catch {
      OutputService.warning("No se pudo listar el directorio ~/.ssh");
      warnings++;
    }

    // 3. Verificar hosts sin configurar
    console.log(chalk.bold("\n3. Hosts SSH configurados"));
    const hosts = await SSHService.parseConfig();
    if (hosts.length === 0) {
      OutputService.warning("No hay hosts configurados en ~/.ssh/config");
      warnings++;
    } else {
      OutputService.success(`${hosts.length} host${hosts.length !== 1 ? 's' : ''} configurado${hosts.length !== 1 ? 's' : ''}`);

      // Verificar hosts sin IdentityFile
      const withoutKey = hosts.filter(h => !h.IdentityFile);
      if (withoutKey.length > 0) {
        OutputService.warning(`${withoutKey.length} host${withoutKey.length !== 1 ? 's' : ''} sin IdentityFile explícito`);
        withoutKey.forEach(h => OutputService.muted(`   - ${h.Host}`));
        warnings++;
      }
    }

    // 4. Verificar agentes SSH
    console.log(chalk.bold("\n4. Agente SSH"));
    const hasAuthSock = process.env.SSH_AUTH_SOCK;
    if (hasAuthSock) {
      OutputService.success("SSH_AUTH_SOCK configurado");
    } else {
      OutputService.warning("SSH_AUTH_SOCK no configurado (ssh-agent no está ejecutándose)");
      warnings++;
    }

    // Resumen
    console.log(chalk.bold("\n📊 Resumen"));
    if (issues === 0 && warnings === 0) {
      OutputService.success("Todo parece estar en orden");
    } else {
      if (issues > 0) {
        OutputService.error(`${issues} problema${issues !== 1 ? 's' : ''} encontrado${issues !== 1 ? 's' : ''}`);
      }
      if (warnings > 0) {
        OutputService.warning(`${warnings} advertencia${warnings !== 1 ? 's' : ''}`);
      }
    }

    console.log();
  }
});
