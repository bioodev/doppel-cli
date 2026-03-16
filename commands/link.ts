import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { ConfigService } from "../services/config.service.js";
import { SSHService } from "../services/ssh.service.js";
import { GitService } from "../services/git.service.js";
import { OutputService } from "../lib/output.service.js";
import { ProfileSelectionService } from "../lib/profile-selection.service.js";

export default defineCommand({
  name: "link",
  description: "Vincula un repositorio existente a un perfil de Doppel",
  handler: async () => {
    const config = new ConfigService();
    await config.load();

    const cwd = process.cwd();

    // Verificar que estamos en un repo git
    if (!(await ProfileSelectionService.ensureGitRepository(cwd))) {
      return;
    }

    const existingRemoteUrl = await GitService.getRemoteUrl(cwd);
    if (!existingRemoteUrl) return;

    OutputService.section("🔗", "Vinculando repositorio a perfil");
    OutputService.info("Remote actual", existingRemoteUrl);

    // Preguntar si quiere cambiar la URL base
    const changeUrl = await prompts({
      type: 'confirm',
      name: 'value',
      message: '¿Quieres cambiar la URL del remote?',
      initial: false,
    });

    if (changeUrl.value === undefined) {
      OutputService.warning("Cancelado");
      return;
    }

    let remoteUrl = existingRemoteUrl;

    if (changeUrl.value) {
      const newUrlInput = await prompts({
        type: 'text',
        name: 'value',
        message: 'Nueva URL del remote (git@host:usuario/repo.git):',
        validate: (v: string) => /^git@[a-zA-Z0-9.-]+:[a-zA-Z0-9._\/-]+\.?git$/.test(v) || 'URL inválida. Formato esperado: git@host:usuario/repo.git',
      });

      if (!newUrlInput.value) {
        OutputService.warning("Cancelado");
        return;
      }

      remoteUrl = newUrlInput.value;
    }

    // Extraer dominio y seleccionar perfil
    const domain = SSHService.extractDomain(remoteUrl);
    if (!domain) {
      OutputService.error("No se pudo extraer el dominio del remote.");
      return;
    }

    const baseDomain = SSHService.extractBaseDomain(domain);
    const selectedProfile = await ProfileSelectionService.selectByDomain(config, domain);
    if (!selectedProfile) return;

    // Usar configureGitIdentity para reescribir URL y configurar identidad
    await ProfileSelectionService.configureGitIdentity(cwd, remoteUrl, selectedProfile);

    const newUrl = SSHService.rewriteGitUrl(remoteUrl, selectedProfile.sshAlias);
    OutputService.success("Repositorio vinculado correctamente");
    OutputService.info("Perfil", selectedProfile.id);
    OutputService.info("Email", selectedProfile.gitConfig.email);
    OutputService.info("Remote", newUrl);
  }
});
