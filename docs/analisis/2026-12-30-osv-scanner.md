# Análisis de dependencias con OSV-Scanner

- **Fecha:** 2026-12-30
- **Herramienta:** osv-scanner v2.8.1 (osv-scalibr 0.5.4), base de datos de osv.dev consultada en línea.
- **Comando:** `osv-scanner scan source -r .`
- **Repositorio:** doppel-cli

## Resumen

| Severidad | Antes | Después |
|---|---|---|
| Críticas | 1 | 0 |
| Altas | 15 | 2 |
| Medias | 2 | 1 |
| Bajas | 1 | 0 |
| Sin puntuación | 1 | 1 |
| **Total de vulnerabilidades** | **20** | **4** |
| Paquetes afectados | 8 | 4 |

La severidad es la que reporta osv-scanner (CVSS máximo del grupo de alias). Los recuentos cuentan avisos (GHSA/RUSTSEC) por paquete y versión, de modo que un mismo paquete en dos versiones cuenta dos veces.

## Archivos analizados

`bun.lock` (formato texto de Bun, reconocido por OSV-Scanner v2). No hay otros manifiestos.

## Arreglos aplicados

Sin cambios de código; solo `overrides` en `package.json` y el `bun.lock` resultante.

- `shell-quote` 1.8.3 → 1.12.1 (aviso crítico 9.2 y uno alto; dependencia transitiva de `react-devtools-core`).
- `diff` 8.0.2 → 8.0.4.
- `ws` 8.19.0 → 8.23.4. **Nota:** Bun aplica `overrides` por nombre a todas las copias, así que `react-devtools-core` (dependencia opcional de `@opentui/react`, solo para herramientas de desarrollo) pasó de `ws` 7.5.10 a 8.23.4, un salto mayor en un camino que la CLI no usa. Si se prefiere evitarlo, quitar la clave `ws` de `overrides`.
- Script `audit:osv` en `package.json` (requiere el binario `osv-scanner`).

## Verificación

- `bun test` (con `HOME` temporal): 13 pruebas, 0 fallos (igual que antes).
- `bun run typecheck`: sin errores (igual que antes).
- `bun build ./cli.ts --compile` produce un binario que arranca (`--help` lista los comandos).

## Decisiones pendientes

- `zod` 4.6 (cubre las dos copias; mayor para la copia 3.x de `jimp`).
- `file-type` 21 y el paquete `bun` 1.4.4 (aviso sin puntuación).

## CI pendiente

Este repositorio no tiene workflows en `.github/workflows/` (su espejo a GitHub no tiene permiso para crearlos). Propuesta para agregar a mano desde GitHub:

```yaml
name: OSV-Scanner
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '30 12 * * 1'
permissions:
  contents: read
jobs:
  scan-scheduled:
    if: github.event_name != 'pull_request'
    permissions: { actions: read, contents: read, security-events: write }
    uses: google/osv-scanner-action/.github/workflows/osv-scanner-reusable.yml@v2.8.1
  scan-pr:
    if: github.event_name == 'pull_request'
    permissions: { actions: read, contents: read, security-events: write }
    uses: google/osv-scanner-action/.github/workflows/osv-scanner-reusable-pr.yml@v2.8.1
```

## Hallazgos restantes

| Paquete | Versión | IDs (OSV) | Severidad (CVSS máx.) | Entorno | Corregido en | Motivo para no arreglar |
|---|---|---|---|---|---|---|
| `zod` | 3.25.76 | GHSA-mrhx-c7xc-m3w5 | Alta (8.2) | prod | 4.6.6 | Copia de `jimp` (vía `@opentui/core`); el arreglo es zod 4 (mayor). |
| `zod` | 4.3.6 | GHSA-mrhx-c7xc-m3w5 | Alta (8.2) | prod | 4.6.6 | Copia de `@bunli/core`/`@bunli/runtime` (declarados como `latest`); no hay arreglo en la serie 4.3, hay que esperar a que Bunli suba su dependencia o forzar 4.6 (minor, pendiente de probar). |
| `file-type` | 16.5.4 | GHSA-5v7r-6r5c-r473 | Media (5.3) | prod | 21.3.1 | Copia de `jimp` (vía `@opentui/core`); el arreglo es file-type 21 (mayor). Solo se usa en la ruta de imágenes del TUI. |
| `bun` | 1.3.10 | GHSA-663w-cv8g-jj2p | Sin puntuación | prod | 1.4.4 | Paquete npm `bun` que entra como peer de `@bunli/utils`; un `overrides` no lo cambia con bun 1.2.19. No es el binario con el que se compila el proyecto. |


## Cómo reproducir

```bash
osv-scanner scan source -r .                       # tabla
osv-scanner scan source -r . --format json > /tmp/osv.json
```

Requiere el binario `osv-scanner` (https://google.github.io/osv-scanner/); no es una dependencia del proyecto. Los resultados cambian con el tiempo porque la base de avisos se actualiza.
