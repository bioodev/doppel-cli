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
  NOT_GIT_REPO: "No estás en un repositorio git.",
  INVALID_HOSTNAME: "Hostname inválido. Solo usa alfanuméricos, puntos y guiones.",
  INVALID_ALIAS: "Alias inválido. Solo usa alfanuméricos, guiones y guiones bajos.",
  INVALID_PATH: "La ruta debe estar dentro de ~/.ssh/",
  INVALID_GIT_URL: "URL git inválida. Debe ser formato SSH: git@host:path",
  CONFIG_LOAD_FAILED: "Error al cargar configuración",
  CONFIG_NOT_FOUND: "Configuración no encontrada. Ejecuta 'doppel init' primero.",
} as const;
