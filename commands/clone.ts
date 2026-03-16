import { defineCommand, option } from "@bunli/core";
import { z } from "zod";
import { ConfigService } from "../services/config.service.js";
import { SSHService } from "../services/ssh.service.js";
import { GitService } from "../services/git.service.js";
import { OutputService } from "../lib/output.service.js";
import { ProfileSelectionService } from "../lib/profile-selection.service.js";
import { LoggingService } from "../lib/logging.service.js";
import path from "path";

export default defineCommand({
  name: "clone",
  description: "Clona un repositorio usando la identidad SSH correcta",
  options: {
    url: option(z.string(), { description: "URL del repositorio a clonar" }),
    profile: option(z.string().optional(), { description: "ID del perfil a usar (opcional)" })
  },
  handler: async ({ flags }) => {
    await LoggingService.logCommand("clone", { url: flags.url, profile: flags.profile });

    const config = new ConfigService();
    await config.load();

    const url = flags.url;

    // Extraer dominio base de la URL
    const domain = SSHService.extractDomain(url);
    if (!domain) {
      OutputService.error("URL inválida. Debe ser una URL SSH (git@...)");
      await LoggingService.error("Invalid URL provided", null, { url });
      return;
    }

    const baseDomain = SSHService.extractBaseDomain(domain);
    if (!baseDomain) {
      OutputService.error("No se pudo extraer el dominio de la URL");
      await LoggingService.error("Failed to extract base domain", null, { url, domain });
      return;
    }

    await LoggingService.debug("Domain extracted", { url, domain, baseDomain });

    // Usar ProfileSelectionService para seleccionar perfil
    const selectedProfile = await ProfileSelectionService.selectByDomain(
      config,
      domain,
      flags.profile
    );

    if (!selectedProfile) {
      await LoggingService.warn("No profile selected for clone", { domain, requestedProfile: flags.profile });
      return;
    }

    await LoggingService.info("Profile selected for clone", { profileId: selectedProfile.id });

    // Reescribir URL con el alias SSH correcto
    const finalUrl = SSHService.rewriteGitUrl(url, selectedProfile.sshAlias);
    const folderName = path.basename(url.replace('.git', ''));

    OutputService.info("Clonando con identidad", `[${selectedProfile.id}]`);
    OutputService.info("Email", selectedProfile.gitConfig.email);

    // Clonar repositorio
    const success = await GitService.clone(finalUrl, folderName);

    if (!success) {
      OutputService.error("Error al clonar el repositorio");
      await LoggingService.error("Git clone failed", null, { finalUrl, folderName });
      return;
    }

    await LoggingService.info("Repository cloned successfully", { folderName });

    // Configurar identidad local
    if (config.settings.autoConfigGit) {
      await GitService.setLocalIdentity(
        folderName,
        selectedProfile.gitConfig.name,
        selectedProfile.gitConfig.email
      );
      OutputService.success(`Repo listo en './${folderName}'`);
      OutputService.info("Identidad configurada", selectedProfile.gitConfig.email);
      await LoggingService.info("Local identity configured", { folderName, email: selectedProfile.gitConfig.email });
    } else {
      OutputService.success(`Repo clonado en './${folderName}'`);
    }
  }
});
