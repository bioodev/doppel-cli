import { readFile, appendFile } from "fs/promises";
import { homedir } from "os";
import { join } from "path";
import { SSH_DIR, SSH_CONFIG_FILE, SSH_HOSTNAME_INDEX } from "../lib/constants.js";

export interface SSHHost {
  Host: string;
  HostName: string;
  User?: string;
  IdentityFile?: string;
}

export class SSHService {
  private static readonly CONFIG_PATH = join(homedir(), SSH_DIR, SSH_CONFIG_FILE);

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
          const lowerKey = key.toLowerCase();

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
    return match ? match[1] : null;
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
    return match ? match[1] : null;
  }

  /**
   * Agrega un host SSH al archivo de configuración
   * Elimina la lectura innecesaria del archivo
   */
  static async addHost(host: SSHHost): Promise<void> {
    // Construir el bloque del host
    let hostBlock = `\nHost ${host.Host}\n`;
    hostBlock += `    HostName ${host.HostName}\n`;
    if (host.User) hostBlock += `    User ${host.User}\n`;
    if (host.IdentityFile) hostBlock += `    IdentityFile ${host.IdentityFile}\n`;

    await appendFile(this.CONFIG_PATH, hostBlock);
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
