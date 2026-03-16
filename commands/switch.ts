import { defineCommand, option } from "@bunli/core";
import { z } from "zod";
import { ConfigService } from "../services/config.service.js";
import { SSHService } from "../services/ssh.service.js";
import { GitService } from "../services/git.service.js";
import { OutputService } from "../lib/output.service.js";
import { ProfileSelectionService } from "../lib/profile-selection.service.js";
import { t } from "../lib/i18n.js";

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

    if (!(await ProfileSelectionService.ensureGitRepository(cwd))) {
      return;
    }

    OutputService.section("🔄", t("SWITCH_SECTION"));

    let selectedProfile = flags.profile ? config.findById(flags.profile) : null;

    if (!selectedProfile) {
      selectedProfile = await ProfileSelectionService.selectManually(config);
      if (!selectedProfile) return;
    }

    const remoteUrl = await GitService.getRemoteUrl(cwd);
    if (!remoteUrl) return;

    await ProfileSelectionService.configureGitIdentity(cwd, remoteUrl, selectedProfile);

    OutputService.success(t("SWITCH_SUCCESS"));
    OutputService.info(t("LABEL_NEW_PROFILE"), selectedProfile.id);
    OutputService.info(t("LABEL_EMAIL"), selectedProfile.gitConfig.email);
    OutputService.info(t("LABEL_REMOTE"), SSHService.rewriteGitUrl(remoteUrl, selectedProfile.sshAlias));
  }
});
