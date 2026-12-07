# README-AI —— 给 AI 代理的部署与维护说明

一句话：这是一个**纯静态个人网站 + Flask 内容后台**。仓库自带一键部署脚本，任何 AI 读到本文件即可在全新 Ubuntu 服务器上复现线上环境。

## 1. 仓库结构

```
site/                 # 静态站点，部署到 /var/www/shaozhemin
  index.html          # 首页（首屏 / 项目 / 联系）
  gallery.html album.html        # 图库
  articles.html article.html     # 文章
  journal.html project.html      # 项目日志（项目列表 / 版本页）
  data/*.json         # 内容数据（site / gallery / articles / journal）
  assets/*.css|js     # 前端逻辑
  assets/img/         # 图片（uploads/ 为用户上传，勿删）
admin/                # Flask 后台源码，部署到 /opt/shaozhemin-admin
  app.py              # 登录、内容 CRUD、发布、上传、留言 API
  admin/              # 后台前端（login.html / index.html / admin.js / admin.css）
install.sh            # 一键部署脚本
```

## 2. 全新服务器部署（推荐）

```bash
git clone <repo> /srv/site && cd /srv/site
sudo DOMAIN=example.com EMAIL=you@mail.com ADMIN_USER=admin ADMIN_PASS='强密码' bash install.sh
```

脚本会完成：装 nginx/python3-flask/certbot → 复制文件 → 建目录 → 生成 `/etc/shaozhemin-admin.json`（密码哈希 + session 密钥）→ 注册 systemd 服务 `shaozhemin-admin`（127.0.0.1:8787）→ 写 nginx 站点（含 `/admin/`、`/api/` 反代、520MB 上传、缓存策略）→ certbot 申请证书。

前置条件：域名 A 记录已指向本机；80/443 端口开放（云厂商安全组）。

## 3. 验证部署

```bash
systemctl is-active shaozhemin-admin          # active
curl -I https://<domain>/                     # 200
curl -I https://<domain>/admin/login          # 200
curl -s https://<domain>/api/session          # {"authenticated":false,...}
```

## 4. 运行时路径

| 路径 | 用途 |
|---|---|
| `/var/www/shaozhemin` | 站点根目录 |
| `/var/www/shaozhemin/data/*.json` | 已发布内容 |
| `/var/www/shaozhemin/assets/img/uploads/` | 上传的图片/视频（部署时勿覆盖） |
| `/var/lib/shaozhemin/drafts/` | 草稿（未发布） |
| `/var/lib/shaozhemin/comments.json` | 留言数据 |
| `/etc/shaozhemin-admin.json` | 后台账号、密码哈希、session 密钥（600） |
| `/etc/nginx/sites-available/shaozhemin.conf` | nginx 配置 |

## 5. API（`/api/*`，除登录外需会话）

- `POST /api/login` `{username,password}` → 设置 HttpOnly cookie
- `GET /api/session` → `{authenticated}`
- `GET|PUT /api/content/<name>`，name ∈ `site|gallery|articles|journal`
- `GET /api/status` → 各模块草稿状态
- `POST /api/publish` → 草稿写入 `data/`，随后前端自动生效
- `POST /api/discard` → 丢弃全部草稿
- `POST /api/upload`（multipart `file`）→ 返回 `{url}`；图片 jpg/png/webp/avif，视频 mp4/mov/webm，上限 500MB
- 留言：`GET /api/comments?project=&v=`、`POST /api/comments`（公开，限流 5 条/10 分钟/IP）

## 6. 数据 schema

- `site.json`：`hero{line1,line2,lede,cta,location}`、`projects[]`、`contact{title,accent,email,links[]}`、`footer{left,right}`
- `gallery.json`：`albums[]{id,title,place,date,cover,photos[]{src,title,time}}`
- `articles.json`：`posts[]{id,title,cat,date,minutes,cover,deck,body[]{t,v,src,cap}}`
- `journal.json`：`projects[]{id,name,desc,tags[],versions[]{v,short,date,state,model,place,summary,sections[]{id,title,media[],blocks[]}}}`

## 7. 修改与发布流程

1. 后台登录 → 编辑 → 自动存草稿（`/var/lib/shaozhemin/drafts`）→ 点「发布」写 `data/`
2. 静态页直接读 `data/*.json`，发布后刷新即生效
3. 无需构建步骤，无前端依赖

## 8. 常见坑

- 权限：站点文件必须 644/755，否则 nginx 403
- 后台 JS/CSS 必须 `no-store`，否则改完不生效
- 证书续期：certbot.timer 自动，勿手删
- 大视频上传慢：香港线路 ~100KB/s，500MB 需耐心；nginx 已放开 520MB/600s
- 迁移服务器：只需本仓库 + `install.sh`，内容从 `data/` 与 `uploads/` 恢复
