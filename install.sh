#!/usr/bin/env bash
# 一键部署：在全新 Ubuntu 22.04/24.04 服务器上执行
# sudo DOMAIN=shaozhemin.com EMAIL=you@mail.com ADMIN_USER=admin ADMIN_PASS='xxxx' bash install.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
DOMAIN="${DOMAIN:?请设置 DOMAIN，例如 shaozhemin.com}"
EMAIL="${EMAIL:-admin@$DOMAIN}"
ADMIN_USER="${ADMIN_USER:-admin}"
ADMIN_PASS="${ADMIN_PASS:?请设置 ADMIN_PASS}"

echo "→ 安装依赖"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq nginx python3-flask certbot python3-certbot-nginx rsync

echo "→ 复制站点与后台"
install -d -m 755 /var/www/shaozhemin /opt/shaozhemin-admin /var/lib/shaozhemin/drafts
rsync -a --delete "$ROOT/site/" /var/www/shaozhemin/
rsync -a --delete "$ROOT/admin/" /opt/shaozhemin-admin/
[ -f /var/lib/shaozhemin/comments.json ] || echo '{}' > /var/lib/shaozhemin/comments.json
chown -R root:root /var/www/shaozhemin /opt/shaozhemin-admin /var/lib/shaozhemin
find /var/www/shaozhemin -type f -exec chmod 644 {} \;
find /var/www/shaozhemin -type d -exec chmod 755 {} \;
find /opt/shaozhemin-admin -type f -exec chmod 644 {} \;
chmod 755 /var/lib/shaozhemin /var/lib/shaozhemin/drafts

echo "→ 生成后台账号"
python3 - "$ADMIN_USER" "$ADMIN_PASS" <<'PY'
import json, secrets, sys
from werkzeug.security import generate_password_hash
user, pw = sys.argv[1], sys.argv[2]
cfg = {"username": user, "password_hash": generate_password_hash(pw), "secret_key": secrets.token_hex(32)}
open("/etc/shaozhemin-admin.json", "w").write(json.dumps(cfg))
PY
chmod 600 /etc/shaozhemin-admin.json

echo "→ 注册后台服务"
cat > /etc/systemd/system/shaozhemin-admin.service <<'UNIT'
[Unit]
Description=Shaozhemin site admin
After=network.target
[Service]
Type=simple
ExecStart=/usr/bin/python3 /opt/shaozhemin-admin/app.py
Environment=PORT=8787
Environment=ADMIN_CONFIG=/etc/shaozhemin-admin.json
Restart=always
RestartSec=2
User=root
NoNewPrivileges=true
ProtectSystem=full
PrivateTmp=true
ReadWritePaths=/var/lib/shaozhemin /var/www/shaozhemin /etc
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable shaozhemin-admin >/dev/null 2>&1 || true
systemctl restart shaozhemin-admin
sleep 1
systemctl is-active shaozhemin-admin

echo "→ 配置 nginx"
cat > /etc/nginx/sites-available/shaozhemin.conf <<CONF
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN www.$DOMAIN;
    root /var/www/shaozhemin;
    index index.html;
    charset utf-8;

    client_max_body_size 520m;
    proxy_read_timeout 600s;
    proxy_send_timeout 600s;

    location ^~ /admin/ {
        proxy_pass http://127.0.0.1:8787;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    location ^~ /api/ {
        proxy_pass http://127.0.0.1:8787;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    location ~* \.html\$ { expires -1; access_log off; try_files \$uri =404; }
    location ~* \.(?:css|js)\$ { expires 1d; access_log off; try_files \$uri =404; }
    location ~* \.(?:jpg|jpeg|png|webp|gif|svg|ico|woff2?|mp4|mov|webm)\$ { expires 7d; access_log off; try_files \$uri =404; }
    location / { try_files \$uri \$uri/ \$uri.html =404; }

    gzip on;
    gzip_comp_level 5;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
}
CONF
ln -sf /etc/nginx/sites-available/shaozhemin.conf /etc/nginx/sites-enabled/shaozhemin.conf
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "→ 申请 HTTPS（域名需已解析到本机）"
certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos -m "$EMAIL" --redirect || \
  echo "⚠️ 证书申请失败：请确认 DNS 已指向本机后重跑 certbot"

echo ""
echo "✅ 部署完成"
echo "   网站   https://$DOMAIN"
echo "   后台   https://$DOMAIN/admin/   账号 $ADMIN_USER"
