#!/bin/bash

set -e

# ==========================================
# Konfigurasi
# ==========================================

# Alamat server dibaca dari .env di root repo, tidak ditulis di sini.
ENV_FILE="../../.env"
baca_env() {
    grep -E "^$1=" "$ENV_FILE" 2>/dev/null | tail -n 1 | cut -d= -f2- | tr -d "\"'\r" || true
}

SERVER_USER="$(baca_env DEPLOY_USER)"
SERVER_HOST="$(baca_env SERVER_IP)"

if [ -z "$SERVER_USER" ] || [ -z "$SERVER_HOST" ]; then
    echo "DEPLOY_USER dan SERVER_IP wajib diisi di $ENV_FILE"
    exit 1
fi
SERVER_DIR="/home/debian/apps/pmb-frontend"
SERVER_PATH="${SERVER_DIR}/dist"

LOCAL_DIST="./dist"
LOCAL_COMPOSE="../../docker-compose.yml"
LOCAL_ENV_PRODUCTION="./.env.production"

NGINX_DEFAULT="./default.conf"
NGINX_RENDERED="./.default.conf.rendered"

# ==========================================
# Warna output
# ==========================================

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# ==========================================
# Validasi
# ==========================================

echo -e "${YELLOW}Checking project...${NC}"

for FILE in "$LOCAL_COMPOSE" "$NGINX_DEFAULT"; do
    if [ ! -f "$FILE" ]; then
        echo -e "${RED}File tidak ditemukan: $FILE${NC}"
        exit 1
    fi
done

# Build produksi wajib memakai konfigurasi API produksi.
if [ ! -f "$LOCAL_ENV_PRODUCTION" ]; then
    echo -e "${RED}File tidak ditemukan: $LOCAL_ENV_PRODUCTION${NC}"
    echo -e "${RED}Buat dulu dengan VITE_API_URL produksi.${NC}"
    exit 1
fi

set -a
. "$LOCAL_ENV_PRODUCTION"
set +a

if [ -z "$VITE_API_URL" ]; then
    echo -e "${RED}VITE_API_URL belum diatur di .env.production.${NC}"
    exit 1
fi

API_ORIGIN="$(printf '%s' "$VITE_API_URL" | sed -E 's#^(https?://[^/]+).*#\1#')"
case "$API_ORIGIN" in
    https://*) ;;
    *)
        echo -e "${RED}VITE_API_URL produksi harus menggunakan HTTPS.${NC}"
        exit 1
        ;;
esac

# ==========================================
# Build
# ==========================================

echo ""
echo -e "${YELLOW}Building project...${NC}"

bun run build

sed "s|__API_ORIGIN__|${API_ORIGIN}|g" "$NGINX_DEFAULT" > "$NGINX_RENDERED"
trap 'rm -f "$NGINX_RENDERED"' EXIT

if [ ! -d "$LOCAL_DIST" ]; then
    echo -e "${RED}Folder dist tidak ditemukan setelah build.${NC}"
    exit 1
fi

# ==========================================
# Upload docker-compose.yml
# ==========================================

echo ""
echo -e "${YELLOW}Uploading docker-compose.yml...${NC}"

rsync -avz \
    "$LOCAL_COMPOSE" \
    "${SERVER_USER}@${SERVER_HOST}:/home/debian/docker-compose.yml"

# ==========================================
# Upload dist
# ==========================================

echo ""
echo -e "${YELLOW}Uploading dist ke server...${NC}"

ssh "${SERVER_USER}@${SERVER_HOST}" \
    "mkdir -p '${SERVER_PATH}'"

rsync -avz --delete \
    "$LOCAL_DIST/" \
    "${SERVER_USER}@${SERVER_HOST}:${SERVER_PATH}/"

# ==========================================
# Upload konfigurasi Nginx
# ==========================================

echo ""
echo -e "${YELLOW}Uploading default.conf...${NC}"

# Jika sebelumnya Docker membuat default.conf sebagai folder kosong, hapus dulu
ssh "${SERVER_USER}@${SERVER_HOST}" \
    "if [ -d '${SERVER_DIR}/default.conf' ]; then sudo rmdir '${SERVER_DIR}/default.conf'; fi"

rsync -avz \
    "$NGINX_RENDERED" \
    "${SERVER_USER}@${SERVER_HOST}:${SERVER_DIR}/default.conf"

# ==========================================
# Recreate container
# ==========================================

echo ""
echo -e "${YELLOW}Recreating portal-pmb-frontend container...${NC}"

ssh "${SERVER_USER}@${SERVER_HOST}" \
    "cd /home/debian && sudo docker compose up -d --force-recreate portal-pmb-frontend"

# ==========================================
# Selesai
# ==========================================

echo ""
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}Deploy berhasil!${NC}"
echo -e "${GREEN}==========================================${NC}"
echo ""
echo "Server:"
echo "${SERVER_USER}@${SERVER_HOST}"
echo ""
echo "Target:"
echo "${SERVER_PATH}"

exit 0
