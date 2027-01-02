# Arquitectura

## Estado actual

Versión 1.0.0. Once comandos funcionando, mensajes en español e inglés, 13 pruebas
(`bun test`) y `tsc --noEmit` sin errores. Se distribuye como binario compilado con Bun y como
paquete `.deb` (publicados en GitHub Releases, no en el repositorio).

![Diagrama de arquitectura](img/arquitectura.png)

## Componentes

| Capa | Archivos | Responsabilidad |
|---|---|---|
| Entrada | `cli.ts` | Crea la CLI con Bunli y registra cada comando a mano. Usar `bunli.config.ts` rompe el binario compilado. |
| Comandos | `commands/*.ts` | Preguntas (`prompts`), salida y orquestación. Un archivo por comando. |
| Servicios | `services/config.service.ts` | Lee y escribe `~/.doppel/config.json`, valida con Zod y cachea 1 s. Crea la configuración solo si no existe; si es inválida, se detiene. |
| | `services/ssh.service.ts` | Parsea `~/.ssh/config` (Host, HostName, User, IdentityFile), reescribe URLs y agrega hosts con respaldo previo. |
| | `services/git.service.ts` | `git remote get-url/set-url`, `git config`, `git clone`, con validación de URL. |
| Utilidades | `lib/validation.service.ts` | Validación de hostnames, alias, usuarios, URLs, nombres de clave, rutas e IDs. |
| | `lib/profile-selection.service.ts` | Elige perfil por dominio o manualmente y aplica remoto + identidad. |
| | `lib/output.service.ts`, `lib/logging.service.ts` | Salida con chalk; log en `~/.doppel/logs/debug.log`. |
| | `lib/i18n.ts`, `lib/locales/` | Textos en/es según `LANG`. |
| Modelo | `models/profile.model.ts` | `ProfileSchema` y `AppConfigSchema` (`version: "3.0"`). |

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
docs/               documentación, identidad y diagrama
```

## Flujo típico (`clone`)

1. Extrae el host de la URL (`git@github.com:...` da `github.com`).
2. Busca perfiles cuyo `matchDomains` o alias contengan ese dominio; pregunta si hay varios.
3. Reescribe la URL con el alias del perfil y ejecuta `git clone` con argumentos en arreglo.
4. Si `autoConfigGit` está activo, fija `user.name` y `user.email` en el repositorio nuevo.

## Datos en disco

| Ruta | Permisos | Contenido |
|---|---|---|
| `~/.doppel/` | 0700 | Directorio de la herramienta |
| `~/.doppel/config.json` | 0600 | Perfiles y ajustes |
| `~/.doppel/logs/debug.log` | 0600 | Comandos, URLs, IDs y emails; sin claves |
| `~/.ssh/config` | 0600 si lo crea Doppel | Se le agregan bloques `Host` |
| `~/.ssh/config.doppel-bak-<fecha>` | 0600 | Copia previa a cada `hosts-add` |
| `~/.ssh/<clave>` | 0600 (ssh-keygen) | Claves generadas con `generate` |

## Seguridad

- Comandos externos con arreglos de argumentos (`Bun.spawn`, `child_process.spawn`) o con el escape
  de `Bun.$`. Ninguna entrada se concatena en una cadena de shell.
- Hosts y alias no pueden empezar con `-`, para que `ssh` no los lea como opciones.
- Los valores que se escriben en `~/.ssh/config` no pueden tener espacios, comillas ni saltos de
  línea (evita inyectar directivas como `ProxyCommand`).
- Las rutas de clave deben quedar dentro de `~/.ssh` (se compara con separador final).
- `audit` solo usa `stat`: no lee el contenido de las claves. Revisa los nombres típicos
  (`id_rsa`, `id_ed25519`, `id_ecdsa`, `*.pem`) y cada `IdentityFile` del config.

- Nombre y email de git no pueden tener caracteres de control, backticks ni guion inicial.

Pendiente: el parser de `~/.ssh/config` no sigue `Include` ni entiende `Match`.

## Dependencias

- Runtime: [Bun](https://bun.sh). `@bunli/utils` declara Bun 1.3.7 o superior como peer; se probó
  con 1.2.19.
- `@bunli/core` y `@bunli/tui` (declarados como `latest`; versiones fijadas en `bun.lock`).
- `zod` 3, `chalk` 5, `prompts` 2.
- Desarrollo: `typescript` 5, `@types/bun`, `@types/prompts`.

## Build y distribución

- `bun run build`: `bun build ./cli.ts --compile --outfile doppel` (binario autocontenido).
- `bun run build:deb`: compila y empaqueta con `scripts/build-deb.sh` en
  `releases/doppel-cli_1.0.0_amd64.deb` (instala `/usr/bin/doppel`).
- `doppel`, `releases/` y `deb-build/` están en `.gitignore`.
