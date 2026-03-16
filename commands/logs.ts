import { defineCommand, option } from "@bunli/core";
import { z } from "zod";
import { readFile, watch } from "fs/promises";
import { LoggingService } from "../lib/logging.service.js";
import { OutputService } from "../lib/output.service.js";
import { existsSync } from "fs";
import { spawn } from "child_process";
import { join } from "path";

export default defineCommand({
  name: "logs",
  description: "Muestra los logs de debug de Doppel",
  options: {
    lines: option(z.string().optional(), {
      description: "Número de líneas a mostrar (default: 50)"
    }),
    clear: option(z.boolean().optional(), {
      description: "Limpiar el archivo de logs"
    }),
    follow: option(z.boolean().optional(), {
      description: "Seguir el archivo de logs en tiempo real (como tail -f)"
    })
  },
  handler: async ({ flags }) => {
    const logPath = await LoggingService.getLogPath();

    if (flags.clear) {
      const { writeFile } = await import("fs/promises");
      await writeFile(logPath, "");
      OutputService.success("Logs limpiados");
      return;
    }

    OutputService.section("📋", "Logs de Doppel");
    OutputService.info("Archivo", logPath);

    try {
      const content = await readFile(logPath, "utf-8");

      if (!content.trim()) {
        OutputService.muted("No hay logs aún.");
        return;
      }

      const lines = content.split("\n").filter(line => line.trim());
      const tailCount = flags.lines ? parseInt(flags.lines, 10) : 50;
      const linesToShow = lines.slice(-tailCount);

      if (flags.follow) {
        OutputService.info("Modo follow", "Ctrl+C para salir");
        OutputService.separator();

        // Mostrar las últimas líneas primero
        linesToShow.forEach(line => console.log(line));

        // Luego seguir el archivo usando spawn con tail
        const tail = spawn("tail", ["-f", logPath], { stdio: "inherit" });

        tail.on("error", (err) => {
          OutputService.error("No se pudo seguir el archivo de logs");
          LoggingService.error("Failed to follow logs", err).catch(() => {});
        });

        // Manejar Ctrl+C
        process.on("SIGINT", () => {
          tail.kill();
          process.exit(0);
        });

      } else {
        linesToShow.forEach(line => console.log(line));
      }

      OutputService.separator();
      OutputService.muted(`Mostrando ${linesToShow.length} de ${lines.length} líneas totales`);
      OutputService.muted("Usa --follow para ver logs en tiempo real");
      OutputService.muted("Usa --clear para limpiar los logs");

    } catch (error) {
      OutputService.error("No se pudo leer el archivo de logs");
      await LoggingService.error("Failed to read logs", error);
    }
  }
});
