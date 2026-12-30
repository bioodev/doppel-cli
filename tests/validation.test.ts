import { describe, expect, test } from "bun:test";
import { ValidationService as V } from "../lib/validation.service.js";

describe("ValidationService", () => {
  test("hostname: acepta nombres normales y rechaza opciones de ssh", () => {
    expect(V.validateHostname("github.com")).toBe(true);
    expect(V.validateHostname("10.0.0.5")).toBe(true);
    expect(V.validateHostname("-oProxyCommand")).toBe(false);
    expect(V.validateHostname("host name")).toBe(false);
    expect(V.validateHostname("")).toBe(false);
  });

  test("alias SSH: sin espacios, saltos de línea ni guion inicial", () => {
    expect(V.validateSSHAlias("github.com-work")).toBe(true);
    expect(V.validateSSHAlias("-F")).toBe(false);
    expect(V.validateSSHAlias("a\nHost *")).toBe(false);
  });

  test("usuario SSH", () => {
    expect(V.validateSSHUser("git")).toBe(true);
    expect(V.validateSSHUser("git\n    LogLevel DEBUG")).toBe(false);
  });

  test("URL git: solo formato git@host:ruta.git", () => {
    expect(V.validateGitUrl("git@github.com:org/repo.git")).toBe(true);
    expect(V.validateGitUrl("git@github.com:org/repo.git; echo hola")).toBe(false);
    expect(V.validateGitUrl("--upload-pack=x")).toBe(false);
  });

  test("ruta dentro de base: no acepta directorios hermanos con el mismo prefijo", () => {
    expect(V.validatePathInBase("/home/u/.ssh/work_key", "/home/u/.ssh")).toBe(true);
    expect(V.validatePathInBase("/home/u/.ssh-other/key", "/home/u/.ssh")).toBe(false);
    expect(V.validatePathInBase("/home/u/.ssh/../.bashrc", "/home/u/.ssh")).toBe(false);
    expect(V.validatePathInBase("/home/u/.ssh", "/home/u/.ssh")).toBe(false);
  });

  test("nombre de archivo de clave sin path traversal", () => {
    expect(V.validateKeyFilename("id_ed25519_work")).toBe(true);
    expect(V.validateKeyFilename("../id_rsa")).toBe(false);
    expect(V.validateKeyFilename("a/b")).toBe(false);
  });

  test("ID de perfil", () => {
    expect(V.validateProfileId("work")).toBe(true);
    expect(V.validateProfileId("work profile")).toBe(false);
    expect(V.validateProfileId("")).toBe(false);
  });
});
