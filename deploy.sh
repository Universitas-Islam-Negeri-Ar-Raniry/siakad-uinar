#!/bin/bash

set -e

# ==========================================
# Konfigurasi
# ==========================================

# Alamat server dibaca dari .env di root repo, tidak ditulis di sini.
ENV_FILE="./.env"
baca_env() {
    grep -E "^$1=" "$ENV_FILE" 2>/dev/null | tail -n 1 | cut -d= -f2- | tr -d "\"'\r" || true
}

SERVER_USER="$(baca_env DEPLOY_USER)"
SERVER_HOST="$(baca_env SERVER_IP)"

if [ -z "$SERVER_USER" ] || [ -z "$SERVER_HOST" ]; then
    echo "DEPLOY_USER dan SERVER_IP wajib diisi di $ENV_FILE"
    exit 1
fi
SERVER_PATH="/home/debian/services"
SERVER_ROOT="/home/debian"

LOCAL_DIST="./services/dist"
LOCAL_PACKAGE="./package.json"
LOCAL_LOCK="./bun.lock"
LOCAL_COMPOSE="./docker-compose.yml"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

export NODE_OPTIONS="--max-old-space-size=4096"

# ==========================================
# Validasi
# ==========================================

echo -e "${YELLOW}Checking project...${NC}"

for FILE in "$LOCAL_PACKAGE" "$LOCAL_LOCK" "$LOCAL_COMPOSE"; do
    if [ ! -f "$FILE" ]; then
        echo -e "${RED}File tidak ditemukan: $FILE${NC}"
        exit 1
    fi
done

echo ""
echo -e "${YELLOW}Building project...${NC}"

bun run build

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
# Upload package.json dan bun.lock
# ==========================================

echo ""
echo -e "${YELLOW}Uploading package.json dan bun.lock...${NC}"

ssh "${SERVER_USER}@${SERVER_HOST}" \
    "mkdir -p '${SERVER_PATH}' '${SERVER_ROOT}'"

rsync -avz \
    "$LOCAL_PACKAGE" \
    "${SERVER_USER}@${SERVER_HOST}:${SERVER_ROOT}/package.json"

rsync -avz \
    "$LOCAL_LOCK" \
    "${SERVER_USER}@${SERVER_HOST}:${SERVER_ROOT}/bun.lock"

# ==========================================
# Upload dist
# ==========================================

echo ""
echo -e "${YELLOW}Uploading dist ke server...${NC}"

rsync -avz --delete \
    "$LOCAL_DIST/" \
    "${SERVER_USER}@${SERVER_HOST}:${SERVER_PATH}/dist/"

# ==========================================
# Recreate container
# ==========================================

echo ""
echo -e "${YELLOW}Recreating container...${NC}"

ssh "${SERVER_USER}@${SERVER_HOST}" \
    "cd /home/debian && sudo docker compose up -d --force-recreate akademik-api administrasi-api kampus-merdeka-api mahasiswa-api pmb-api integrasi-api dashboard-dan-pelaporan-api dosen-api akademik-worker administrasi-worker"

# ==========================================
# Verifikasi
# ==========================================

echo ""
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}Deploy selesai.${NC}"
echo -e "${GREEN}==========================================${NC}"

echo ""
echo "Server: ${SERVER_USER}@${SERVER_HOST}"
echo "Target: ${SERVER_PATH}"

exit 0