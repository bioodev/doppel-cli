import { $ } from "bun";

// Validación de git config keys - solo permite caracteres alfanuméricos, puntos y guiones
function validateGitConfigKey(key: string): boolean {
  const regex = /^[a-zA-Z0-9._-]+$/;
  return regex.test(key) && key.length > 0 && key.length <= 255;
}

// Validación de nombres y emails - previene caracteres peligrosos
function validateGitValue(value: string): boolean {
  // No permitir caracteres de control o backticks
  const invalidChars = /[\x00-\x1F`]/;
  // Sin guion inicial: git config lo leería como opción
  return !invalidChars.test(value) && !value.startsWith("-");
}

// Validación de URLs SSH - formato estricto
function validateGitUrl(url: string): boolean {
  // URL SSH debe ser: git@host:path
  const sshRegex = /^git@[a-zA-Z0-9.-]+:[a-zA-Z0-9._/-]+\.?git$/;
  return sshRegex.test(url);
}

export class GitService {
  static async getRemoteUrl(cwd: string): Promise<string | null> {
    try {
      const text = await $`git remote get-url origin`.cwd(cwd).quiet().text();
      return text.trim();
    } catch {
      return null;
    }
  }

  static async getLocalConfig(cwd: string, key: string): Promise<string | null> {
    if (!validateGitConfigKey(key)) {
      throw new Error(`Invalid git config key: ${key}`);
    }
    try {
      const text = await $`git config --get ${key}`.cwd(cwd).quiet().text();
      return text.trim();
    } catch {
      return null;
    }
  }

  static async setLocalIdentity(cwd: string, name: string, email: string): Promise<void> {
    if (!validateGitValue(name)) {
      throw new Error(`Invalid name format`);
    }
    if (!validateGitValue(email)) {
      throw new Error(`Invalid email format`);
    }
    await $`git config user.name ${name}`.cwd(cwd).quiet();
    await $`git config user.email ${email}`.cwd(cwd).quiet();
  }

  static async setRemoteUrl(cwd: string, url: string): Promise<void> {
    if (!validateGitUrl(url)) {
      throw new Error(`Invalid git URL format`);
    }
    await $`git remote set-url origin ${url}`.cwd(cwd).quiet();
  }

  static async clone(url: string, folder?: string): Promise<boolean> {
    if (!validateGitUrl(url)) {
      throw new Error(`Invalid git URL format`);
    }
    try {
      const args = ["clone", url];
      if (folder) {
        // Validar nombre de carpeta
        if (folder.includes('..') || folder.includes('/') || folder.includes('\\')) {
          throw new Error(`Invalid folder name`);
        }
        args.push(folder);
      }
      const proc = Bun.spawn(["git", ...args]);
      await proc.exited;
      return proc.exitCode === 0;
    } catch {
      return false;
    }
  }
}
