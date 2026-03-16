import { defineCommand, option } from "@bunli/core";
import { z } from "zod";
import { ConfigService } from "../services/config.service.js";
import { SSHService } from "../services/ssh.service.js";
import { GitService } from "../services/git.service.js";
import { OutputService } from "../lib/output.service.js";
import { ProfileSelectionService } from "../lib/profile-selection.service.js";
import { ERROR_MESSAGES } from "../lib/constants.js";

export default defineCommand({
  name: "switch",
  description: "Cambia la identidad de un repositorio existente",
  options: {
    profile: option(z.string().optional(), { description: "ID del perfil a usar" })
  },
  handler: async ({ flags }) => {
    const config = new ConfigService();
    await config.load();

    const cwd = process.cwd();

    // Verificar que estamos en un repo git
    if (!(await ProfileSelectionService.ensureGitRepository(cwd))) {
      return;
    }

    OutputService.section("🔄", "Cambiando identidad");

    let selectedProfile = flags.profile ? config.findById(flags.profile) : null;

    if (!selectedProfile) {
      selectedProfile = await ProfileSelectionService.selectManually(config);
      if (!selectedProfile) return;
    }

    // Usar configureGitIdentity para reescribir URL y configurar identidad
    const remoteUrl = await GitService.getRemoteUrl(cwd);
    if (!remoteUrl) return;

    await ProfileSelectionService.configureGitIdentity(cwd, remoteUrl, selectedProfile);

    OutputService.success("Identidad cambiada exitosamente");
    OutputService.info("Nuevo perfil", selectedProfile.id);
    OutputService.info("Email", selectedProfile.gitConfig.email);
    OutputService.info("Remote", SSHService.rewriteGitUrl(remoteUrl, selectedProfile.sshAlias));
  }
});
