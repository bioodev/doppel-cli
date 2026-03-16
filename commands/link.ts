import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { ConfigService } from "../services/config.service.js";
import { SSHService } from "../services/ssh.service.js";
import { GitService } from "../services/git.service.js";
import { OutputService } from "../lib/output.service.js";
import { ProfileSelectionService } from "../lib/profile-selection.service.js";
import { t } from "../lib/i18n.js";

export default defineCommand({
  name: "link",
  description: "Vincula un repositorio existente a un perfil de Doppel",
  handler: async () => {
    const config = new ConfigService();
    await config.load();

    const cwd = process.cwd();

    if (!(await ProfileSelectionService.ensureGitRepository(cwd))) {
      return;
    }

    const existingRemoteUrl = await GitService.getRemoteUrl(cwd);
    if (!existingRemoteUrl) return;

    OutputService.section("🔗", t("LINK_SECTION"));
    OutputService.info(t("LINK_CURRENT_REMOTE"), existingRemoteUrl);

    const changeUrl = await prompts({
      type: 'confirm',
      name: 'value',
      message: t("LINK_CONFIRM_CHANGE"),
      initial: false,
    });

    if (changeUrl.value === undefined) {
      OutputService.warning(t("CANCELLED"));
      return;
    }

    let remoteUrl = existingRemoteUrl;

    if (changeUrl.value) {
      const newUrlInput = await prompts({
        type: 'text',
        name: 'value',
        message: t("LINK_NEW_URL_PROMPT"),
        validate: (v: string) => /^git@[a-zA-Z0-9.-]+:[a-zA-Z0-9._\/-]+\.?git$/.test(v) || t("LINK_NEW_URL_INVALID"),
      });

      if (!newUrlInput.value) {
        OutputService.warning(t("CANCELLED"));
        return;
      }

      remoteUrl = newUrlInput.value;
    }

    const domain = SSHService.extractDomain(remoteUrl);
    if (!domain) {
      OutputService.error(t("LINK_DOMAIN_ERROR"));
      return;
    }

    const selectedProfile = await ProfileSelectionService.selectByDomain(config, domain);
    if (!selectedProfile) return;

    await ProfileSelectionService.configureGitIdentity(cwd, remoteUrl, selectedProfile);

    const newUrl = SSHService.rewriteGitUrl(remoteUrl, selectedProfile.sshAlias);
    OutputService.success(t("LINK_SUCCESS"));
    OutputService.info(t("LABEL_PROFILE"), selectedProfile.id);
    OutputService.info(t("LABEL_EMAIL"), selectedProfile.gitConfig.email);
    OutputService.info(t("LABEL_REMOTE"), newUrl);
  }
});
