import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { spawn } from "child_process";
import { OutputService } from "../lib/output.service.js";
import { ValidationService } from "../lib/validation.service.js";
import { SSH_DIR } from "../lib/constants.js";
import { join, basename, resolve } from "path";
import { homedir } from "os";

export default defineCommand({
  name: "generate",
  description: "Genera una nueva clave SSH",
  handler: async () => {
    OutputService.section("🔑", "Generar Clave SSH");

    const keyType = await prompts({
      type: 'select',
      name: 'value',
      message: 'Tipo de clave:',
      choices: [
        { title: 'Ed25519 (Recomendado, más seguro)', value: 'ed25519' },
        { title: 'RSA 4096 bits (Compatible con todo)', value: 'rsa' },
      ]
    });

    if (!keyType.value) {
      OutputService.warning("Cancelado");
      return;
    }

    const filename = await prompts({
      type: 'text',
      name: 'value',
      message: 'Nombre del archivo (ej: id_ed25519_work):',
      initial: keyType.value === 'ed25519' ? 'id_ed25519' : 'id_rsa',
      validate: (value: string) => {
        if (!ValidationService.validateKeyFilename(value)) {
          return 'Nombre inválido. Solo usa alfanuméricos, guiones y puntos. No se permiten rutas relativas.';
        }
        return true;
      }
    });

    if (!filename.value) {
      OutputService.warning("Cancelado");
      return;
    }

    const comment = await prompts({
      type: 'text',
      name: 'value',
      message: 'Comentario (opcional, ej: tu@email.com):'
    });

    const sshDir = join(homedir(), SSH_DIR);

    // Sanitizar filename para prevenir path traversal
    const safeFilename = basename(filename.value);
    const keyPath = resolve(sshDir, safeFilename);

    // Verificar que el path resultante está dentro de .ssh
    if (!ValidationService.validatePathInBase(keyPath, sshDir)) {
      OutputService.error("Intento de escribir fuera del directorio .ssh");
      return;
    }

    OutputService.info("Generando clave en", keyPath);
    OutputService.separator();

    const args = ['-t', keyType.value, '-f', keyPath];
    if (comment.value) {
      args.push('-C', comment.value);
    }

    const keygen = spawn('ssh-keygen', args, { stdio: 'inherit' });

    keygen.on('close', (code) => {
      if (code === 0) {
        OutputService.success("Clave generada correctamente");

        // Mostrar la clave pública
        const pubKeyPath = `${keyPath}.pub`;
        OutputService.info("Clave pública", `(${pubKeyPath}):`);
        OutputService.separator();

        const cat = spawn('cat', [pubKeyPath], { stdio: 'pipe' });
        cat.stdout.on('data', (data) => {
          console.log(data.toString().trim());
        });

        cat.on('close', () => {
          OutputService.separator();
          console.log("\n💡 Siguientes pasos:");
          console.log("   1. Copia la clave pública arriba");
          console.log("   2. Agrégala a tu servidor/GitHub/GitLab");
          OutputService.muted("   3. Ejecuta 'doppel hosts add' para configurar el host");
        });
      } else {
        OutputService.error("Error al generar la clave");
      }
    });
  }
});
