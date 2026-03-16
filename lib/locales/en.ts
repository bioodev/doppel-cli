const en = {
  // Shared
  CANCELLED: "Cancelled",

  // Labels
  LABEL_PROFILE: "Profile",
  LABEL_EMAIL: "Email",
  LABEL_REMOTE: "Remote",
  LABEL_LOCAL: "Local",
  LABEL_FILE: "File",
  LABEL_ALIAS: "Alias",
  LABEL_HOSTNAME: "HostName",
  LABEL_IDENTITY_FILE: "IdentityFile",
  LABEL_NEW_PROFILE: "New profile",
  LABEL_IDENTITY_CONFIGURED: "Identity configured",
  LABEL_FOLLOW_MODE: "Follow mode",

  // Errors (constants.ts ERROR_MESSAGES)
  ERROR_NOT_GIT_REPO: "You are not in a git repository.",
  ERROR_INVALID_HOSTNAME: "Invalid hostname. Use only alphanumeric, dots and dashes.",
  ERROR_INVALID_ALIAS: "Invalid alias. Use only alphanumeric, dashes and underscores.",
  ERROR_INVALID_PATH: "The path must be inside ~/.ssh/",
  ERROR_INVALID_GIT_URL: "Invalid git URL. Must be SSH format: git@host:path",
  ERROR_CONFIG_LOAD_FAILED: "Error loading configuration",
  ERROR_CONFIG_NOT_FOUND: "Configuration not found. Run 'doppel init' first.",

  // Profile selection
  PROFILE_NONE_FOR_DOMAIN: "No profiles configured for {domain}",
  PROFILE_THIS_DOMAIN: "this domain",
  PROFILE_RUN_INIT: "Run 'doppel init' to create profiles first.",
  PROFILE_MULTIPLE_SELECT: "Multiple identities detected. Choose one:",
  PROFILE_NONE_CONFIGURED: "No profiles configured.",
  PROFILE_SELECT_IDENTITY: "Which identity do you want to switch to?",
  PROFILE_NOT_FOUND: "Profile not found",

  // Status
  STATUS_SECTION: "Repository Status",
  STATUS_NOT_MANAGED: "This repository is not managed by doppel.",
  STATUS_SYNCHRONIZED: "SYNCHRONIZED",
  STATUS_SYNC_NOTE: "Your local git and remote use the same identity.",
  STATUS_DESYNCHRONIZED: "DESYNCHRONIZED",
  STATUS_NOT_CONFIGURED: "(not configured)",

  // Init
  INIT_SEARCHING: "Searching hosts in ~/.ssh/config...",
  INIT_NO_COMPATIBLE: "No compatible hosts found.",
  INIT_CONFIRM_HOST: "Configure profile for '{host}'?",
  INIT_PROMPT_EMAIL: "Git Email:",
  INIT_PROMPT_NAME: "Git Name:",
  INIT_PROMPT_ID: "Short ID (e.g.: work):",
  INIT_PROFILE_SAVED: "Profile '{id}' saved.",
  INIT_CONFIG_SAVED: "Configuration saved at ~/.doppel/config.json",

  // Switch
  SWITCH_SECTION: "Switching Identity",
  SWITCH_SUCCESS: "Identity changed successfully",

  // Clone
  CLONE_INVALID_URL: "Invalid URL. Must be an SSH URL (git@...)",
  CLONE_DOMAIN_EXTRACT_FAILED: "Could not extract domain from URL",
  CLONE_CLONING_WITH: "Cloning with identity",
  CLONE_CLONE_ERROR: "Error cloning the repository",
  CLONE_READY: "Repo ready at './{folder}'",
  CLONE_CLONED: "Repo cloned at './{folder}'",

  // Link
  LINK_SECTION: "Linking repository to profile",
  LINK_CURRENT_REMOTE: "Current remote",
  LINK_CONFIRM_CHANGE: "Do you want to change the remote URL?",
  LINK_NEW_URL_PROMPT: "New remote URL (git@host:user/repo.git):",
  LINK_NEW_URL_INVALID: "Invalid URL. Expected format: git@host:user/repo.git",
  LINK_DOMAIN_ERROR: "Could not extract domain from remote.",
  LINK_SUCCESS: "Repository linked correctly",

  // Hosts add
  HOSTS_ADD_SECTION: "Add new SSH host",
  HOSTS_ADD_ALIAS_PROMPT: "Host alias (e.g.: github.com-work):",
  HOSTS_ADD_ALIAS_INVALID: "Invalid alias. Use only alphanumeric, dots, dashes and underscores.",
  HOSTS_ADD_HOSTNAME_PROMPT: "HostName (e.g.: github.com):",
  HOSTS_ADD_HOSTNAME_INVALID: "Invalid hostname",
  HOSTS_ADD_USER_PROMPT: "User (default: git):",
  HOSTS_ADD_IDENTITY_PROMPT: "SSH key path (e.g.: ~/.ssh/id_rsa):",
  HOSTS_ADD_IDENTITY_INVALID: "The path must be inside ~/.ssh/",
  HOSTS_ADD_PATH_ERROR: "The file path must be inside ~/.ssh/",
  HOSTS_ADD_SUCCESS: "Host added correctly",
  HOSTS_ADD_NEXT_STEP: "Now you can run 'doppel init' to create a profile with this host.",

  // Hosts list
  HOSTS_LIST_NO_FILE: "File ~/.{dir}/{file} does not exist",
  HOSTS_LIST_SECTION: "Configured SSH hosts",
  HOSTS_LIST_EMPTY: "No configured hosts found.",
  HOSTS_LIST_TOTAL: "{n} host|{n} hosts",

  // Keys generate
  KEYS_SECTION: "Generate SSH Key",
  KEYS_TYPE_PROMPT: "Key type:",
  KEYS_TYPE_ED25519: "Ed25519 (Recommended, most secure)",
  KEYS_TYPE_RSA: "RSA 4096 bits (Compatible with everything)",
  KEYS_FILENAME_PROMPT: "File name (e.g.: id_ed25519_work):",
  KEYS_FILENAME_INVALID: "Invalid name. Use only alphanumeric, dashes and dots. No relative paths.",
  KEYS_COMMENT_PROMPT: "Comment (optional, e.g.: you@email.com):",
  KEYS_GENERATING: "Generating key at",
  KEYS_SUCCESS: "Key generated correctly",
  KEYS_PUBKEY_LABEL: "Public key",
  KEYS_NEXT_STEPS_HEADER: "\n💡 Next steps:",
  KEYS_NEXT_STEP_1: "   1. Copy the public key above",
  KEYS_NEXT_STEP_2: "   2. Add it to your server/GitHub/GitLab",
  KEYS_NEXT_STEP_3: "   3. Run 'doppel hosts add' to configure the host",
  KEYS_ERROR: "Error generating the key",
  KEYS_PATH_ERROR: "Attempt to write outside .ssh directory",

  // Audit
  AUDIT_SECTION: "SSH Security Audit",
  AUDIT_SECTION_DIR: "1. ~/.ssh directory permissions",
  AUDIT_DIR_PERMS_BAD: "Wrong permissions: {mode} (should be 700)",
  AUDIT_DIR_PERMS_GOOD: "Correct permissions: {mode}",
  AUDIT_DIR_PERMS_FAILED: "Could not verify ~/.ssh directory",
  AUDIT_SECTION_KEYS: "2. Key file permissions",
  AUDIT_KEY_PERMS_BAD: "{file}: {mode} (should be 600)",
  AUDIT_KEY_PERMS_GOOD: "{file}: {mode}",
  AUDIT_KEY_PERMS_FAILED: "- {file}: could not verify",
  AUDIT_KEY_NONE_FOUND: "No key files found",
  AUDIT_KEY_DIR_FAILED: "Could not list ~/.ssh directory",
  AUDIT_SECTION_HOSTS: "3. Configured SSH hosts",
  AUDIT_HOSTS_NONE: "No hosts configured in ~/.ssh/config",
  AUDIT_HOSTS_CONFIGURED: "{n} host configured|{n} hosts configured",
  AUDIT_HOSTS_WITHOUT_KEY: "{n} host without explicit IdentityFile|{n} hosts without explicit IdentityFile",
  AUDIT_SECTION_AGENT: "4. SSH Agent",
  AUDIT_AGENT_OK: "SSH_AUTH_SOCK configured",
  AUDIT_AGENT_MISSING: "SSH_AUTH_SOCK not configured (ssh-agent is not running)",
  AUDIT_SECTION_SUMMARY: "📊 Summary",
  AUDIT_ALL_OK: "Everything looks in order",
  AUDIT_ISSUES: "{n} issue found|{n} issues found",
  AUDIT_WARNINGS: "{n} warning|{n} warnings",

  // Tunnel
  TUNNEL_SECTION: "Create SSH Tunnel",
  TUNNEL_TYPE_PROMPT: "Tunnel type:",
  TUNNEL_TYPE_LOCAL: "Local (-L) - Forward local port to remote",
  TUNNEL_TYPE_REMOTE: "Remote (-R) - Forward remote port to local",
  TUNNEL_TYPE_DYNAMIC: "Dynamic (-D) - SOCKS proxy",
  TUNNEL_SSH_HOST_PROMPT: "SSH host (e.g.: server.com):",
  TUNNEL_HOST_REQUIRED: "The host is required",
  TUNNEL_HOSTNAME_INVALID: "Invalid hostname",
  TUNNEL_PORT_INVALID: "Invalid port (1-65535)",
  TUNNEL_LOCAL_PORT_PROMPT: "Local port:",
  TUNNEL_REMOTE_HOST_PROMPT: "Remote host (e.g.: localhost):",
  TUNNEL_REMOTE_PORT_PROMPT: "Remote port:",
  TUNNEL_LOCAL_HOST_PROMPT: "Local host (e.g.: localhost):",
  TUNNEL_SOCKS_PORT_PROMPT: "Local port (SOCKS proxy):",
  TUNNEL_CMD_GENERATED: "Generated command",
  TUNNEL_ACCESS_LOCAL: "Local access: localhost:{lport} → {rhost}:{rport}",
  TUNNEL_ACCESS_REMOTE: "Remote access: server:{rport} → {lhost}:{lport}",
  TUNNEL_SOCKS_PROXY: "SOCKS proxy: localhost:{port}",
  TUNNEL_CONFIRM_EXECUTE: "Run the tunnel now?",
  TUNNEL_STARTING: "\n🚇 Starting tunnel... (Ctrl+C to stop)\n",
  TUNNEL_TERMINATED: "\nTunnel finished with code {code}",
  TUNNEL_NOT_EXECUTED: "Command not executed. Copy and run manually when needed.",

  // Logs
  LOGS_SECTION: "Doppel Logs",
  LOGS_CLEARED: "Logs cleared",
  LOGS_EMPTY: "No logs yet.",
  LOGS_FOLLOW_ERROR: "Could not follow the log file",
  LOGS_SHOWING: "Showing {shown} of {total} total lines",
  LOGS_TIP_FOLLOW: "Use --follow to see logs in real time",
  LOGS_TIP_CLEAR: "Use --clear to clear logs",
  LOGS_READ_ERROR: "Could not read the log file",
};

export default en;
export type Locale = typeof en;
