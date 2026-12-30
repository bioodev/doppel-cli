# Contexto

## Propósito

Quien trabaja con varias cuentas de GitHub o GitLab en un mismo equipo tiene que recordar dos
cosas por repositorio: usar el alias SSH con la clave correcta y configurar `user.name` y
`user.email` locales. Si se olvida, se empuja con la cuenta equivocada o los commits quedan con el
correo de otra identidad. Doppel automatiza esas dos cosas a partir de perfiles.

El nombre viene de *Doppelgänger* (el doble): la misma persona con una identidad distinta según el
proyecto.

Principios que guiaron el diseño:

1. Automatizar en lugar de confiar en la memoria.
2. Separar la interfaz (comandos) de la lógica (servicios).
3. Ofrecer diagnóstico: ver el estado y auditar permisos.

## Audiencia

Desarrolladores en Linux con más de una cuenta de git hosting (trabajo, personal, clientes) que ya
usan claves SSH.

## Alcance

Incluye:

- Perfiles en `~/.doppel/config.json` creados desde `~/.ssh/config` (`init`).
- Clonar, vincular y cambiar la identidad de repositorios (`clone`, `link`, `switch`, `status`).
- Agregar y listar hosts en `~/.ssh/config` (`hosts-add`, `hosts-list`).
- Auditoría de permisos (`audit`), generación de claves (`generate`) y túneles (`tunnel`).
- Log de depuración (`logs`) y mensajes en español e inglés.

No incluye: URLs HTTPS, edición o borrado de perfiles y hosts, agregar claves al `ssh-agent`,
Windows o macOS (no probados), ni un modo no interactivo.

## Glosario

- **Perfil**: identidad con ID corto (`work`), alias SSH y nombre/email de git.
- **Alias SSH**: nombre de un bloque `Host` en `~/.ssh/config` (`github.com-work`) que apunta al
  HostName real (`github.com`) con una `IdentityFile` concreta.
- **Reescritura de URL**: cambiar `git@github.com:org/repo.git` por
  `git@github.com-work:org/repo.git` para que SSH use el alias.
- **Sincronizado**: el `user.email` local del repositorio coincide con el del perfil de su remoto.
- **matchDomains**: dominios con que se asocia un perfil para elegirlo al clonar.
