import { readFile, appendFile, copyFile, chmod, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { homedir } from "os";
import { join } from "path";
import { SSH_DIR, SSH_CONFIG_FILE, SSH_HOSTNAME_INDEX, DIR_PERMISSIONS, FILE_PERMISSIONS } from "../lib/constants.js";

export interface SSHHost {
  Host: string;
  HostName: string;
  User?: string;
  IdentityFile?: string;
}

export class SSHService {
  /**
   * Rutas resueltas en cada uso (no al importar) a partir de $HOME,
   * para que las pruebas puedan apuntar a un HOME temporal.
   */
  static sshDir(): string {
    return join(process.env.HOME || homedir(), SSH_DIR);
  }

  private static get CONFIG_PATH(): string {
    return join(this.sshDir(), SSH_CONFIG_FILE);
  }

  /**
   * Parsea el archivo de configuración SSH
   * Extrae hosts, hostnames, users y archivos de identidad
   */
  static async parseConfig(): Promise<SSHHost[]> {
    try {
      const content = await readFile(this.CONFIG_PATH, "utf-8");
      const lines = content.split("\n");
      const hosts: SSHHost[] = [];
      let currentHost: Partial<SSHHost> | null = null;

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;

        if (trimmed.toLowerCase().startsWith("host ")) {
          // Guardar host anterior si existe
          if (currentHost?.Host) {
            hosts.push(currentHost as SSHHost);
          }
          // Extraer hostname después de "Host "
          // SSH_HOSTNAME_INDEX = 1 explica que extraemos el segundo elemento
          const parts = trimmed.split(/\s+/);
          currentHost = { Host: parts[SSH_HOSTNAME_INDEX] || parts[1] };
        } else if (currentHost) {
          const [key, ...val] = trimmed.split(/\s+/);
          const value = val.join(" ");
          const lowerKey = (key ?? "").toLowerCase();

          if (lowerKey === "hostname") currentHost.HostName = value;
          if (lowerKey === "user") currentHost.User = value;
          if (lowerKey === "identityfile") currentHost.IdentityFile = value;
        }
      }

      // Guardar último host
      if (currentHost?.Host) {
        hosts.push(currentHost as SSHHost);
      }

      return hosts;
    } catch {
      // Retornar array vacío si el archivo no existe o hay error
      return [];
    }
  }

  /**
   * Extrae el alias SSH de una URL git
   * git@github.com-work:user/repo.git -> github.com-work
   */
  static extractDomain(url: string): string | null {
    const match = url.match(/git@(.*?):/);
    return match ? match[1] ?? null : null;
  }

  /**
   * Reescribe una URL git para usar un alias SSH específico
   * git@github.com:user/repo.git -> git@github.com-work:user/repo.git
   */
  static rewriteGitUrl(originalUrl: string, sshAlias: string): string {
    return originalUrl.replace(/git@(.*?):/, `git@${sshAlias}:`);
  }

  /**
   * Extrae el dominio base de un alias SSH
   * github.com-work -> github.com
   */
  static extractBaseDomain(alias: string): string | null {
    const match = alias.match(/([a-z]+\.[a-z]+)/);
    return match ? match[1] ?? null : null;
  }

  /**
   * Agrega un host SSH al archivo de configuración.
   * - Crea ~/.ssh con 0700 y ~/.ssh/config con 0600 si no existen.
   * - Antes de modificar un config existente guarda una copia
   *   (~/.ssh/config.doppel-bak-<timestamp>, 0600) y devuelve su ruta.
   * - Rechaza valores con saltos de línea o espacios que permitirían inyectar directivas.
   * - Rechaza alias que ya existen.
   */
  static async addHost(host: SSHHost): Promise<string | null> {
    const unsafe = /[\s"]/;
    for (const value of [host.Host, host.HostName, host.User ?? ""]) {
      if (unsafe.test(value)) {
        throw new Error(`Invalid SSH config value: ${JSON.stringify(value)}`);
      }
    }
    if (host.IdentityFile && /[\r\n"]/.test(host.IdentityFile)) {
      throw new Error("Invalid IdentityFile path");
    }

    const existing = await this.parseConfig();
    if (existing.some(h => h.Host === host.Host)) {
      throw new Error(`Host '${host.Host}' already exists in ~/.ssh/config`);
    }

    // Construir el bloque del host
    let hostBlock = `\nHost ${host.Host}\n`;
    hostBlock += `    HostName ${host.HostName}\n`;
    if (host.User) hostBlock += `    User ${host.User}\n`;
    if (host.IdentityFile) {
      const file = /\s/.test(host.IdentityFile) ? `"${host.IdentityFile}"` : host.IdentityFile;
      hostBlock += `    IdentityFile ${file}\n`;
    }

    await mkdir(this.sshDir(), { recursive: true, mode: DIR_PERMISSIONS });

    let backupPath: string | null = null;
    if (existsSync(this.CONFIG_PATH)) {
      backupPath = `${this.CONFIG_PATH}.doppel-bak-${new Date().toISOString().replace(/[:.]/g, "-")}`;
      await copyFile(this.CONFIG_PATH, backupPath);
      await chmod(backupPath, FILE_PERMISSIONS);
    }

    await appendFile(this.CONFIG_PATH, hostBlock, { mode: FILE_PERMISSIONS });
    return backupPath;
  }

  /**
   * Obtiene el contenido crudo del archivo de configuración SSH
   */
  static async getConfigContent(): Promise<string> {
    try {
      return await readFile(this.CONFIG_PATH, "utf-8");
    } catch {
      return "";
    }
  }
}
