# Especificación inicial (marzo de 2026)

Resumen de las notas con que empezó el proyecto. El código actual es la referencia; esto queda
como registro de la intención original y de lo que cambió.

## Origen

La primera especificación se llamó *SSH-Manager v3*. Proponía una CLI en Bun con Bunli y Zod para
manejar varias cuentas de GitHub/GitLab y servidores SSH desde un punto, con tres principios:
automatizar en lugar de confiar en la memoria, separar interfaz y lógica, y dar herramientas de
diagnóstico. Después se renombró a **Doppel** (de *Doppelgänger*), con el lema
*"Your code, another identity."*

## Diseño propuesto

- Capas: comandos (Bunli) → servicios (`GitService`, `SSHService`, `ConfigService`) →
  infraestructura (`Bun.$`, `fs/promises`, `Bun.spawn`).
- Modelo `Profile { id, sshAlias, gitConfig: { name, email }, matchDomains?, isDefault }` y
  `AppConfig { version: "3.0", profiles, settings: { autoConfigGit } }`. Se conserva tal cual.
- Núcleo: `init`, `clone`, `link`, `status`, `switch`.
- Recorrido de uso: `init` detecta `github.com-work` y `github.com-personal`; `clone` reescribe la
  URL al alias y fija el email; `status` informa si está sincronizado; `switch` corrige.
- Hoja de ruta "v4": `hosts add`, `audit`, `tunnel`, `keys generate`.

## Qué cambió al implementarla

- El código quedó en la raíz (`commands/`, `services/`, `lib/`, `models/`) y no en `src/`.
- Los comandos se registran a mano en `cli.ts`, porque el binario compilado no carga `bunli.config.ts`.
- Se usó `prompts` en lugar de los componentes de `@bunli/tui` para las preguntas.
- La hoja de ruta v4 se implementó entera, con nombres planos: `hosts-add`, `hosts-list`, `audit`,
  `tunnel`, `generate`. Se agregaron `logs` y la traducción español/inglés.
- `clone` recibe la URL con `--url`, no como argumento posicional.
- `status` compara solo el email (la especificación comparaba también el nombre).
- La especificación instalaba con `bun install -g`; la distribución final es un binario y un `.deb`.
- Se añadieron validación de entradas, permisos 0600/0700, respaldo de `~/.ssh/config` y pruebas.
