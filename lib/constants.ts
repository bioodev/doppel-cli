import { t } from "./i18n.js";

// Constantes del sistema
export const CONFIG_VERSION = "3.0" as const;

export const CONFIG_DIR = ".doppel" as const;
export const CONFIG_FILE = "config.json" as const;
export const SSH_DIR = ".ssh" as const;
export const SSH_CONFIG_FILE = "config" as const;

// Permisos de archivos con explicaciones
/**
 * Permisos para directorio: solo usuario puede leer/escribir/ejecutar
 * 0o700 = rwx------ (solo propietario)
 */
export const DIR_PERMISSIONS = 0o700;

/**
 * Permisos para archivos sensibles: solo usuario puede leer/escribir
 * 0o600 = rw------- (solo propietario)
 */
export const FILE_PERMISSIONS = 0o600;

// Límites y constantes de validación
export const MAX_HOSTNAME_LENGTH = 253;
export const MAX_KEY_LENGTH = 255;
export const MAX_PROFILE_ID_LENGTH = 50;

// Nombres magicos con explicación
/**
 * Índice en array dividido por espacios para extraer el hostname
 * después de "Host " en archivos de configuración SSH
 */
export const SSH_HOSTNAME_INDEX = 1;

// Mensajes de error comunes
export const ERROR_MESSAGES = {
  get NOT_GIT_REPO()      { return t("ERROR_NOT_GIT_REPO"); },
  get INVALID_HOSTNAME()  { return t("ERROR_INVALID_HOSTNAME"); },
  get INVALID_ALIAS()     { return t("ERROR_INVALID_ALIAS"); },
  get INVALID_PATH()      { return t("ERROR_INVALID_PATH"); },
  get INVALID_GIT_URL()   { return t("ERROR_INVALID_GIT_URL"); },
  get CONFIG_LOAD_FAILED(){ return t("ERROR_CONFIG_LOAD_FAILED"); },
  get CONFIG_NOT_FOUND()  { return t("ERROR_CONFIG_NOT_FOUND"); },
};
