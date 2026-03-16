import { defineCommand } from "@bunli/core";
import { GitService } from "../services/git.service.js";
import { SSHService } from "../services/ssh.service.js";
import { ConfigService } from "../services/config.service.js";
import { OutputService } from "../lib/output.service.js";
import { ProfileSelectionService } from "../lib/profile-selection.service.js";

export default defineCommand({
  name: "status",
  description: "Verifica el estado de la identidad actual",
  handler: async () => {
    const config = new ConfigService();
    await config.load();

    const cwd = process.cwd();

    // Verificar que estamos en un repo git
    if (!(await ProfileSelectionService.ensureGitRepository(cwd))) {
      return;
    }

    const remoteUrl = await GitService.getRemoteUrl(cwd);
    if (!remoteUrl) return;

    const domain = SSHService.extractDomain(remoteUrl);
    const profile = config.findByAliasOrDomain(domain || "");
    const localEmail = await GitService.getLocalConfig(cwd, "user.email");

    OutputService.section("🔎", "Estado del Repositorio");
    OutputService.info("Remote", remoteUrl);

    if (!profile) {
      OutputService.warning("Este repositorio no está gestionado por doppel.");
      return;
    }

    OutputService.info("Perfil", `${profile.id} (${profile.gitConfig.email})`);

    if (localEmail === profile.gitConfig.email) {
      OutputService.success("SINCRONIZADO");
      OutputService.muted("Tu git local y tu remote usan la misma identidad.");
    } else {
      OutputService.error("DESINCRONIZADO");
      OutputService.info("Remote", profile.gitConfig.email);
      OutputService.info("Local", localEmail || "(no configurado)");
    }
  }
});
