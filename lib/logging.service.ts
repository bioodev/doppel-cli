import { appendFile, mkdir } from "fs/promises";
import { join, dirname } from "path";
import { homedir } from "os";
import { existsSync } from "fs";
import { CONFIG_DIR, DIR_PERMISSIONS, FILE_PERMISSIONS } from "./constants.js";

const LOGS_DIR = join(homedir(), CONFIG_DIR, "logs");
const LOG_FILE = join(LOGS_DIR, "debug.log");

export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
}

export class LoggingService {
  private static ensureLogDir = async (): Promise<void> => {
    if (!existsSync(LOGS_DIR)) {
      await mkdir(LOGS_DIR, { recursive: true, mode: DIR_PERMISSIONS });
    }
  };

  private static formatMessage = (
    level: LogLevel,
    message: string,
    meta?: Record<string, unknown>
  ): string => {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : "";
    return `[${timestamp}] [${level}] ${message}${metaStr}\n`;
  };

  static async debug(message: string, meta?: Record<string, unknown>): Promise<void> {
    await this.ensureLogDir();
    const logEntry = this.formatMessage(LogLevel.DEBUG, message, meta);
    await appendFile(LOG_FILE, logEntry, { mode: FILE_PERMISSIONS });
  }

  static async info(message: string, meta?: Record<string, unknown>): Promise<void> {
    await this.ensureLogDir();
    const logEntry = this.formatMessage(LogLevel.INFO, message, meta);
    await appendFile(LOG_FILE, logEntry, { mode: FILE_PERMISSIONS });
  }

  static async warn(message: string, meta?: Record<string, unknown>): Promise<void> {
    await this.ensureLogDir();
    const logEntry = this.formatMessage(LogLevel.WARN, message, meta);
    await appendFile(LOG_FILE, logEntry, { mode: FILE_PERMISSIONS });
  }

  static async error(
    message: string,
    error?: Error | unknown,
    meta?: Record<string, unknown>
  ): Promise<void> {
    await this.ensureLogDir();
    const errorMeta = {
      ...meta,
      error: error instanceof Error ? {
        message: error.message,
        stack: error.stack,
        name: error.name,
      } : error,
    };
    const logEntry = this.formatMessage(LogLevel.ERROR, message, errorMeta);
    await appendFile(LOG_FILE, logEntry, { mode: FILE_PERMISSIONS });
  }

  static async logCommand(command: string, args?: Record<string, unknown>): Promise<void> {
    await this.info(`Command executed: ${command}`, { args });
  }

  static async getLogPath(): Promise<string> {
    await this.ensureLogDir();
    return LOG_FILE;
  }
}
