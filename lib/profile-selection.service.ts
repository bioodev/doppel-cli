import prompts from "prompts";
import { ConfigService } from "../services/config.service.js";
import type { Profile } from "../models/profile.model.js";
import { SSHService } from "../services/ssh.service.js";
import { OutputService } from "./output.service.js";
import { ERROR_MESSAGES } from "./constants.js";
import { t, tf } from "./i18n.js";

export class ProfileSelectionService {
  /**
   * Selecciona un perfil por dominio, preguntando al usuario si hay múltiples opciones
   */
  static async selectByDomain(
    config: ConfigService,
    domain: string,
    manualProfileId?: string
  ): Promise<Profile | null> {
    // Si se especificó un perfil manualmente, intentar usarlo
    if (manualProfileId) {
      const profile = config.findById(manualProfileId);
      if (profile) return profile;
      OutputService.error("Perfil no encontrado");
      return null;
    }

    // Buscar todos los perfiles que coinciden con el dominio
    const baseDomain = SSHService.extractBaseDomain(domain);
    const candidates = baseDomain
      ? config.findAllByDomain(baseDomain)
      : config.getProfiles();

    if (candidates.length === 0) {
      OutputService.error(tf("PROFILE_NONE_FOR_DOMAIN", { domain: baseDomain || t("PROFILE_THIS_DOMAIN") }));
      OutputService.muted(t("PROFILE_RUN_INIT"));
      return null;
    }

    if (candidates.length === 1) {
      return candidates[0] ?? null;
    }

    // Múltiples perfiles - preguntar al usuario
    const choice = await prompts({
      type: 'select',
      name: 'value',
      message: t("PROFILE_MULTIPLE_SELECT"),
      choices: candidates.map((p) => ({
        title: `${p.id} (${p.gitConfig.email})`,
        value: p.id
      }))
    });

    if (!choice.value) {
      OutputService.warning(t("CANCELLED"));
      return null;
    }

    return candidates.find((c) => c.id === choice.value) || null;
  }

  /**
   * Selecciona un perfil manualmente de la lista completa
   */
  static async selectManually(
    config: ConfigService,
    message: string = t("PROFILE_SELECT_IDENTITY")
  ): Promise<Profile | null> {
    const profiles = config.getProfiles();

    if (profiles.length === 0) {
      OutputService.error(t("PROFILE_NONE_CONFIGURED"));
      return null;
    }

    const choice = await prompts({
      type: 'select',
      name: 'value',
      message,
      choices: profiles.map((p) => ({
        title: `${p.id} (${p.gitConfig.email})`,
        value: p.id
      }))
    });

    if (!choice.value) {
      OutputService.warning(t("CANCELLED"));
      return null;
    }

    return profiles.find((p) => p.id === choice.value) || null;
  }

  /**
   * Configura la identidad git de un repositorio
   * Combina setRemoteUrl y setLocalIdentity
   */
  static async configureGitIdentity(
    cwd: string,
    remoteUrl: string,
    profile: Profile
  ): Promise<void> {
    const { GitService } = await import("../services/git.service.js");
    const newUrl = SSHService.rewriteGitUrl(remoteUrl, profile.sshAlias);

    await GitService.setRemoteUrl(cwd, newUrl);
    await GitService.setLocalIdentity(cwd, profile.gitConfig.name, profile.gitConfig.email);
  }

  /**
   * Verifica que el directorio actual es un repositorio git
   */
  static async ensureGitRepository(cwd: string): Promise<boolean> {
    const { GitService } = await import("../services/git.service.js");
    const remoteUrl = await GitService.getRemoteUrl(cwd);

    if (!remoteUrl) {
      OutputService.warning(ERROR_MESSAGES.NOT_GIT_REPO);
      return false;
    }

    return true;
  }
}
