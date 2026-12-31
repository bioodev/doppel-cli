# AGENTS.md

CLI en TypeScript con Bun y [Bunli](https://bunli.dev) para gestionar identidades SSH y perfiles
de git. Contexto en [docs/context.md](docs/context.md); componentes en
[docs/architecture.md](docs/architecture.md).

## Comandos

```bash
bun install
bun run cli.ts <comando>     # desarrollo (p. ej. bun run cli.ts status)
bun run build                # binario ./doppel (no se versiona)
bun run build:deb            # .deb en releases/ (no se versiona)
bun test                     # pruebas en tests/
bun run typecheck            # tsc --noEmit, debe quedar sin errores
bun run audit:osv            # vulnerabilidades de dependencias (requiere el binario osv-scanner)
```

## Estructura

- `cli.ts`: registra cada comando a mano (no usar `bunli.config.ts`: rompe el binario compilado).
- `commands/`: I/O y preguntas; orquestan servicios. `keys-generate.ts` define el comando `generate`.
- `services/`: `config.service.ts` (`~/.doppel/config.json`), `ssh.service.ts` (`~/.ssh/config`),
  `git.service.ts`.
- `lib/`: validación, salida (`OutputService`), log, selección de perfil, constantes, i18n
  (`lib/locales/en.ts` define las claves; `es.ts` debe tener las mismas).
- `models/profile.model.ts`: esquemas Zod (`version: "3.0"`).

## Reglas

- **Nunca ejecutar la CLI ni las pruebas contra el HOME real.** Usar `HOME=$(mktemp -d) bun cli.ts ...`
  y `HOME=$(mktemp -d) bun test`.
- Comandos externos solo con arreglos de argumentos o `Bun.$` con interpolación; nunca cadenas de shell.
- Validar toda entrada en `lib/validation.service.ts`. Hosts y alias no pueden empezar con `-`.
- Permisos: directorios `0700`, archivos sensibles `0600`. Respaldar `~/.ssh/config` antes de editarlo.
- No leer ni registrar el contenido de claves privadas; el log no debe contener secretos.
- Un `config.json` inválido no se sobrescribe.
- Texto visible al usuario: agregar la clave en `en.ts` y `es.ts`, y mostrarlo con `OutputService`.
- Ejemplos con identidades ficticias (`work@company.com`, `personal@example.com`).
- Documentación en `docs/` (índice en [docs/README.md](docs/README.md)).
