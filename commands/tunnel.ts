import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { OutputService } from "../lib/output.service.js";
import { ValidationService } from "../lib/validation.service.js";
import { t, tf } from "../lib/i18n.js";
import { spawn } from "child_process";

export default defineCommand({
  name: "tunnel",
  description: "Crea un túnel SSH forwards",
  handler: async () => {
    OutputService.section("🚇", t("TUNNEL_SECTION"));

    const type = await prompts({
      type: 'select',
      name: 'value',
      message: t("TUNNEL_TYPE_PROMPT"),
      choices: [
        { title: t("TUNNEL_TYPE_LOCAL"), value: 'local' },
        { title: t("TUNNEL_TYPE_REMOTE"), value: 'remote' },
        { title: t("TUNNEL_TYPE_DYNAMIC"), value: 'dynamic' }
      ]
    });

    if (!type.value) {
      OutputService.warning(t("CANCELLED"));
      return;
    }

    const sshHost = await prompts({
      type: 'text',
      name: 'value',
      message: t("TUNNEL_SSH_HOST_PROMPT"),
      validate: (value: string) => {
        if (!value) return t("TUNNEL_HOST_REQUIRED");
        if (!ValidationService.validateHostname(value)) return t("TUNNEL_HOSTNAME_INVALID");
        return true;
      }
    });

    if (!sshHost.value) {
      OutputService.warning(t("CANCELLED"));
      return;
    }

    let args: string[] = [];

    if (type.value === 'local') {
      const localPort = await prompts({
        type: 'number',
        name: 'value',
        message: t("TUNNEL_LOCAL_PORT_PROMPT"),
        validate: (value: number) => ValidationService.validatePort(value) ? true : t("TUNNEL_PORT_INVALID")
      });

      const remoteHost = await prompts({
        type: 'text',
        name: 'value',
        message: t("TUNNEL_REMOTE_HOST_PROMPT"),
        initial: 'localhost',
        validate: (value: string) => {
          if (!value) return t("TUNNEL_HOST_REQUIRED");
          if (!ValidationService.validateHostname(value)) return t("TUNNEL_HOSTNAME_INVALID");
          return true;
        }
      });

      const remotePort = await prompts({
        type: 'number',
        name: 'value',
        message: t("TUNNEL_REMOTE_PORT_PROMPT"),
        validate: (value: number) => ValidationService.validatePort(value) ? true : t("TUNNEL_PORT_INVALID")
      });

      if (!localPort.value || !remotePort.value) {
        OutputService.warning(t("CANCELLED"));
        return;
      }

      args = ['-L', `${localPort.value}:${remoteHost.value}:${remotePort.value}`];

      OutputService.separator();
      OutputService.info(t("TUNNEL_CMD_GENERATED"), `ssh -L ${localPort.value}:${remoteHost.value}:${remotePort.value} ${sshHost.value}`);
      OutputService.separator();
      OutputService.success(tf("TUNNEL_ACCESS_LOCAL", { lport: localPort.value, rhost: remoteHost.value, rport: remotePort.value }));
      OutputService.separator();

    } else if (type.value === 'remote') {
      const remotePort = await prompts({
        type: 'number',
        name: 'value',
        message: t("TUNNEL_REMOTE_PORT_PROMPT"),
        validate: (value: number) => ValidationService.validatePort(value) ? true : t("TUNNEL_PORT_INVALID")
      });

      const localHost = await prompts({
        type: 'text',
        name: 'value',
        message: t("TUNNEL_LOCAL_HOST_PROMPT"),
        initial: 'localhost',
        validate: (value: string) => {
          if (!value) return t("TUNNEL_HOST_REQUIRED");
          if (!ValidationService.validateHostname(value)) return t("TUNNEL_HOSTNAME_INVALID");
          return true;
        }
      });

      const localPort = await prompts({
        type: 'number',
        name: 'value',
        message: t("TUNNEL_LOCAL_PORT_PROMPT"),
        validate: (value: number) => ValidationService.validatePort(value) ? true : t("TUNNEL_PORT_INVALID")
      });

      if (!remotePort.value || !localPort.value) {
        OutputService.warning(t("CANCELLED"));
        return;
      }

      args = ['-R', `${remotePort.value}:${localHost.value}:${localPort.value}`];

      OutputService.separator();
      OutputService.info(t("TUNNEL_CMD_GENERATED"), `ssh -R ${remotePort.value}:${localHost.value}:${localPort.value} ${sshHost.value}`);
      OutputService.separator();
      OutputService.success(tf("TUNNEL_ACCESS_REMOTE", { rport: remotePort.value, lhost: localHost.value, lport: localPort.value }));
      OutputService.separator();

    } else if (type.value === 'dynamic') {
      const localPort = await prompts({
        type: 'number',
        name: 'value',
        message: t("TUNNEL_SOCKS_PORT_PROMPT"),
        initial: '1080',
        validate: (value: number) => ValidationService.validatePort(value) ? true : t("TUNNEL_PORT_INVALID")
      });

      if (!localPort.value) {
        OutputService.warning(t("CANCELLED"));
        return;
      }

      args = ['-D', localPort.value.toString()];

      OutputService.separator();
      OutputService.info(t("TUNNEL_CMD_GENERATED"), `ssh -D ${localPort.value} ${sshHost.value}`);
      OutputService.separator();
      OutputService.success(tf("TUNNEL_SOCKS_PROXY", { port: localPort.value }));
      OutputService.separator();
    }

    const execute = await prompts({
      type: 'confirm',
      name: 'value',
      message: t("TUNNEL_CONFIRM_EXECUTE"),
      initial: false
    });

    if (execute.value) {
      console.log(t("TUNNEL_STARTING"));

      const tunnelArgs = [...args, sshHost.value];
      const tunnel = spawn('ssh', tunnelArgs, { stdio: 'inherit' });

      tunnel.on('close', (code) => {
        console.log(tf("TUNNEL_TERMINATED", { code: code ?? 0 }));
      });
    } else {
      OutputService.muted(t("TUNNEL_NOT_EXECUTED"));
    }
  }
});
