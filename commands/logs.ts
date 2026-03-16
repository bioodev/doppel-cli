import { defineCommand, option } from "@bunli/core";
import { z } from "zod";
import { readFile } from "fs/promises";
import { LoggingService } from "../lib/logging.service.js";
import { OutputService } from "../lib/output.service.js";
import { t, tf } from "../lib/i18n.js";
import { spawn } from "child_process";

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
      OutputService.success(t("LOGS_CLEARED"));
      return;
    }

    OutputService.section("📋", t("LOGS_SECTION"));
    OutputService.info(t("LABEL_FILE"), logPath);

    try {
      const content = await readFile(logPath, "utf-8");

      if (!content.trim()) {
        OutputService.muted(t("LOGS_EMPTY"));
        return;
      }

      const lines = content.split("\n").filter(line => line.trim());
      const tailCount = flags.lines ? parseInt(flags.lines, 10) : 50;
      const linesToShow = lines.slice(-tailCount);

      if (flags.follow) {
        OutputService.info(t("LABEL_FOLLOW_MODE"), "Ctrl+C");
        OutputService.separator();

        linesToShow.forEach(line => console.log(line));

        const tail = spawn("tail", ["-f", logPath], { stdio: "inherit" });

        tail.on("error", (err) => {
          OutputService.error(t("LOGS_FOLLOW_ERROR"));
          LoggingService.error("Failed to follow logs", err).catch(() => {});
        });

        process.on("SIGINT", () => {
          tail.kill();
          process.exit(0);
        });

      } else {
        linesToShow.forEach(line => console.log(line));
      }

      OutputService.separator();
      OutputService.muted(tf("LOGS_SHOWING", { shown: linesToShow.length, total: lines.length }));
      OutputService.muted(t("LOGS_TIP_FOLLOW"));
      OutputService.muted(t("LOGS_TIP_CLEAR"));

    } catch (error) {
      OutputService.error(t("LOGS_READ_ERROR"));
      await LoggingService.error("Failed to read logs", error);
    }
  }
});
