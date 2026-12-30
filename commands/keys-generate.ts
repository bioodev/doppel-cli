import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { spawn } from "child_process";
import { OutputService } from "../lib/output.service.js";
import { ValidationService } from "../lib/validation.service.js";
import { SSH_DIR, DIR_PERMISSIONS } from "../lib/constants.js";
import { mkdir } from "fs/promises";
import { t } from "../lib/i18n.js";
import { join, basename, resolve } from "path";
import { homedir } from "os";

export default defineCommand({
  name: "generate",
  description: "Genera una nueva clave SSH",
  handler: async () => {
    OutputService.section("🔑", t("KEYS_SECTION"));

    const keyType = await prompts({
      type: 'select',
      name: 'value',
      message: t("KEYS_TYPE_PROMPT"),
      choices: [
        { title: t("KEYS_TYPE_ED25519"), value: 'ed25519' },
        { title: t("KEYS_TYPE_RSA"), value: 'rsa' },
      ]
    });

    if (!keyType.value) {
      OutputService.warning(t("CANCELLED"));
      return;
    }

    const filename = await prompts({
      type: 'text',
      name: 'value',
      message: t("KEYS_FILENAME_PROMPT"),
      initial: keyType.value === 'ed25519' ? 'id_ed25519' : 'id_rsa',
      validate: (value: string) => {
        if (!ValidationService.validateKeyFilename(value)) {
          return t("KEYS_FILENAME_INVALID");
        }
        return true;
      }
    });

    if (!filename.value) {
      OutputService.warning(t("CANCELLED"));
      return;
    }

    const comment = await prompts({
      type: 'text',
      name: 'value',
      message: t("KEYS_COMMENT_PROMPT")
    });

    const sshDir = join(homedir(), SSH_DIR);

    const safeFilename = basename(filename.value);
    const keyPath = resolve(sshDir, safeFilename);

    if (!ValidationService.validatePathInBase(keyPath, sshDir)) {
      OutputService.error(t("KEYS_PATH_ERROR"));
      return;
    }

    // ~/.ssh debe existir con 0700 (ssh-keygen ya crea la clave privada con 0600)
    await mkdir(sshDir, { recursive: true, mode: DIR_PERMISSIONS });

    OutputService.info(t("KEYS_GENERATING"), keyPath);
    OutputService.separator();

    const args = ['-t', keyType.value, '-f', keyPath];
    if (comment.value) {
      args.push('-C', comment.value);
    }

    const keygen = spawn('ssh-keygen', args, { stdio: 'inherit' });

    keygen.on('close', (code) => {
      if (code === 0) {
        OutputService.success(t("KEYS_SUCCESS"));

        const pubKeyPath = `${keyPath}.pub`;
        OutputService.info(t("KEYS_PUBKEY_LABEL"), `(${pubKeyPath}):`);
        OutputService.separator();

        const cat = spawn('cat', [pubKeyPath], { stdio: 'pipe' });
        cat.stdout.on('data', (data) => {
          console.log(data.toString().trim());
        });

        cat.on('close', () => {
          OutputService.separator();
          console.log(t("KEYS_NEXT_STEPS_HEADER"));
          console.log(t("KEYS_NEXT_STEP_1"));
          console.log(t("KEYS_NEXT_STEP_2"));
          OutputService.muted(t("KEYS_NEXT_STEP_3"));
        });
      } else {
        OutputService.error(t("KEYS_ERROR"));
      }
    });
  }
});
