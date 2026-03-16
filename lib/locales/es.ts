import type { Locale } from "./en.js";

const es = {
  // Shared
  CANCELLED: "Cancelado",

  // Labels
  LABEL_PROFILE: "Perfil",
  LABEL_EMAIL: "Email",
  LABEL_REMOTE: "Remote",
  LABEL_LOCAL: "Local",
  LABEL_FILE: "Archivo",
  LABEL_ALIAS: "Alias",
  LABEL_HOSTNAME: "HostName",
  LABEL_IDENTITY_FILE: "IdentityFile",
  LABEL_NEW_PROFILE: "Nuevo perfil",
  LABEL_IDENTITY_CONFIGURED: "Identidad configurada",
  LABEL_FOLLOW_MODE: "Modo follow",

  // Errors (constants.ts ERROR_MESSAGES)
  ERROR_NOT_GIT_REPO: "No estás en un repositorio git.",
  ERROR_INVALID_HOSTNAME: "Hostname inválido. Solo usa alfanuméricos, puntos y guiones.",
  ERROR_INVALID_ALIAS: "Alias inválido. Solo usa alfanuméricos, guiones y guiones bajos.",
  ERROR_INVALID_PATH: "La ruta debe estar dentro de ~/.ssh/",
  ERROR_INVALID_GIT_URL: "URL git inválida. Debe ser formato SSH: git@host:path",
  ERROR_CONFIG_LOAD_FAILED: "Error al cargar configuración",
  ERROR_CONFIG_NOT_FOUND: "Configuración no encontrada. Ejecuta 'doppel init' primero.",

  // Profile selection
  PROFILE_NONE_FOR_DOMAIN: "No hay perfiles configurados para {domain}",
  PROFILE_THIS_DOMAIN: "este dominio",
  PROFILE_RUN_INIT: "Ejecuta 'doppel init' para crear perfiles primero.",
  PROFILE_MULTIPLE_SELECT: "Múltiples identidades detectadas. Elige una:",
  PROFILE_NONE_CONFIGURED: "No hay perfiles configurados.",
  PROFILE_SELECT_IDENTITY: "¿A qué identidad quieres cambiar?",
  PROFILE_NOT_FOUND: "Perfil no encontrado",

  // Status
  STATUS_SECTION: "Estado del Repositorio",
  STATUS_NOT_MANAGED: "Este repositorio no está gestionado por doppel.",
  STATUS_SYNCHRONIZED: "SINCRONIZADO",
  STATUS_SYNC_NOTE: "Tu git local y tu remote usan la misma identidad.",
  STATUS_DESYNCHRONIZED: "DESINCRONIZADO",
  STATUS_NOT_CONFIGURED: "(no configurado)",

  // Init
  INIT_SEARCHING: "Buscando hosts en ~/.ssh/config...",
  INIT_NO_COMPATIBLE: "No se encontraron hosts compatibles.",
  INIT_CONFIRM_HOST: "¿Configurar perfil para '{host}'?",
  INIT_PROMPT_EMAIL: "Email de Git:",
  INIT_PROMPT_NAME: "Nombre de Git:",
  INIT_PROMPT_ID: "ID corto (ej: work):",
  INIT_PROFILE_SAVED: "Perfil '{id}' guardado.",
  INIT_CONFIG_SAVED: "Configuración guardada en ~/.doppel/config.json",

  // Switch
  SWITCH_SECTION: "Cambiando identidad",
  SWITCH_SUCCESS: "Identidad cambiada exitosamente",

  // Clone
  CLONE_INVALID_URL: "URL inválida. Debe ser una URL SSH (git@...)",
  CLONE_DOMAIN_EXTRACT_FAILED: "No se pudo extraer el dominio de la URL",
  CLONE_CLONING_WITH: "Clonando con identidad",
  CLONE_CLONE_ERROR: "Error al clonar el repositorio",
  CLONE_READY: "Repo listo en './{folder}'",
  CLONE_CLONED: "Repo clonado en './{folder}'",

  // Link
  LINK_SECTION: "Vinculando repositorio a perfil",
  LINK_CURRENT_REMOTE: "Remote actual",
  LINK_CONFIRM_CHANGE: "¿Quieres cambiar la URL del remote?",
  LINK_NEW_URL_PROMPT: "Nueva URL del remote (git@host:usuario/repo.git):",
  LINK_NEW_URL_INVALID: "URL inválida. Formato esperado: git@host:usuario/repo.git",
  LINK_DOMAIN_ERROR: "No se pudo extraer el dominio del remote.",
  LINK_SUCCESS: "Repositorio vinculado correctamente",

  // Hosts add
  HOSTS_ADD_SECTION: "Agregar nuevo host SSH",
  HOSTS_ADD_ALIAS_PROMPT: "Alias del host (ej: github.com-trabajo):",
  HOSTS_ADD_ALIAS_INVALID: "Alias inválido. Solo usa alfanuméricos, puntos, guiones y guiones bajos.",
  HOSTS_ADD_HOSTNAME_PROMPT: "HostName (ej: github.com):",
  HOSTS_ADD_HOSTNAME_INVALID: "Hostname inválido",
  HOSTS_ADD_USER_PROMPT: "Usuario (default: git):",
  HOSTS_ADD_IDENTITY_PROMPT: "Ruta de la clave SSH (ej: ~/.ssh/id_rsa):",
  HOSTS_ADD_IDENTITY_INVALID: "La ruta debe estar dentro de ~/.ssh/",
  HOSTS_ADD_PATH_ERROR: "La ruta del archivo debe estar dentro de ~/.ssh/",
  HOSTS_ADD_SUCCESS: "Host agregado correctamente",
  HOSTS_ADD_NEXT_STEP: "Ahora puedes ejecutar 'doppel init' para crear un perfil con este host.",

  // Hosts list
  HOSTS_LIST_NO_FILE: "No existe el archivo ~/.{dir}/{file}",
  HOSTS_LIST_SECTION: "Hosts SSH configurados",
  HOSTS_LIST_EMPTY: "No se encontraron hosts configurados.",
  HOSTS_LIST_TOTAL: "{n} host|{n} hosts",

  // Keys generate
  KEYS_SECTION: "Generar Clave SSH",
  KEYS_TYPE_PROMPT: "Tipo de clave:",
  KEYS_TYPE_ED25519: "Ed25519 (Recomendado, más seguro)",
  KEYS_TYPE_RSA: "RSA 4096 bits (Compatible con todo)",
  KEYS_FILENAME_PROMPT: "Nombre del archivo (ej: id_ed25519_work):",
  KEYS_FILENAME_INVALID: "Nombre inválido. Solo usa alfanuméricos, guiones y puntos. No se permiten rutas relativas.",
  KEYS_COMMENT_PROMPT: "Comentario (opcional, ej: tu@email.com):",
  KEYS_GENERATING: "Generando clave en",
  KEYS_SUCCESS: "Clave generada correctamente",
  KEYS_PUBKEY_LABEL: "Clave pública",
  KEYS_NEXT_STEPS_HEADER: "\n💡 Siguientes pasos:",
  KEYS_NEXT_STEP_1: "   1. Copia la clave pública arriba",
  KEYS_NEXT_STEP_2: "   2. Agrégala a tu servidor/GitHub/GitLab",
  KEYS_NEXT_STEP_3: "   3. Ejecuta 'doppel hosts add' para configurar el host",
  KEYS_ERROR: "Error al generar la clave",
  KEYS_PATH_ERROR: "Intento de escribir fuera del directorio .ssh",

  // Audit
  AUDIT_SECTION: "Auditoría de Seguridad SSH",
  AUDIT_SECTION_DIR: "1. Permisos del directorio ~/.ssh",
  AUDIT_DIR_PERMS_BAD: "Permisos incorrectos: {mode} (debería ser 700)",
  AUDIT_DIR_PERMS_GOOD: "Permisos correctos: {mode}",
  AUDIT_DIR_PERMS_FAILED: "No se pudo verificar el directorio ~/.ssh",
  AUDIT_SECTION_KEYS: "2. Permisos de archivos de clave",
  AUDIT_KEY_PERMS_BAD: "{file}: {mode} (debería ser 600)",
  AUDIT_KEY_PERMS_GOOD: "{file}: {mode}",
  AUDIT_KEY_PERMS_FAILED: "- {file}: no se pudo verificar",
  AUDIT_KEY_NONE_FOUND: "No se encontraron archivos de clave",
  AUDIT_KEY_DIR_FAILED: "No se pudo listar el directorio ~/.ssh",
  AUDIT_SECTION_HOSTS: "3. Hosts SSH configurados",
  AUDIT_HOSTS_NONE: "No hay hosts configurados en ~/.ssh/config",
  AUDIT_HOSTS_CONFIGURED: "{n} host configurado|{n} hosts configurados",
  AUDIT_HOSTS_WITHOUT_KEY: "{n} host sin IdentityFile explícito|{n} hosts sin IdentityFile explícito",
  AUDIT_SECTION_AGENT: "4. Agente SSH",
  AUDIT_AGENT_OK: "SSH_AUTH_SOCK configurado",
  AUDIT_AGENT_MISSING: "SSH_AUTH_SOCK no configurado (ssh-agent no está ejecutándose)",
  AUDIT_SECTION_SUMMARY: "📊 Resumen",
  AUDIT_ALL_OK: "Todo parece estar en orden",
  AUDIT_ISSUES: "{n} problema encontrado|{n} problemas encontrados",
  AUDIT_WARNINGS: "{n} advertencia|{n} advertencias",

  // Tunnel
  TUNNEL_SECTION: "Crear Túnel SSH",
  TUNNEL_TYPE_PROMPT: "Tipo de túnel:",
  TUNNEL_TYPE_LOCAL: "Local (-L) - Forward local port to remote",
  TUNNEL_TYPE_REMOTE: "Remote (-R) - Forward remote port to local",
  TUNNEL_TYPE_DYNAMIC: "Dynamic (-D) - SOCKS proxy",
  TUNNEL_SSH_HOST_PROMPT: "Host SSH (ej: server.com):",
  TUNNEL_HOST_REQUIRED: "El host es requerido",
  TUNNEL_HOSTNAME_INVALID: "Hostname inválido",
  TUNNEL_PORT_INVALID: "Puerto inválido (1-65535)",
  TUNNEL_LOCAL_PORT_PROMPT: "Puerto local:",
  TUNNEL_REMOTE_HOST_PROMPT: "Host remoto (ej: localhost):",
  TUNNEL_REMOTE_PORT_PROMPT: "Puerto remoto:",
  TUNNEL_LOCAL_HOST_PROMPT: "Host local (ej: localhost):",
  TUNNEL_SOCKS_PORT_PROMPT: "Puerto local (SOCKS proxy):",
  TUNNEL_CMD_GENERATED: "Comando generado",
  TUNNEL_ACCESS_LOCAL: "Acceso local: localhost:{lport} → {rhost}:{rport}",
  TUNNEL_ACCESS_REMOTE: "Acceso remoto: servidor:{rport} → {lhost}:{lport}",
  TUNNEL_SOCKS_PROXY: "SOCKS proxy: localhost:{port}",
  TUNNEL_CONFIRM_EXECUTE: "¿Ejecutar el túnel ahora?",
  TUNNEL_STARTING: "\n🚇 Iniciando túnel... (Ctrl+C para terminar)\n",
  TUNNEL_TERMINATED: "\nTúnel terminado con código {code}",
  TUNNEL_NOT_EXECUTED: "Comando no ejecutado. Copia y ejecuta manualmente cuando lo necesites.",

  // Logs
  LOGS_SECTION: "Logs de Doppel",
  LOGS_CLEARED: "Logs limpiados",
  LOGS_EMPTY: "No hay logs aún.",
  LOGS_FOLLOW_ERROR: "No se pudo seguir el archivo de logs",
  LOGS_SHOWING: "Mostrando {shown} de {total} líneas totales",
  LOGS_TIP_FOLLOW: "Usa --follow para ver logs en tiempo real",
  LOGS_TIP_CLEAR: "Usa --clear para limpiar los logs",
  LOGS_READ_ERROR: "No se pudo leer el archivo de logs",
} satisfies Locale;

export default es;
