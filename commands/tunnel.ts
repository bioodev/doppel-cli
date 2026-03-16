import { defineCommand } from "@bunli/core";
import prompts from "prompts";
import { OutputService } from "../lib/output.service.js";
import { ValidationService } from "../lib/validation.service.js";
import { spawn } from "child_process";

export default defineCommand({
  name: "tunnel",
  description: "Crea un túnel SSH forwards",
  handler: async () => {
    OutputService.section("🚇", "Crear Túnel SSH");

    const type = await prompts({
      type: 'select',
      name: 'value',
      message: 'Tipo de túnel:',
      choices: [
        { title: 'Local (-L) - Forward local port to remote', value: 'local' },
        { title: 'Remote (-R) - Forward remote port to local', value: 'remote' },
        { title: 'Dynamic (-D) - SOCKS proxy', value: 'dynamic' }
      ]
    });

    if (!type.value) {
      OutputService.warning("Cancelado");
      return;
    }

    const sshHost = await prompts({
      type: 'text',
      name: 'value',
      message: 'Host SSH (ej: server.com):',
      validate: (value: string) => {
        if (!value) return 'El host es requerido';
        if (!ValidationService.validateHostname(value)) return 'Hostname inválido';
        return true;
      }
    });

    if (!sshHost.value) {
      OutputService.warning("Cancelado");
      return;
    }

    let args: string[] = [];

    if (type.value === 'local') {
      const localPort = await prompts({
        type: 'number',
        name: 'value',
        message: 'Puerto local:',
        validate: (value: number) => ValidationService.validatePort(value) ? true : 'Puerto inválido (1-65535)'
      });

      const remoteHost = await prompts({
        type: 'text',
        name: 'value',
        message: 'Host remoto (ej: localhost):',
        initial: 'localhost',
        validate: (value: string) => {
          if (!value) return 'El host es requerido';
          if (!ValidationService.validateHostname(value)) return 'Hostname inválido';
          return true;
        }
      });

      const remotePort = await prompts({
        type: 'number',
        name: 'value',
        message: 'Puerto remoto:',
        validate: (value: number) => ValidationService.validatePort(value) ? true : 'Puerto inválido (1-65535)'
      });

      if (!localPort.value || !remotePort.value) {
        OutputService.warning("Cancelado");
        return;
      }

      args = ['-L', `${localPort.value}:${remoteHost.value}:${remotePort.value}`];

      OutputService.separator();
      OutputService.info("Comando generado", `ssh -L ${localPort.value}:${remoteHost.value}:${remotePort.value} ${sshHost.value}`);
      OutputService.separator();
      OutputService.success(`Acceso local: localhost:${localPort.value} → ${remoteHost.value}:${remotePort.value}`);
      OutputService.separator();

    } else if (type.value === 'remote') {
      const remotePort = await prompts({
        type: 'number',
        name: 'value',
        message: 'Puerto remoto:',
        validate: (value: number) => ValidationService.validatePort(value) ? true : 'Puerto inválido (1-65535)'
      });

      const localHost = await prompts({
        type: 'text',
        name: 'value',
        message: 'Host local (ej: localhost):',
        initial: 'localhost',
        validate: (value: string) => {
          if (!value) return 'El host es requerido';
          if (!ValidationService.validateHostname(value)) return 'Hostname inválido';
          return true;
        }
      });

      const localPort = await prompts({
        type: 'number',
        name: 'value',
        message: 'Puerto local:',
        validate: (value: number) => ValidationService.validatePort(value) ? true : 'Puerto inválido (1-65535)'
      });

      if (!remotePort.value || !localPort.value) {
        OutputService.warning("Cancelado");
        return;
      }

      args = ['-R', `${remotePort.value}:${localHost.value}:${localPort.value}`];

      OutputService.separator();
      OutputService.info("Comando generado", `ssh -R ${remotePort.value}:${localHost.value}:${localPort.value} ${sshHost.value}`);
      OutputService.separator();
      OutputService.success(`Acceso remoto: servidor:${remotePort.value} → ${localHost.value}:${localPort.value}`);
      OutputService.separator();

    } else if (type.value === 'dynamic') {
      const localPort = await prompts({
        type: 'number',
        name: 'value',
        message: 'Puerto local (SOCKS proxy):',
        initial: '1080',
        validate: (value: number) => ValidationService.validatePort(value) ? true : 'Puerto inválido (1-65535)'
      });

      if (!localPort.value) {
        OutputService.warning("Cancelado");
        return;
      }

      args = ['-D', localPort.value.toString()];

      OutputService.separator();
      OutputService.info("Comando generado", `ssh -D ${localPort.value} ${sshHost.value}`);
      OutputService.separator();
      OutputService.success(`SOCKS proxy: localhost:${localPort.value}`);
      OutputService.separator();
    }

    const execute = await prompts({
      type: 'confirm',
      name: 'value',
      message: '¿Ejecutar el túnel ahora?',
      initial: false
    });

    if (execute.value) {
      console.log("\n🚇 Iniciando túnel... (Ctrl+C para terminar)\n");

      // Usar array de argumentos en lugar de shell string para evitar inyección
      const tunnelArgs = [...args, sshHost.value];
      const tunnel = spawn('ssh', tunnelArgs, { stdio: 'inherit' });

      tunnel.on('close', (code) => {
        console.log(`\nTúnel terminado con código ${code}`);
      });
    } else {
      OutputService.muted("Comando no ejecutado. Copia y ejecuta manualmente cuando lo necesites.");
    }
  }
});
