# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun install          # Install dependencies
bun run cli.ts       # Run CLI in development (e.g. bun run cli.ts status)
bun run build        # Compile to standalone binary: ./doppel
bun test             # Run tests
```

To test a specific command during development:
```bash
bun run cli.ts <command> [args]
# e.g.: bun run cli.ts init, bun run cli.ts status, bun run cli.ts clone git@github.com:user/repo.git
```

## Architecture

Layered CLI architecture built with [Bunli](https://bunli.dev):

- **`cli.ts`** — Entry point: creates CLI instance, registers all commands manually (not via `bunli.config.ts` — required for compiled binary compatibility)
- **`commands/`** — CLI layer: handle I/O, user prompts, and orchestrate services
- **`services/`** — Business logic:
  - `config.service.ts` — CRUD for `~/.doppel/config.json` with 1s in-memory cache
  - `ssh.service.ts` — Parse/modify `~/.ssh/config`
  - `git.service.ts` — Wrapper for git operations
- **`lib/`** — Shared utilities: `constants.ts`, `validation.service.ts`, `output.service.ts`, `logging.service.ts`, `profile-selection.service.ts`
- **`models/profile.model.ts`** — Zod schemas: `ProfileSchema` and `AppConfigSchema` (version `"3.0"`)

## Data Model

Config stored at `~/.doppel/config.json`. Core type:
```ts
Profile { id, sshAlias, gitConfig: { name, email }, matchDomains?, isDefault }
AppConfig { version: "3.0", profiles: Profile[], settings: { autoConfigGit } }
```

## Key Patterns

- All commands instantiate `ConfigService` and call `load()` before use
- Use `Bun.$\`...\`` for shell commands (not `execa`)
- Use `Bun.file` for file reads/writes (not `node:fs` readFile/writeFile)
- All user-facing output goes through `OutputService` (chalk-based formatting)
- Debug logging via `LoggingService` — logs written to `~/.doppel/logs/debug.log`
- Security: use argument arrays (not string interpolation) to prevent command injection; file permissions 0600, dir permissions 0700
- Input validation centralized in `validation.service.ts`
