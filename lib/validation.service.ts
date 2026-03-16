import { MAX_HOSTNAME_LENGTH, MAX_KEY_LENGTH, MAX_PROFILE_ID_LENGTH } from "./constants.js";

export class ValidationService {
  /**
   * Valida un hostname (SSH, git hosting, etc.)
   * Solo permite alfanuméricos, puntos y guiones
   */
  static validateHostname(hostname: string): boolean {
    const regex = /^[a-zA-Z0-9.-]+$/;
    return (
      regex.test(hostname) &&
      hostname.length > 0 &&
      hostname.length <= MAX_HOSTNAME_LENGTH
    );
  }

  /**
   * Valida un alias de host SSH
   * No permite espacios ni caracteres especiales peligrosos
   */
  static validateSSHAlias(alias: string): boolean {
    if (alias.includes(' ') || alias.includes('\t') || alias.includes('\n')) {
      return false;
    }
    const regex = /^[a-zA-Z0-9._-]+$/;
    return (
      regex.test(alias) &&
      alias.length > 0 &&
      alias.length <= MAX_HOSTNAME_LENGTH
    );
  }

  /**
   * Valida que un valor de git no tenga caracteres peligrosos
   */
  static validateGitValue(value: string): boolean {
    // No permitir caracteres de control o backticks
    const invalidChars = /[\x00-\x1F`]/;
    return !invalidChars.test(value);
  }

  /**
   * Valida una clave de configuración git
   */
  static validateGitConfigKey(key: string): boolean {
    const regex = /^[a-zA-Z0-9._-]+$/;
    return (
      regex.test(key) &&
      key.length > 0 &&
      key.length <= MAX_KEY_LENGTH
    );
  }

  /**
   * Valida una URL SSH de git
   * Formato: git@host:path
   */
  static validateGitUrl(url: string): boolean {
    // URL SSH debe ser: git@host:path/repo.git
    const sshRegex = /^git@[a-zA-Z0-9.-]+:[a-zA-Z0-9._/-]+\.?git$/;
    return sshRegex.test(url);
  }

  /**
   * Valida un número de puerto
   */
  static validatePort(port: number): boolean {
    return port > 0 && port < 65536;
  }

  /**
   * Valida un nombre de archivo de clave SSH
   * Previene path traversal
   */
  static validateKeyFilename(filename: string): boolean {
    // No permitir path traversal ni caracteres peligrosos
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return false;
    }
    // Solo permitir alfanuméricos, guiones, puntos y guiones bajos
    const regex = /^[a-zA-Z0-9_.-]+$/;
    return regex.test(filename) && filename.length > 0 && filename.length < 255;
  }

  /**
   * Valida que una ruta esté dentro de un directorio base
   * Previene path traversal
   */
  static validatePathInBase(path: string, baseDir: string): boolean {
    const { resolve } = require("path");
    const resolvedPath = resolve(path);
    const resolvedBase = resolve(baseDir);
    return resolvedPath.startsWith(resolvedBase);
  }

  /**
   * Valida un ID de perfil
   */
  static validateProfileId(id: string): boolean {
    const regex = /^[a-zA-Z0-9_-]+$/;
    return regex.test(id) && id.length > 0 && id.length <= MAX_PROFILE_ID_LENGTH;
  }
}
