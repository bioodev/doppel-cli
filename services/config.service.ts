import { readFile, writeFile, mkdir, chmod } from "fs/promises";
import { homedir } from "os";
import { join } from "path";
import { AppConfigSchema, Profile } from "../models/profile.model.js";
import { CONFIG_DIR, CONFIG_FILE, DIR_PERMISSIONS, FILE_PERMISSIONS, CONFIG_VERSION } from "../lib/constants.js";
import { LoggingService } from "../lib/logging.service.js";

const CONFIG_DIR_PATH = join(homedir(), CONFIG_DIR);
const CONFIG_FILE_PATH = join(CONFIG_DIR_PATH, CONFIG_FILE);

export class ConfigService {
  private cachedConfig: AppConfig | null = null;
  private cacheTimestamp: number = 0;
  private readonly CACHE_TTL = 1000; // 1 segundo

  /**
   * Carga la configuración desde archivo
   * Usa cache para evitar lecturas repetidas del mismo archivo
   */
  async load(): Promise<void> {
    const now = Date.now();

    // Usar caché si es reciente (menos de 1 segundo)
    if (this.cachedConfig && (now - this.cacheTimestamp) < this.CACHE_TTL) {
      return;
    }

    try {
      const raw = await readFile(CONFIG_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      this.cachedConfig = AppConfigSchema.parse(parsed);
      this.cacheTimestamp = now;
      await LoggingService.debug("Config loaded", { profileCount: this.cachedConfig.profiles.length });
    } catch (error) {
      await LoggingService.error("Failed to load config, creating default", error);
      // Si no existe o hay error, crear config por defecto
      this.cachedConfig = {
        version: CONFIG_VERSION,
        profiles: [],
        settings: { autoConfigGit: true }
      };
      await this.save();
    }
  }

  /**
   * Guarda la configuración a archivo
   * Invalida el cache después de guardar
   */
  async save(): Promise<void> {
    if (!this.cachedConfig) {
      const error = new Error("Cannot save: config not loaded");
      await LoggingService.error("Save failed: config not loaded", error);
      throw error;
    }

    try {
      // Crear directorio con permisos seguros
      await mkdir(CONFIG_DIR_PATH, { recursive: true, mode: DIR_PERMISSIONS });

      // Escribir archivo con permisos seguros
      await writeFile(
        CONFIG_FILE_PATH,
        JSON.stringify(this.cachedConfig, null, 2),
        { mode: FILE_PERMISSIONS }
      );

      this.cacheTimestamp = Date.now();
      await LoggingService.debug("Config saved", { profileCount: this.cachedConfig.profiles.length });
    } catch (error) {
      await LoggingService.error("Failed to save config", error);
      throw error;
    }
  }

  getProfiles(): Profile[] {
    return this.cachedConfig?.profiles ?? [];
  }

  findById(id: string): Profile | undefined {
    return this.cachedConfig?.profiles.find(p => p.id === id);
  }

  findByAlias(alias: string): Profile | undefined {
    return this.cachedConfig?.profiles.find(p => p.sshAlias === alias);
  }

  /**
   * Busca perfil por alias SSH o dominio
   * Unifica la lógica de findByDomain y findByAlias
   */
  findByAliasOrDomain(aliasOrDomain: string): Profile | undefined {
    return this.cachedConfig?.profiles.find(p =>
      p.sshAlias === aliasOrDomain ||
      p.matchDomains?.includes(aliasOrDomain) ||
      p.sshAlias.includes(aliasOrDomain)
    );
  }

  /**
   * Busca todos los perfiles que coinciden con un dominio
   */
  findAllByDomain(domain: string): Profile[] {
    if (!this.cachedConfig) return [];

    return this.cachedConfig.profiles.filter(p =>
      p.matchDomains?.includes(domain) ||
      p.sshAlias.includes(domain)
    );
  }

  async addProfile(profile: Profile): Promise<void> {
    if (!this.cachedConfig) {
      await this.load();
    }
    this.cachedConfig.profiles.push(profile);
    await this.save();
  }

  /**
   * Limpia el cache (útil después de cambios externos)
   */
  clearCache(): void {
    this.cachedConfig = null;
    this.cacheTimestamp = 0;
  }
}
