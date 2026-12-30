import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, mkdirSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

// HOME temporal: estas pruebas nunca tocan el ~/.ssh real
const fakeHome = mkdtempSync(join(tmpdir(), "doppel-test-"));
const realHome = process.env.HOME;
let SSHService: typeof import("../services/ssh.service.js").SSHService;

beforeAll(async () => {
  process.env.HOME = fakeHome;
  ({ SSHService } = await import("../services/ssh.service.js"));
  // Salvaguarda: abortar si el servicio no apunta al HOME temporal
  if (!SSHService.sshDir().startsWith(fakeHome)) throw new Error("SSHService no usa el HOME temporal");
});

afterAll(() => {
  process.env.HOME = realHome;
  rmSync(fakeHome, { recursive: true, force: true });
});

const sshDir = () => join(fakeHome, ".ssh");
const mode = (p: string) => statSync(p).mode & 0o777;

describe("SSHService", () => {
  test("rewriteGitUrl y extractDomain", () => {
    const url = "git@github.com:company/project.git";
    expect(SSHService.extractDomain(url)).toBe("github.com");
    expect(SSHService.rewriteGitUrl(url, "github.com-work")).toBe("git@github.com-work:company/project.git");
    expect(SSHService.extractBaseDomain("github.com-work")).toBe("github.com");
  });

  test("addHost crea ~/.ssh (0700) y config (0600) si no existen", async () => {
    const backup = await SSHService.addHost({
      Host: "github.com-work",
      HostName: "github.com",
      User: "git",
      IdentityFile: join(sshDir(), "work_key"),
    });
    expect(backup).toBeNull();
    expect(mode(sshDir())).toBe(0o700);
    expect(mode(join(sshDir(), "config"))).toBe(0o600);
    const hosts = await SSHService.parseConfig();
    expect(hosts.map(h => h.Host)).toEqual(["github.com-work"]);
  });

  test("addHost respalda el config existente antes de modificarlo", async () => {
    const backup = await SSHService.addHost({ Host: "gitlab.com-personal", HostName: "gitlab.com", User: "git" });
    expect(backup).not.toBeNull();
    expect(mode(backup!)).toBe(0o600);
    expect(readFileSync(backup!, "utf-8")).not.toContain("gitlab.com-personal");
    expect(readdirSync(sshDir()).filter(f => f.startsWith("config.doppel-bak-")).length).toBe(1);
  });

  test("addHost rechaza alias duplicados", async () => {
    await expect(SSHService.addHost({ Host: "github.com-work", HostName: "github.com" })).rejects.toThrow();
  });

  test("addHost rechaza valores que inyectarían directivas", async () => {
    await expect(
      SSHService.addHost({ Host: "x", HostName: "github.com", User: "git\n    LogLevel DEBUG3" })
    ).rejects.toThrow();
    expect(readFileSync(join(sshDir(), "config"), "utf-8")).not.toContain("LogLevel");
  });

  test("parseConfig tolera hosts sin HostName", async () => {
    mkdirSync(sshDir(), { recursive: true });
    writeFileSync(join(sshDir(), "config"), "Host solo-alias\n    User git\n");
    const hosts = await SSHService.parseConfig();
    expect(hosts[0]?.Host).toBe("solo-alias");
  });
});
