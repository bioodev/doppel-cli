import { defineCommand } from "@bunli/core";
import { GitService } from "../services/git.service.js";
import { SSHService } from "../services/ssh.service.js";
import { ConfigService } from "../services/config.service.js";
import { OutputService } from "../lib/output.service.js";
import { ProfileSelectionService } from "../lib/profile-selection.service.js";
import { t } from "../lib/i18n.js";

export default defineCommand({
  name: "status",
  description: "Verifica el estado de la identidad actual",
  handler: async () => {
    const config = new ConfigService();
    await config.load();

    const cwd = process.cwd();

    if (!(await ProfileSelectionService.ensureGitRepository(cwd))) {
      return;
    }

    const remoteUrl = await GitService.getRemoteUrl(cwd);
    if (!remoteUrl) return;

    const domain = SSHService.extractDomain(remoteUrl);
    const profile = config.findByAliasOrDomain(domain || "");
    const localEmail = await GitService.getLocalConfig(cwd, "user.email");

    OutputService.section("🔎", t("STATUS_SECTION"));
    OutputService.info(t("LABEL_REMOTE"), remoteUrl);

    if (!profile) {
      OutputService.warning(t("STATUS_NOT_MANAGED"));
      return;
    }

    OutputService.info(t("LABEL_PROFILE"), `${profile.id} (${profile.gitConfig.email})`);

    if (localEmail === profile.gitConfig.email) {
      OutputService.success(t("STATUS_SYNCHRONIZED"));
      OutputService.muted(t("STATUS_SYNC_NOTE"));
    } else {
      OutputService.error(t("STATUS_DESYNCHRONIZED"));
      OutputService.info(t("LABEL_REMOTE"), profile.gitConfig.email);
      OutputService.info(t("LABEL_LOCAL"), localEmail || t("STATUS_NOT_CONFIGURED"));
    }
  }
});
