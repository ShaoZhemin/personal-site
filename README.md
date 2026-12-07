# 邵哲敏个人网站

我的个人网站：首页、图库、文章、项目日志，外加一个自己用的内容后台。

- 线上：https://shaozhemin.com
- 后台：https://shaozhemin.com/admin/

## 网站有什么

| 页面 | 地址 | 内容 |
|---|---|---|
| 首页 | `/` | 首屏大图、三个入口、联系方式 |
| 图库 | `/gallery.html` | 相册列表，点进去看大图 |
| 文章 | `/articles.html` | 文章列表与正文 |
| 项目日志 | `/journal.html` | 我发布的 AI 项目，点进去看各版本更新 |

## 怎么改内容

1. 打开 https://shaozhemin.com/admin/ ，用账号密码登录
2. 左侧选要改的模块：首屏 / 项目列表 / 联系方式 / 页脚 / 图库 / 文章 / 项目日志
3. 改完自动存草稿，右上角点「发布」才会对访客生效
4. 想反悔就点「撤销草稿」，回到线上的版本

项目日志是论坛式的：一个项目 = 一个帖子，发布新版本 = 在帖子里更新。

## 换服务器 / 搬到别的机器

仓库里带了一键安装脚本，在**全新的 Ubuntu 22.04 / 24.04** 上执行：

```bash
git clone <仓库地址> /srv/site && cd /srv/site
sudo DOMAIN=你的域名 EMAIL=你的邮箱 ADMIN_USER=后台账号 ADMIN_PASS='后台密码' bash install.sh
```

它会自动装好 nginx、后台服务、HTTPS 证书，并把网站跑起来。前提只有两个：

- 域名的 A 记录已经指向这台服务器
- 服务器的 80、443 端口开着（云厂商安全组）

装完打开 `https://你的域名` 就是完整站点，`https://你的域名/admin/` 是后台。

## 文件夹里有什么

```
site/     网站本体（HTML/CSS/JS + 内容数据 data/）
admin/    后台程序（Flask）
install.sh  一键部署脚本
```

日常只改内容的话，不需要碰这些文件，用后台就够了。

## 技术栈

纯静态前端（无框架、无构建）+ Python Flask 后台 + nginx + Let's Encrypt。
内容存在 JSON 文件里，发布即生效。

## 备注

- 后台密码是哈希保存的，服务器上不含明文
- 上传的图片和视频在 `site/assets/img/uploads/`
- 换机器时把仓库拉下来跑一遍 `install.sh` 即可，内容跟着 `data/` 一起走

---

## 十、手动安装依赖（脚本里也是这些）

如果你想自己一步步来，而不是跑 `install.sh`，依赖就这三样：

```bash
# 1. 更新软件源
apt-get update

# 2. 装 nginx（网站服务器）、Python 的 Flask（后台程序）、certbot（HTTPS 证书）
DEBIAN_FRONTEND=noninteractive apt-get install -y nginx python3-flask certbot python3-certbot-nginx
```

装完检查一下：

```bash
nginx -v                       # 应该输出 nginx version: nginx/1.2x.x
python3 -c "import flask; print(flask.__name__)"   # 输出 flask
certbot --version              # 输出 certbot 2.x
```

三样东西分别干什么：

| 软件 | 作用 | 装在哪 |
|---|---|---|
| **nginx** | 对外提供网站，处理 HTTPS、缓存、把 /admin 转发给后台 | `/usr/sbin/nginx` |
| **python3-flask** | 后台程序（登录、发布、上传、留言） | 系统 Python |
| **certbot** | 自动申请和续期免费 HTTPS 证书 | `/usr/bin/certbot` |

装完依赖后，继续用脚本部署（第四步），或者按下一节手动布置。

---

## 十一、手动布置（不用一键脚本）

依赖装好后，一步一步来：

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

**3. 注册后台服务**（内容同仓库里 `install.sh` 的 systemd 段）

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
systemctl is-active shaozhemin-admin     # active 就是成功
```

**4. 配 nginx**（完整配置在 `install.sh` 里，可以直接复制那段 `server { ... }`）

```bash
nano /etc/nginx/sites-available/shaozhemin.conf   # 粘贴配置，把域名换成你的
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
curl -I https://你的域名              # 200
curl -I https://你的域名/admin/login  # 200
```

手动布置和脚本布置结果完全一样，只是脚本一次做完、不会漏步骤。

---

## 十二、没有 git 经验？从下载 ZIP 开始

如果你不想用 git，也可以直接把项目下载下来，传到服务器。

**第 1 步 · 下载**

打开 https://github.com/ShaoZhemin/personal-site
点绿色按钮 **Code → Download ZIP**，解压，得到一个文件夹（里面是 `site/`、`admin/`、`install.sh`）。

**第 2 步 · 传到服务器**

在**你自己电脑**的终端里执行（把 IP 换成你的服务器）：

```bash
cd ~/Downloads
scp -r personal-site-main root@你的服务器IP:/srv/site
```

> 如果提示 `/srv/site` 不存在，先在服务器上建：`ssh root@IP "mkdir -p /srv"`

传的过程会要密码，输入服务器密码（不显示是正常的）。

**第 3 步 · 登录服务器安装**

```bash
ssh root@你的服务器IP
cd /srv/site
sudo DOMAIN=你的域名 EMAIL=你的邮箱 ADMIN_USER=后台账号 ADMIN_PASS='后台密码' bash install.sh
```

**第 4 步 · 验收**

浏览器打开 `https://你的域名`，能看到首页就成功了。后台在 `https://你的域名/admin/`。

> 提示：如果服务器上没有 `scp` 可用，也可以登录云厂商控制台，用「文件上传 / 远程命令」把文件夹传上去，效果一样。

---

## 十三、装之前自查清单

照着对一遍，能省掉 90% 的报错：

| 检查项 | 怎么确认 | 不对会怎样 |
|---|---|---|
| 系统是 Ubuntu 22.04/24.04 | `lsb_release -a` | 脚本跑不动 |
| 域名已解析到服务器 | `ping 你的域名` 显示服务器 IP | 网站打不开、证书申请失败 |
| 安全组开了 22/80/443 | 云控制台 → 安全组 | 网站打不开 |
| 用 root 身份执行 | 命令行是 `root@...` | 权限不足，装不进去 |
| 服务器能联网 | `curl -I https://baidu.com` | 装依赖失败 |

全对之后跑 `install.sh`，一分钟左右装完。
