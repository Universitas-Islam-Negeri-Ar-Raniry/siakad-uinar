
#!/bin/bash
set -euo pipefail

# Alamat dibaca dari .env di folder skrip ini; timpa dengan ENV_FILE=/path/.env bila perlu.
ENV_FILE="${ENV_FILE:-$(cd "$(dirname "$0")" && pwd)/.env}"
baca_env() {
   grep -E "^$1=" "$ENV_FILE" 2>/dev/null | tail -n 1 | cut -d= -f2- | tr -d "\"' \r" || true
}

# Boleh lebih dari satu alamat, dipisah koma.
PROXY_IP="$(baca_env TRUSTED_PROXIES)"
# pmb.ar-raniry.ac.id dilayani proxy tersendiri, hanya ke portal pendaftar.
PMB_PROXY_IP="$(baca_env PMB_PROXY_IP)"
PMB_PORTAL_PORT="1006"
SERVER_IP="$(baca_env SERVER_IP)"

if [[ -z "$PROXY_IP" || -z "$PMB_PROXY_IP" || -z "$SERVER_IP" ]]; then
   echo "ERROR: TRUSTED_PROXIES, PMB_PROXY_IP, dan SERVER_IP wajib diisi di $ENV_FILE"
   exit 1
fi

CHAIN="SIAKAD-REVERSE-PROXY"

PORT_RANGES=(
   "1000:1002"
   "1003:1006"
   "1007:1007"
   "1008:1008"
   "3000:3001"
   "3003:3006"
   "3007:3007"
   "3008:3008"
   "3009:3009"
)

if [[ "$EUID" -ne 0 ]]; then
   echo "ERROR: Jalankan menggunakan sudo."
   exit 1
fi

if ! iptables -nL DOCKER-USER >/dev/null 2>&1; then
   echo "ERROR: Chain DOCKER-USER tidak ditemukan."
   exit 1
fi

echo "=========================================="
echo " SIAKAD Reverse Proxy Firewall"
echo "=========================================="

iptables -N "$CHAIN" 2>/dev/null || true
iptables -F "$CHAIN"

# Izinkan paket balasan dari koneksi yang sudah terbentuk.
iptables -A "$CHAIN" \
   -m conntrack \
   --ctstate ESTABLISHED,RELATED \
   -j ACCEPT

# Izinkan koneksi baru hanya dari reverse proxy.
iptables -A "$CHAIN" \
   -s "$PROXY_IP" \
   -j ACCEPT

# Proxy portal pendaftar hanya boleh ke port portal tersebut.
iptables -A "$CHAIN" \
   -s "$PMB_PROXY_IP" \
   -p tcp \
   -m conntrack \
   --ctorigdstport "$PMB_PORTAL_PORT" \
   -j ACCEPT

# Tolak sumber lainnya.
iptables -A "$CHAIN" -j DROP

for PORT_RANGE in "${PORT_RANGES[@]}"; do
   if ! iptables -C DOCKER-USER \
      -p tcp \
      -m conntrack \
      --ctorigdst "$SERVER_IP" \
      --ctorigdstport "$PORT_RANGE" \
      -j "$CHAIN" 2>/dev/null; then

      iptables -I DOCKER-USER 1 \
         -p tcp \
         -m conntrack \
         --ctorigdst "$SERVER_IP" \
         --ctorigdstport "$PORT_RANGE" \
         -j "$CHAIN"
   fi

   echo "Protected ports: $PORT_RANGE"
done

echo ""
echo "Firewall berhasil diterapkan."
echo "Allowed proxy: $PROXY_IP"
echo "Allowed PMB proxy: $PMB_PROXY_IP -> $PMB_PORTAL_PORT"
echo "Protected server: $SERVER_IP"

echo ""
echo "DOCKER-USER:"
iptables -L DOCKER-USER -n -v

echo ""
echo "SIAKAD-REVERSE-PROXY:"
iptables -L "$CHAIN" -n -v
