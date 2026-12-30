import { defineCommand } from "@bunli/core";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "../lib/output.service.js";
import { t, tf, tp } from "../lib/i18n.js";
import { readdir, stat } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import { homedir } from "os";
import chalk from "chalk";

export default defineCommand({
  name: "audit",
  description: "Revisa la seguridad de tu configuración SSH",
  handler: async () => {
    OutputService.section("🔒", t("AUDIT_SECTION"));

    const sshDir = join(homedir(), ".ssh");
    let issues = 0;
    let warnings = 0;

    const hosts = await SSHService.parseConfig();

    // 1. Verificar permisos del directorio ~/.ssh
    //    700 es lo recomendado; sin escritura para grupo/otros ssh lo acepta (aviso);
    //    con escritura para grupo/otros es un problema.
    console.log(chalk.bold(t("AUDIT_SECTION_DIR")));
    try {
      const sshStat = await stat(sshDir);
      const perms = sshStat.mode & 0o777;
      const mode = perms.toString(8);
      if (perms & 0o022) {
        OutputService.error(tf("AUDIT_DIR_PERMS_BAD", { mode }));
        issues++;
      } else if (perms !== 0o700) {
        OutputService.warning(tf("AUDIT_DIR_PERMS_LAX", { mode }));
        warnings++;
      } else {
        OutputService.success(tf("AUDIT_DIR_PERMS_GOOD", { mode }));
      }
    } catch {
      OutputService.warning(t("AUDIT_DIR_PERMS_FAILED"));
      warnings++;
    }

    // ~/.ssh/config no debe ser escribible por grupo/otros (ssh lo rechaza)
    try {
      const cfgPerms = (await stat(join(sshDir, "config"))).mode & 0o777;
      const mode = cfgPerms.toString(8);
      if (cfgPerms & 0o022) {
        OutputService.error(tf("AUDIT_CONFIG_PERMS_BAD", { mode }));
        issues++;
      } else {
        OutputService.success(tf("AUDIT_CONFIG_PERMS_GOOD", { mode }));
      }
    } catch {
      // Sin ~/.ssh/config: se reporta en la sección de hosts
    }

    // 2. Verificar permisos de archivos de clave privada.
    //    Se revisan los nombres típicos y además cada IdentityFile de ~/.ssh/config.
    //    Solo se leen metadatos (stat): nunca el contenido de las claves.
    console.log(chalk.bold("\n" + t("AUDIT_SECTION_KEYS")));
    try {
      const keyPaths = new Set<string>();
      const files = await readdir(sshDir);
      files
        .filter(f =>
          (f.includes('id_rsa') || f.includes('id_ed25519') || f.includes('id_ecdsa') || f.endsWith('.pem')) &&
          !f.endsWith('.pub')
        )
        .forEach(f => keyPaths.add(join(sshDir, f)));

      for (const h of hosts) {
        if (!h.IdentityFile) continue;
        const raw = h.IdentityFile.replace(/^"|"$/g, "");
        const expanded = raw === "~" || raw.startsWith("~/") ? homedir() + raw.slice(1) : raw;
        if (!expanded.endsWith(".pub") && existsSync(expanded)) keyPaths.add(expanded);
      }

      for (const filePath of keyPaths) {
        const file = filePath.startsWith(sshDir + "/") ? filePath.slice(sshDir.length + 1) : filePath;
        try {
          const perms = (await stat(filePath)).mode & 0o777;
          const mode = perms.toString(8);
          if (perms & 0o077) {
            OutputService.error(tf("AUDIT_KEY_PERMS_BAD", { file, mode }));
            issues++;
          } else {
            OutputService.success(tf("AUDIT_KEY_PERMS_GOOD", { file, mode }));
          }
        } catch {
          OutputService.muted(tf("AUDIT_KEY_PERMS_FAILED", { file }));
        }
      }

      if (keyPaths.size === 0) {
        OutputService.muted(t("AUDIT_KEY_NONE_FOUND"));
      }
    } catch {
      OutputService.warning(t("AUDIT_KEY_DIR_FAILED"));
      warnings++;
    }

    // 3. Verificar hosts sin configurar
    console.log(chalk.bold("\n" + t("AUDIT_SECTION_HOSTS")));
    if (hosts.length === 0) {
      OutputService.warning(t("AUDIT_HOSTS_NONE"));
      warnings++;
    } else {
      OutputService.success(tp("AUDIT_HOSTS_CONFIGURED", hosts.length));

      const withoutKey = hosts.filter(h => !h.IdentityFile);
      if (withoutKey.length > 0) {
        OutputService.warning(tp("AUDIT_HOSTS_WITHOUT_KEY", withoutKey.length));
        withoutKey.forEach(h => OutputService.muted(`   - ${h.Host}`));
        warnings++;
      }
    }

    // 4. Verificar agentes SSH
    console.log(chalk.bold("\n" + t("AUDIT_SECTION_AGENT")));
    const hasAuthSock = process.env.SSH_AUTH_SOCK;
    if (hasAuthSock) {
      OutputService.success(t("AUDIT_AGENT_OK"));
    } else {
      OutputService.warning(t("AUDIT_AGENT_MISSING"));
      warnings++;
    }

    // Resumen
    console.log(chalk.bold("\n" + t("AUDIT_SECTION_SUMMARY")));
    if (issues === 0 && warnings === 0) {
      OutputService.success(t("AUDIT_ALL_OK"));
    } else {
      if (issues > 0) {
        OutputService.error(tp("AUDIT_ISSUES", issues));
      }
      if (warnings > 0) {
        OutputService.warning(tp("AUDIT_WARNINGS", warnings));
      }
    }

    console.log();
  }
});
