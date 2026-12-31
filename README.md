# Doppel CLI

Doppel es una herramienta de terminal para quien usa varias cuentas de GitHub o GitLab en el mismo
equipo (por ejemplo, una de trabajo y una personal). Asocia cada repositorio a un perfil: el alias
SSH de `~/.ssh/config` que lleva la clave correcta y el `user.name`/`user.email` con que se firman
los commits. Así no se empuja con la clave equivocada ni se commitea con el correo de otra cuenta.

![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Bun](https://img.shields.io/badge/runtime-Bun-f9f1e1)
![Bunli](https://img.shields.io/badge/CLI-Bunli-informational)

## Ejemplo de salida

Salida real de `doppel status`, `doppel hosts-list` y `doppel audit`, generada en un `HOME`
temporal con dos perfiles ficticios:

```text
$ doppel status

🔎 Estado del Repositorio

Remote: git@github.com-work:company/project.git
Perfil: work (work@company.com)
✅ SINCRONIZADO
Tu git local y tu remote usan la misma identidad.

$ doppel hosts-list

🔍 Hosts SSH configurados

1. github.com-work
HostName: github.com
User: git
IdentityFile: ~/.ssh/work_key

2. github.com-personal
HostName: github.com
User: git
IdentityFile: ~/.ssh/personal_key

2 hosts

$ doppel audit

🔒 Auditoría de Seguridad SSH

1. Permisos del directorio ~/.ssh
✅ Permisos correctos: 700
✅ ~/.ssh/config: 600

2. Permisos de archivos de clave
✅ work_key: 600
❌ personal_key: 644 (debería ser 600)

3. Hosts SSH configurados
✅ 2 hosts configurados

4. Agente SSH
✅ SSH_AUTH_SOCK configurado

📊 Resumen
❌ 1 problema encontrado
```

## Qué hace

La idea es tener un alias de host por identidad en `~/.ssh/config` (`github.com-work`,
`github.com-personal`) y reescribir la URL del remoto para que use ese alias:
`git@github.com:company/project.git` pasa a `git@github.com-work:company/project.git`.

| Comando | Qué hace |
|---|---|
| `doppel init` | Lee `~/.ssh/config`, propone un perfil por cada host de GitHub o GitLab y pide email, nombre e ID. Guarda en `~/.doppel/config.json`. |
| `doppel status` | En el repositorio actual, muestra el remoto, el perfil que le corresponde y si `user.email` local coincide. |
| `doppel clone --url <url> [--profile <id>]` | Elige el perfil por dominio (pregunta si hay varios), clona con el alias SSH y configura `user.name`/`user.email` en el repositorio nuevo. |
| `doppel link` | Vincula un repositorio existente: permite cambiar la URL, elige perfil, reescribe el remoto y fija la identidad local. |
| `doppel switch [--profile <id>]` | Cambia el perfil de un repositorio existente (remoto e identidad local). |
| `doppel hosts-add` | Asistente para agregar un bloque `Host` a `~/.ssh/config`. Antes de escribir guarda una copia del archivo. |
| `doppel hosts-list` | Lista los hosts de `~/.ssh/config` con HostName, User e IdentityFile. |
| `doppel audit` | Revisa permisos de `~/.ssh`, de `~/.ssh/config` y de las claves privadas, hosts sin `IdentityFile` y si hay `ssh-agent`. |
| `doppel generate` | Genera una clave Ed25519 o RSA con `ssh-keygen` dentro de `~/.ssh` y muestra la clave pública. |
| `doppel tunnel` | Arma un túnel SSH local (`-L`), remoto (`-R`) o dinámico SOCKS (`-D`), muestra el comando y lo ejecuta si se confirma. |
| `doppel logs [--lines N] [--follow] [--clear]` | Muestra o limpia el log de depuración `~/.doppel/logs/debug.log`. |

Los mensajes están en español e inglés; el idioma sale de `LANG`.

### Seguridad

- Las claves privadas nunca se leen: `audit` solo consulta permisos (`stat`), y `generate` delega
  en `ssh-keygen`, que crea la clave con `0600`. Solo se muestra la clave pública.
- `~/.ssh` y `~/.doppel` se crean con `0700`; `~/.ssh/config`, `config.json` y el log, con `0600`.
- `hosts-add` copia `~/.ssh/config` a `~/.ssh/config.doppel-bak-<fecha>` antes de modificarlo,
  rechaza alias repetidos y valores con espacios o saltos de línea que meterían directivas extra.
- Los comandos externos (`git`, `ssh`, `ssh-keygen`) reciben argumentos en arreglos o con el
  escape de `Bun.$`, nunca una cadena de shell. Hosts y alias no pueden empezar con `-`.
- Si `config.json` está dañado, Doppel se detiene y no lo sobrescribe.
- El log guarda comandos, URLs, IDs de perfil y emails; no guarda claves.

## Arquitectura

![Diagrama de arquitectura de Doppel CLI](docs/img/arquitectura.svg)

El diagrama se genera con [Trama](https://github.com/bioodev/trama) desde [docs/arquitectura.trama](docs/arquitectura.trama).

Tres capas: los comandos (Bunli) manejan las preguntas y la salida; los servicios leen y escriben
`~/.doppel/config.json` y `~/.ssh/config` y llaman a `git`; los procesos `ssh` y `ssh-keygen` se
lanzan directamente. Detalle en [docs/architecture.md](docs/architecture.md).

## Requisitos

- Linux (es donde se probó).
- `git` y OpenSSH (`ssh`, `ssh-keygen`).
- Para compilar desde el código: [Bun](https://bun.sh) (probado con 1.2.19).

## Instalación

### Binario o paquete .deb

El binario compilado y el paquete `.deb` están en
https://github.com/bioodev/doppel-cli/releases.

```bash
sudo dpkg -i doppel-cli_1.0.0_amd64.deb   # instala /usr/bin/doppel
sudo dpkg -r doppel-cli                   # desinstala
```

### Compilar desde el código con Bun

```bash
git clone https://github.com/bioodev/doppel-cli.git
cd doppel-cli
bun install
bun run build                 # genera el binario ./doppel
sudo mv doppel /usr/local/bin/
```

Para usarlo sin compilar: `bun link` deja disponible `doppel` apuntando a `cli.ts`, o
`bun run cli.ts <comando>`. `bun run build:deb` arma el `.deb` en `releases/` (requiere `dpkg-deb`).

## Uso

```bash
doppel hosts-add                          # alias github.com-work con ~/.ssh/work_key
doppel generate                           # crea la clave si aún no existe
doppel init                               # crea el perfil "work" desde ~/.ssh/config
doppel clone --url git@github.com:company/project.git
cd project && doppel status
doppel switch --profile personal          # cambia la identidad de este repositorio
```

## Configuración

No usa variables de entorno propias ni archivo `.env`. Lee `HOME` (dónde están `~/.ssh` y
`~/.doppel`) y `LANG`, `LANGUAGE` o `LC_ALL` (idioma `es` o `en`; por defecto, `en`).

Los perfiles viven en `~/.doppel/config.json`:

```json
{
  "version": "3.0",
  "profiles": [
    {
      "id": "work",
      "sshAlias": "github.com-work",
      "gitConfig": { "name": "Your Name", "email": "work@company.com" },
      "matchDomains": ["github.com"],
      "isDefault": false
    },
    {
      "id": "personal",
      "sshAlias": "github.com-personal",
      "gitConfig": { "name": "Your Name", "email": "personal@example.com" },
      "matchDomains": ["github.com"],
      "isDefault": false
    }
  ],
  "settings": { "autoConfigGit": true }
}
```

`autoConfigGit` decide si `clone` fija `user.name`/`user.email` en el repositorio clonado. El
`~/.ssh/config` correspondiente:

```text
Host github.com-work
    HostName github.com
    User git
    IdentityFile ~/.ssh/work_key

Host github.com-personal
    HostName github.com
    User git
    IdentityFile ~/.ssh/personal_key
```

## Estructura

```text
cli.ts              punto de entrada; registra los comandos a mano (necesario para el binario)
commands/           un archivo por comando (keys-generate.ts define "generate")
services/           config.service.ts, ssh.service.ts, git.service.ts
lib/                validación, salida, log, selección de perfil, constantes, i18n
lib/locales/        textos en.ts y es.ts
models/             esquemas Zod del perfil y de la configuración
scripts/            build-deb.sh
tests/              pruebas con bun test
docs/               documentación y diagrama
```

## Pruebas

```bash
bun test            # 13 pruebas: validación y SSHService
bun run typecheck   # tsc --noEmit
```

Las pruebas de `SSHService` escriben en un `HOME` temporal y abortan si el servicio apunta a otro
lugar. Para probar comandos a mano sin tocar tu `~/.ssh`: `HOME=$(mktemp -d) bun cli.ts audit`.

## Límites

- Proyecto personal, versión 1.0.0, probado solo en Linux.
- Solo entiende URLs SSH con la forma `git@host:ruta.git`; no HTTPS ni `ssh://`.
- La mayoría de los comandos son interactivos; no hay modo no interactivo para scripts.
- `init` solo detecta hosts cuyo HostName contiene `github.com` o `gitlab.com`.
- El parser de `~/.ssh/config` es simple: no entiende `Include`, `Match` ni varios patrones en una
  línea `Host`.
- No hay comandos para editar ni borrar perfiles o hosts: se hace a mano en los archivos.
- `isDefault` existe en el modelo pero no se usa todavía.
- Dependencias: OSV-Scanner (2026-12-30) bajó de 20 a 4 avisos ([detalle](docs/analisis/2026-12-30-osv-scanner.md)).
- Las pruebas cubren validación y `SSHService`; los comandos no tienen pruebas automáticas.

## Autoría

Enrique Fernández Mora ([@bioodev](https://github.com/bioodev)). Construido con agentes de IA.

## Licencia

MIT. Ver [LICENSE](LICENSE).
