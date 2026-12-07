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
