# 邵哲敏个人网站 · 搭建与维护手册

这份文档从**买服务器**开始，一步一步把网站搭起来。命令可以直接复制。

线上站点：https://shaozhemin.com　　后台：https://shaozhemin.com/admin/

---

## 一、先准备三样东西

**1. 一台服务器**

- 任意云厂商（阿里云、腾讯云、Vultr、DigitalOcean）
- 系统选 **Ubuntu 22.04 或 24.04**（脚本只认这两个版本）
- 配置最低 1 核 1G，建议 2 核 2G（要上传视频）
- 记下：**公网 IP**、**root 密码**

**2. 一个域名**

- 域名商后台加 A 记录：主机记录 `@`，值填服务器 IP
- 再加一条：主机记录 `www`，值同样填服务器 IP
- 等 5 分钟后用 `ping 你的域名` 验证，返回服务器 IP 才算成功

**3. 开放端口**

云厂商「安全组 / 防火墙」放行：**22（SSH）、80（HTTP）、443（HTTPS）**。不开这个，网站一定打不开。

---

## 二、连上服务器

Mac 打开「终端」：

```bash
ssh root@你的服务器IP
```

第一次问 `yes/no` 输入 `yes`，然后输入服务器密码（输入时屏幕不显示，正常）。
成功后提示符变成 `root@...`。

---

## 三、把项目传到服务器

服务器上先装 git，再拉取项目：

```bash
apt-get update && apt-get install -y git
git clone https://github.com/ShaoZhemin/personal-site.git /srv/site
```

> 仓库是公开的，不需要登录。如果以后改成私有，需要用 token 克隆。

---

## 四、一键安装

```bash
cd /srv/site
sudo DOMAIN=你的域名 \
     EMAIL=你的邮箱 \
     ADMIN_USER=后台账号 \
     ADMIN_PASS='后台密码' \
     bash install.sh
```

| 参数 | 填什么 | 例子 |
|---|---|---|
| DOMAIN | 域名，不带 https | shaozhemin.com |
| EMAIL | 证书到期通知邮箱 | shaozhemin@axaj.org |
| ADMIN_USER | 登录后台的账号 | 1048611453 |
| ADMIN_PASS | 登录后台的密码 | 自己设一个强密码 |

脚本自动完成：装依赖 → 复制网站到 `/var/www/shaozhemin` → 后台到 `/opt/shaozhemin-admin` → 建数据目录 → 生成后台账号（哈希保存）→ 注册开机自启服务 → 配 nginx → 申请 HTTPS 证书。

---

## 五、检查是否成功

浏览器打开：

- `https://你的域名` → 看到首页
- `https://你的域名/admin/` → 看到登录页，用第四步的账号登录

打不开就按顺序排查：

1. `systemctl status nginx` —— 是不是 active
2. `systemctl status shaozhemin-admin` —— 是不是 active
3. `ping 你的域名` —— 解析对不对
4. 安全组 80/443 开没开
5. 证书没申请成功：域名解析生效后执行 `certbot --nginx -d 你的域名 -d www.你的域名`

---

## 六、日常怎么改网站

全部在后台完成：`https://你的域名/admin/`

- **首屏**：首页标题、小字、按钮、地点
- **项目列表**：首页中间几行
- **联系方式**：邮箱、B站、GitHub、公众号
- **页脚**：版权与署名
- **图库**：新建相册、上传照片、设封面
- **文章**：写文章、传封面
- **项目日志**：论坛式，一个项目一帖，发新版本就是回帖

改完点右上角**「发布」**才对访客生效；点「撤销草稿」可回到线上版本。

---

## 七、换服务器 / 备份

**代码和文字内容**都在 GitHub，新机器重复第二到四步即可。

**上传的图片和视频**不在仓库里（体积大），要单独搬：

```bash
# 旧服务器打包
tar czf uploads.tar.gz -C /var/www/shaozhemin/assets/img uploads

# 下载到电脑
scp root@旧IP:/var/www/shaozhemin/assets/img/uploads.tar.gz ~/Downloads/

# 传到新服务器并解压
scp ~/Downloads/uploads.tar.gz root@新IP:/tmp/
ssh root@新IP
tar xzf /tmp/uploads.tar.gz -C /var/www/shaozhemin/assets/img/
chown -R root:root /var/www/shaozhemin/assets/img/uploads
```

---

## 八、文件夹里有什么

```
site/        网站本体（HTML/CSS/JS + data 内容数据 + 图片）
admin/       后台程序（Flask）
install.sh   一键安装脚本
README.md    这份说明
README-AI.md 给 AI 看的说明
```

---

## 九、常见问题

**改了没反应？** 刷新；不行按 `Cmd+Shift+R` 强刷（后台已设不缓存）。

**图片/视频上传失败？** 单个文件不超过 500MB，格式 jpg/png/webp/mp4/mov/webm。

**证书到期？** 自动续期，无需操作。检查：`certbot renew --dry-run`。

**忘记后台密码？**

```bash
python3 - <<'PY'
import json
from werkzeug.security import generate_password_hash
cfg = json.load(open("/etc/shaozhemin-admin.json"))
cfg["password_hash"] = generate_password_hash("新密码")
open("/etc/shaozhemin-admin.json", "w").write(json.dumps(cfg))
PY
systemctl restart shaozhemin-admin
```

**网站打不开了？**

```bash
systemctl restart nginx shaozhemin-admin
nginx -t
tail -20 /var/log/nginx/error.log
```

---

## 十、手动安装依赖（脚本里也是这些）

```bash
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get install -y nginx python3-flask certbot python3-certbot-nginx
```

装完验证：

```bash
nginx -v
python3 -c "import flask; print(flask.__name__)"
certbot --version
```

| 软件 | 作用 |
|---|---|
| nginx | 对外提供网站，处理 HTTPS、缓存、把 /admin 转发给后台 |
| python3-flask | 后台程序（登录、发布、上传、留言） |
| certbot | 申请和续期免费 HTTPS 证书 |

---

## 十一、手动布置（不用一键脚本）

**1. 建目录、放文件**

```bash
mkdir -p /var/www/shaozhemin /opt/shaozhemin-admin /var/lib/shaozhemin/drafts
cp -r /srv/site/site/* /var/www/shaozhemin/
cp -r /srv/site/admin/* /opt/shaozhemin-admin/
echo '{}' > /var/lib/shaozhemin/comments.json
chown -R root:root /var/www/shaozhemin /opt/shaozhemin-admin
find /var/www/shaozhemin -type f -exec chmod 644 {} \;
find /var/www/shaozhemin -type d -exec chmod 755 {} \;
```

**2. 生成后台账号**

```bash
python3 - <<'PY'
import json, secrets
from werkzeug.security import generate_password_hash
cfg = {"username": "你的账号", "password_hash": generate_password_hash("你的密码"), "secret_key": secrets.token_hex(32)}
open("/etc/shaozhemin-admin.json", "w").write(json.dumps(cfg))
PY
chmod 600 /etc/shaozhemin-admin.json
```

**3. 注册后台服务**

```bash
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
ReadWritePaths=/var/lib/shaozhemin /var/www/shaozhemin /etc
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now shaozhemin-admin
systemctl is-active shaozhemin-admin
```

**4. 配 nginx**

```bash
nano /etc/nginx/sites-available/shaozhemin.conf
```

把 `install.sh` 里 `server { ... }` 那一段复制进去，把域名改成你的，然后：

```bash
ln -sf /etc/nginx/sites-available/shaozhemin.conf /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
```

**5. 申请证书**

```bash
certbot --nginx -d 你的域名 -d www.你的域名 --agree-tos -m 你的邮箱 --redirect
```

**6. 验证**

```bash
curl -I https://你的域名
curl -I https://你的域名/admin/login
```

---

## 十二、没有 git 经验？从下载 ZIP 开始

**第 1 步 · 下载**

打开 https://github.com/ShaoZhemin/personal-site
点 **Code → Download ZIP**，解压得到 `personal-site-main` 文件夹。

**第 2 步 · 传到服务器**

在你电脑的终端里：

```bash
cd ~/Downloads
scp -r personal-site-main root@你的服务器IP:/srv/
```

（先在服务器建目录：`ssh root@IP "mkdir -p /srv"`，会要两次服务器密码。）

**第 3 步 · 改个名字再安装**

```bash
ssh root@你的服务器IP
mv /srv/personal-site-main /srv/site
cd /srv/site
sudo DOMAIN=你的域名 EMAIL=你的邮箱 ADMIN_USER=后台账号 ADMIN_PASS='后台密码' bash install.sh
```

**第 4 步 · 验收**

打开 `https://你的域名`，看到首页即成功；后台在 `https://你的域名/admin/`。

> 服务器上没有 scp 时，也可以用云厂商控制台的「文件上传」把文件夹传上去，再执行第 3 步。

---

## 十三、装之前自查清单

| 检查项 | 怎么确认 | 不对会怎样 |
|---|---|---|
| 系统是 Ubuntu 22.04/24.04 | `lsb_release -a` | 脚本跑不动 |
| 域名已解析到服务器 | `ping 你的域名` 返回服务器 IP | 网站打不开、证书失败 |
| 安全组开了 22/80/443 | 云控制台 → 安全组 | 网站打不开 |
| 用 root 执行 | 提示符是 `root@...` | 权限不足装不进去 |
| 服务器能联网 | `curl -I https://baidu.com` | 装依赖失败 |

全对后跑 `install.sh`，约 1–2 分钟装完。
