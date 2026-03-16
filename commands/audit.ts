import { defineCommand } from "@bunli/core";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "../lib/output.service.js";
import { t, tf, tp } from "../lib/i18n.js";
import { readdir, stat } from "fs/promises";
import { join } from "path";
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

    // 1. Verificar permisos del directorio ~/.ssh
    console.log(chalk.bold(t("AUDIT_SECTION_DIR")));
    try {
      const sshStat = await stat(sshDir);
      const mode = (sshStat.mode & parseInt('777', 8)).toString(8);
      if (mode !== '700' && mode !== '755') {
        OutputService.error(tf("AUDIT_DIR_PERMS_BAD", { mode }));
        issues++;
      } else {
        OutputService.success(tf("AUDIT_DIR_PERMS_GOOD", { mode }));
      }
    } catch {
      OutputService.warning(t("AUDIT_DIR_PERMS_FAILED"));
      warnings++;
    }

    // 2. Verificar permisos de archivos de clave
    console.log(chalk.bold("\n" + t("AUDIT_SECTION_KEYS")));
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
            OutputService.error(tf("AUDIT_KEY_PERMS_BAD", { file, mode }));
            issues++;
          } else {
            OutputService.success(tf("AUDIT_KEY_PERMS_GOOD", { file, mode }));
          }
        } catch {
          OutputService.muted(tf("AUDIT_KEY_PERMS_FAILED", { file }));
        }
      }

      if (keyFiles.length === 0) {
        OutputService.muted(t("AUDIT_KEY_NONE_FOUND"));
      }
    } catch {
      OutputService.warning(t("AUDIT_KEY_DIR_FAILED"));
      warnings++;
    }

    // 3. Verificar hosts sin configurar
    console.log(chalk.bold("\n" + t("AUDIT_SECTION_HOSTS")));
    const hosts = await SSHService.parseConfig();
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
