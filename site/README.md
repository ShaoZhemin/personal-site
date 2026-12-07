# 邵哲敏 · Portfolio 2026

三屏个人网站：**首屏 / 作品 / 联系**。纯静态，无框架、无构建、无外部依赖。

## 目录

```
personal-site/
├── index.html
├── assets/
│   ├── style.css
│   ├── app.js
│   └── img/
│       ├── bg-lake.jpg      背景照片（2560 宽）
│       ├── bg-lake-sm.jpg   手机用背景（1100 宽）
│       ├── logo-64.png      导航左上角图标（小狗照片）
│       ├── logo-128.png     同上 2x
│       ├── favicon-32.png   标签页图标（小狗照片）
│       ├── favicon-180.png  iOS 主屏图标
│       ├── favicon-512.png
│       └── icon.png
└── README.md
```

## 预览

双击 `index.html` 即可，或：

```bash
cd personal-site
python3 -m http.server 8099
# http://127.0.0.1:8099
```

## 页面结构

1. **首屏** — 背景照片 + 标题 + 一句话 + 一个入口 + 底部一行状态
2. **项目** — 三行列表：图库 / 文章 / 日志
3. **联系** — 一行短句 + 邮箱 + 三个社交链接

## 背景与动效

- 背景是实拍照片（雪山湖景），有两层运动：Ken Burns 缓慢推镜（32 秒一个来回）+ 滚动视差
- 滚动离开首屏时，照片会压暗到接近纯黑，保证下面两屏的文字可读
- 首屏标题遮罩上滑，`gravity` 渐变流动
- 作品、联系逐行淡入
- 支持 `prefers-reduced-motion`（系统开启后不再动）；禁用 JS 内容仍可见

没有载入动画、没有自定义光标、没有顶部进度条。

## 需要替换

| 内容 | 位置 |
| --- | --- |
| 姓名 | `index.html` 中 3 处 |
| 邮箱 | `index.html`、`journal.html`、`journal.js` 中的 `shaozhemin@axaj.org` |
| 社交链接 | `index.html` 联系区的 B站 / GitHub / 公众号 |
| 三个作品 | `.list` 里的三行 |
| 背景照片 | 换掉 `assets/img/bg-lake.jpg` 和 `bg-lake-sm.jpg` |
| 图标 | 换掉 `assets/img/logo-*.png`、`favicon-*.png`、`icon.png` |

背景照片建议 2400px 宽、JPEG 80% 左右；手机版 1100px 宽即可。图标用正方形，32 / 180 / 512 三个尺寸。

> 上一版完整四屏方案备份在同级目录 `personal-site-full/`，不需要可以删除。


## 图库的两个页面

- `gallery.html` — 相册列表，双列错落（方案 A 的排布）。点相册进入下一层。
- `album.html?id=xxx` — 全屏一次一张，带缩略图、左右切换、键盘 ← →、Esc 返回。

**加一个相册**：打开 `assets/gallery.js`，在 `ALBUMS` 数组里复制一段改就行：

```js
{
  id: 'my-album',            // 唯一标识，会出现在链接里
  title: '相册名字',
  place: '地点',
  date: '2026.12',
  cover: 'p01',              // 封面用哪张
  photos: [
    { src: 'p01', title: '照片名', time: '18:12' },
    ...
  ]
}
```

照片放在 `assets/img/albums/`，命名随意（上面 `src` 写文件名不带 `.jpg`）。

## 图库页面

- 相册数据都在 [gallery.js](assets/gallery.js) 的 `ALBUMS` 数组里
- 目前三个相册的照片，都是从同一张赛里木湖 RAW 裁出来的占位图，换成真照片即可


## 文章的两个页面

- `articles.html` — 最新一篇大图置顶，下面是列表（方案 C）。
- `article.html?id=xxx` — 文章内页，标题居中、正文约 40 字一行、图注、上一篇/下一篇。

**写一篇新文章**：打开 `assets/articles.js`，在 `POSTS` 数组最前面加一段（数组第一项就是头条）：

```js
{
  id: 'my-post',                 // 唯一标识，会出现在链接里
  title: '标题',
  cat: '分类',                   // 摄影手记 / 旅行 / 随笔……
  date: '2026.12.01',
  minutes: 5,                     // 预计阅读分钟
  cover: 'p01',                   // 封面，用 albums 里的照片
  deck: '导语，一两句。',
  capL: '图注左边', capR: '图注右边',
  body: [
    { t: 'p', v: '第一段' },
    { t: 'p', lead: true, v: '更亮的开头段' },
    { t: 'h2', v: '小标题' },
    { t: 'quote', v: '引用句' },
    { t: 'img', src: 'p04', cap: '图片说明' },
    { t: 'p', v: '……' }
  ]
}
```

正文支持四种块：`p`（段落）、`h2`（小标题）、`quote`（引用）、`img`（配图 + 图注）。

目前 6 篇文章和正文都是占位内容，换成你自己的文字即可。


## 项目日志

两层：

- `journal.html` — 项目汇总：列出所有 AI 项目（名称、简介、标签、最新版本、版本数），可按「全部 / 已发布 / 内测」筛选，顶部搜索。
- `project.html?id=项目&v=版本` — 项目页：左侧是该项目的版本目录，中间是版本更新说明，右侧本页目录。

一页包含：项目名、版本号、发布状态、日期/模型、标签、更新条目（新增/优化/修复/已知）、代码块（可复制）、能力对比表、链接卡片、上一版/下一版。

**数据在 `assets/journal.js` 的 `PROJECTS` 里**：每个项目一个对象，`versions` 数组第一项为最新版本。

**加一个项目**：

```js
{
  id: 'my-agent',
  name: '项目名',
  desc: '一句话介绍',
  tags: ['Agent', '工具'],
  versions: [ /* 版本对象，见下 */ ]
}
```

**给项目加一个版本**：把版本对象插到 `versions` 最前面（数组第一项自动成为默认展示的最新版）：

```js
{
  v: 'v0.1.0',
  short: 'v0.1',                 // 侧栏显示用
  state: '已发布',                // 或「内测」
  stateType: 'ok',               // ok / beta
  date: '2026-12-01',
  model: 'DeepSeek-V4',
  place: '本地运行',
  summary: '一句话说明这个版本。',
  sections: [
    { id: 'changes', title: '这次更新了什么', blocks: [
      { t: 'list', items: [
        { label: '新增', cls: 'new', text: '……' },
        { label: '修复', cls: 'fix', text: '……' }
      ]}
    ]},
    { id: 'install', title: '安装', blocks: [
      { t: 'code', lang: 'bash', html: 'pip install xxx' }
    ]},
    { id: 'compare', title: '能力对比', blocks: [
      { t: 'table', head: ['能力','v0.1'], rows: [['检索','✓']] }
    ]}
  ],
  links: [{ b: 'GitHub ↗', s: '源码', href: '#' }]
}
```

区块类型：`p` 段落、`list` 列表（带彩色标签）、`code` 代码块、`table` 表格。
项目列表、版本目录、本页目录、上一版/下一版都会自动生成。
