#!/bin/bash
set -e

# Resolver raíz del proyecto (un nivel arriba de scripts/)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "${SCRIPT_DIR}")"

# Variables
VERSION="1.0.0"
ARCH="amd64"
PACKAGE_NAME="doppel-cli"
BUILD_DIR="${ROOT_DIR}/deb-build"
RELEASES_DIR="${ROOT_DIR}/releases"
PACKAGE_DIR="${BUILD_DIR}/${PACKAGE_NAME}_${VERSION}_${ARCH}"
DEBIAN_DIR="${PACKAGE_DIR}/DEBIAN"
USR_DIR="${PACKAGE_DIR}/usr"
BIN_DIR="${USR_DIR}/bin"
SHARE_DIR="${USR_DIR}/share/${PACKAGE_NAME}"

echo "📦 Creando paquete .deb para ${PACKAGE_NAME} v${VERSION}..."

# Verificar que el binario existe
if [ ! -f "${ROOT_DIR}/doppel" ]; then
  echo "❌ Error: binario 'doppel' no encontrado. Ejecuta 'bun run build' primero."
  exit 1
fi

# Limpiar build anterior
rm -rf "${BUILD_DIR}"

# Crear estructura de directorios
mkdir -p "${DEBIAN_DIR}"
mkdir -p "${BIN_DIR}"
mkdir -p "${SHARE_DIR}"

# Copiar binario
echo "📋 Copiando binario..."
cp "${ROOT_DIR}/doppel" "${BIN_DIR}/doppel"
chmod +x "${BIN_DIR}/doppel"

# Copiar archivos adicionales si los hubiera
# cp README.md "${SHARE_DIR}/"
# cp LICENSE "${SHARE_DIR}/"

# Calcular tamaño instalado
INSTALLED_SIZE=$(du -sk "${PACKAGE_DIR}" | cut -f1)

# Crear archivo control
cat > "${DEBIAN_DIR}/control" << EOF
Package: ${PACKAGE_NAME}
Version: ${VERSION}
Section: utils
Priority: optional
Architecture: ${ARCH}
Installed-Size: ${INSTALLED_SIZE}
Depends: libc6
Maintainer: Doppel CLI <noreply@doppel.dev>
Description: Manage multiple SSH identities and Git profiles seamlessly
 Doppel CLI is a command-line tool for managing multiple SSH and Git
 identities without friction. Perfect for developers working with
 personal and professional GitHub/GitLab accounts.
 .
 Features:
  - Automatic SSH host detection
  - Profile management for multiple identities
  - Smart repository cloning with correct identity
  - Identity switching for existing repositories
  - SSH security auditing
  - Debug logging system
EOF

# Crear archivo postinst (script post-instalación)
cat > "${DEBIAN_DIR}/postinst" << 'EOF'
#!/bin/bash
set -e

echo "✅ Doppel CLI instalado exitosamente!"
echo ""
echo "Para empezar, ejecuta:"
echo "  doppel init    - Configurar tus identidades"
echo "  doppel status  - Verificar estado de identidad"
echo "  doppel --help  - Ver todos los comandos"
echo ""
echo "Logs guardados en: ~/.doppel/logs/debug.log"
EOF

chmod +x "${DEBIAN_DIR}/postinst"

# Crear archivo prerm (script pre-desinstalación)
cat > "${DEBIAN_DIR}/prerm" << 'EOF'
#!/bin/bash
set -e
echo "📦 Desinstalando Doppel CLI..."
EOF

chmod +x "${DEBIAN_DIR}/prerm"

# Crear el paquete .deb
echo "🔨 Empaquetando..."
dpkg-deb --root-owner-group --build "${PACKAGE_DIR}"

# Mover a releases/
mkdir -p "${RELEASES_DIR}"
mv "${PACKAGE_DIR}.deb" "${RELEASES_DIR}/${PACKAGE_NAME}_${VERSION}_${ARCH}.deb"

# Limpiar
rm -rf "${BUILD_DIR}"

echo "✅ Paquete creado: releases/${PACKAGE_NAME}_${VERSION}_${ARCH}.deb"
echo ""
echo "Para instalar:"
echo "  sudo dpkg -i releases/${PACKAGE_NAME}_${VERSION}_${ARCH}.deb"
echo ""
echo "Para desinstalar:"
echo "  sudo dpkg -r ${PACKAGE_NAME}"
