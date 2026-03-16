# Doppel CLI

> Your code, another identity.

**Doppel CLI** es una herramienta de línea de comandos para gestionar múltiples identidades SSH y Git sin fricción. Perfecto para desarrolladores que trabajan con cuentas de GitHub/GitLab personales y profesionales.

## Features

- 🔍 **Detección automática** de hosts SSH existentes
- ⚙️ **Gestión de perfiles** para múltiples identidades
- ✅ **Verificación de estado** para mantener la consistencia
- 🚀 **Clonado inteligente** con la identidad correcta
- 🔄 **Cambio de identidad** en repositorios existentes
- 🔗 **Vinculación** de repositorios a perfiles
- 🔧 **Gestión de hosts SSH** - agregar y listar
- 🔒 **Auditoría de seguridad** de configuración SSH
- 🚇 **Túneles SSH** forwards
- 🔑 **Generación de claves** SSH
- 💾 **Almacenamiento local** en `~/.doppel/`

## Installation

### Desde paquete .deb (Recomendado)

Descarga el paquete `.deb` e instálalo:

```bash
sudo dpkg -i doppel-cli_1.0.0_amd64.deb
```

Para desinstalar:
```bash
sudo dpkg -r doppel-cli
```

### From source

```bash
git clone <repository-url>
cd doppel-cli
bun install
bun link
```

### Build from source

```bash
bun install
bun run build
# El binario 'doppel' estará disponible en el directorio actual
sudo mv doppel /usr/local/bin/  # Opcional: mover al PATH
```

## Quick Start

### 1. Initialize

Detecta automáticamente tus hosts SSH configurados:

```bash
doppel init
```

El comando te guiará para crear perfiles basados en tu `~/.ssh/config`:

```
🔍 Buscando hosts en ~/.ssh/config...
✔ Encontrado: github.com-work
   ¿Configurar perfil para 'github.com-work'? (Y/n) y
   Email de Git: work@company.com
   Nombre de Git: Your Name
   ID corto (ej: work): work

✅ Perfil 'work' guardado.
🚚 Configuración guardada en ~/.doppel/config.json
```

### 2. Check Status

Verifica la identidad de cualquier repositorio git:

```bash
doppel status
```

Salida:

```
🔎 Estado del Repositorio

🔗 Remote: git@github.com-work:company/project.git
👤 Perfil: work (work@company.com)

✅ SINCRONIZADO
   Tu git local y tu remote usan la misma identidad.
```

## Commands

### `doppel init`

Inicializa la configuración detectando hosts SSH existentes.

```bash
doppel init
```

**Qué hace:**
- Escanea `~/.ssh/config` buscando hosts
- Filtra hosts de GitHub/GitLab
- Te prompts para crear perfiles interactivamente
- Guarda configuración en `~/.doppel/config.json`

### `doppel status`

Verifica el estado de identidad del repositorio actual.

```bash
doppel status
```

**Muestra:**
- URL del remote origin
- Perfil asociado
- Estado de sincronización (local vs remote)

### `doppel clone`

Clona un repositorio usando la identidad SSH correcta y configura el git local.

```bash
doppel clone git@github.com:usuario/repo.git
doppel clone git@github.com:usuario/repo.git --profile personal
```

**Qué hace:**
- Detecta el dominio del repositorio
- Selecciona el perfil adecuado (pregunta si hay múltiples)
- Clona el repositorio usando el alias SSH correcto
- Configura `user.name` y `user.email` localmente

### `doppel link`

Vincula un repositorio existente a un perfil de Doppel.

```bash
doppel link
```

**Qué hace:**
- Detecta el remote actual
- Te permite seleccionar un perfil
- Reescribe el remote con el alias SSH correcto
- Configura `user.name` y `user.email` localmente

### `doppel switch`

Cambia la identidad de un repositorio existente.

```bash
doppel switch
doppel switch --profile work
```

**Qué hace:**
- Te permite seleccionar a qué identidad cambiar
- Reescribe el remote con el nuevo alias SSH
- Actualiza `user.name` y `user.email` localmente

### `doppel hosts-add`

Agrega un nuevo host SSH a tu configuración.

```bash
doppel hosts-add
```

**Qué hace:**
- Wizard interactivo para agregar hosts SSH
- Configura Host, HostName, User, IdentityFile
- Agrega la entrada a `~/.ssh/config`

### `doppel hosts-list`

Lista todos los hosts SSH configurados.

```bash
doppel hosts-list
```

**Muestra:**
- Todos los hosts configurados en `~/.ssh/config`
- HostName, User, e IdentityFile de cada host

### `doppel audit`

Revisa la seguridad de tu configuración SSH.

```bash
doppel audit
```

**Verifica:**
- Permisos del directorio `~/.ssh`
- Permisos de archivos de clave privada
- Hosts configurados
- Agente SSH (ssh-agent)

### `doppel tunnel`

Crea túneles SSH forwards.

```bash
doppel tunnel
```

**Tipos de túneles:**
- Local: Forward puerto local a remoto
- Remote: Forward puerto remoto a local
- Dynamic: SOCKS proxy

### `doppel generate`

Genera una nueva clave SSH.

```bash
doppel generate
```

**Opciones:**
- Tipo: Ed25519 (recomendado) o RSA
- Nombre de archivo personalizado
- Comentario opcional

### `doppel logs`

Muestra los logs de debug de Doppel para solucionar problemas.

```bash
doppel logs
doppel logs --lines 100
doppel logs --follow
doppel logs --clear
```

**Opciones:**
- `--lines N`: Número de líneas a mostrar (default: 50)
- `--follow`: Seguir el archivo de logs en tiempo real
- `--clear`: Limpiar el archivo de logs

Los logs se guardan en `~/.doppel/logs/debug.log` con información útil para debuggear errores.

## Configuration

### Archivo de configuración

La configuración se guarda en `~/.doppel/config.json`:

```json
{
  "version": "3.0",
  "profiles": [
    {
      "id": "work",
      "sshAlias": "github.com-work",
      "gitConfig": {
        "name": "Your Name",
        "email": "work@company.com"
      },
      "matchDomains": ["github.com"],
      "isDefault": false
    },
    {
      "id": "personal",
      "sshAlias": "github.com-personal",
      "gitConfig": {
        "name": "Your Name",
        "email": "personal@email.com"
      },
      "matchDomains": ["github.com"],
      "isDefault": false
    }
  ],
  "settings": {
    "autoConfigGit": true
  }
}
```

### SSH Config Example

Tu `~/.ssh/config` debería verse algo así:

```
# Cuenta de trabajo
Host github.com-work
    HostName github.com
    User git
    IdentityFile ~/.ssh/work_key

# Cuenta personal
Host github.com-personal
    HostName github.com
    User git
    IdentityFile ~/.ssh/personal_key
```

## Development

```bash
# Instalar dependencias
bun install

# Modo desarrollo
bun run cli.ts init
bun run cli.ts status

# Compilar
bun run build

# Ejecutar tests
bun test
```

> **Nota sobre Bunli**: Este proyecto usa [Bunli](https://bunli.dev) como framework CLI. Los comandos se registran manualmente en `cli.ts` en lugar de usar `bunli.config.ts` para evitar problemas con el binario compilado.

## Architecture

Doppel CLI sigue una arquitectura en capas con servicios compartidos para maximizar la reutilización de código:

```
doppel-cli/
├── cli.ts                    # Entry point
├── commands/                 # Command definitions (CLI layer)
│   ├── init.ts
│   ├── status.ts
│   ├── clone.ts
│   ├── link.ts
│   ├── switch.ts
│   ├── hosts-add.ts
│   ├── hosts-list.ts
│   ├── audit.ts
│   ├── tunnel.ts
│   └── keys-generate.ts
├── services/                 # Business logic (Service layer)
│   ├── config.service.ts     # Configuration CRUD
│   ├── ssh.service.ts        # SSH config parsing
│   └── git.service.ts        # Git operations wrapper
├── lib/                      # Shared utilities
│   ├── constants.ts          # Centralized constants
│   ├── validation.service.ts # Input validation
│   ├── output.service.ts     # Console output formatting
│   ├── logging.service.ts    # Debug logging to file
│   └── profile-selection.service.ts  # Profile selection logic
└── models/                   # Data models
    └── profile.model.ts      # Zod schemas
```

### Capas

- **CLI Layer**: Comandos que manejan I/O y orquestan servicios
- **Service Layer**: Lógica de negocio y operaciones del sistema
- **Shared Utilities**: Funciones reutilizables (validación, output, etc.)

### Seguridad

- Validación de entrada en todos los puntos de interacción
- Permisos restrictivos (0600 para archivos, 0700 para directorios)
- Prevención de command injection usando arrays de argumentos
- Protección contra path traversal
- Sanitización de valores antes de pasar a comandos del sistema

### Logging y Debug

Doppel guarda logs automáticamente en `~/.doppel/logs/debug.log` cuando ocurren errores:

```bash
# Ver los últimos 50 logs
doppel logs

# Ver más líneas
doppel logs --lines 100

# Seguir logs en tiempo real
doppel logs --follow

# Limpiar logs
doppel logs --clear
```

Los logs incluyen:
- Timestamps
- Comandos ejecutados
- Errores con stack traces
- Información de depuración útil

## Roadmap

- [x] `doppel init` - Detectar hosts SSH y crear perfiles
- [x] `doppel status` - Verificar estado de identidad
- [x] `doppel clone` - Clonar repositorios con identidad correcta
- [x] `doppel switch` - Cambiar identidad de repositorio existente
- [x] `doppel link` - Vincular repositorio existente a perfil
- [x] `doppel hosts-add` - Agregar hosts SSH
- [x] `doppel hosts-list` - Listar hosts configurados
- [x] `doppel audit` - Auditoría de seguridad
- [x] `doppel tunnel` - Túneles SSH forwards
- [x] `doppel keys-generate` - Generación de claves SSH
- [x] `doppel logs` - Sistema de logging para debug
- [x] Refactorización completa con servicios compartidos
- [x] Validaciones centralizadas y seguridad mejorada

## Contributing

Contribuciones bienvenidas! Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/amazing-feature`)
3. Commit tus cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## License

MIT - Ver [LICENSE](LICENSE) para detalles.

## Author

Creado con ❤️ usando [Bun](https://bun.sh) y [Bunli](https://bunli.dev).

## Tech Stack

- **Runtime**: [Bun](https://bun.sh) - JavaScript runtime
- **CLI Framework**: [Bunli](https://bunli.dev) - Type-safe CLI framework
- **Validation**: [Zod](https://zod.dev) - Schema validation
- **UI**: [Chalk](https://chalk.rs) - Terminal colors
- **Prompts**: [prompts](https://www.npmjs.com/package/prompts) - Interactive CLI prompts

---

**Doppel** — *Your code, another identity.*
