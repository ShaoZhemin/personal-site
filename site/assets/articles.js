/* ==========================================================================
   文章 · 数据与页面逻辑
   ========================================================================== */
(() => {
  'use strict';

  const BASE = 'assets/img/albums/';

  const DEFAULT_POSTS = [
    {
      id: 'blue-hour',
      title: '在赛里木湖等一场蓝调',
      cat: '摄影手记',
      date: '2026.11.18',
      minutes: 6,
      cover: 'p01',
      deck: '太阳落下山脊后的二十分钟，湖面会变成另一种蓝。每年都想再回去一次。',
      capL: '赛里木湖 · 18:12',
      capR: 'f/4 · 1/250s · ISO 400',
      body: [
        { t: 'p', lead: true, v: '太阳落到山脊后面之后，湖面并没有立刻暗下来。相反，它开始变蓝——一种很深的、带一点紫的蓝，像有人把整片水调低了色温。' },
        { t: 'p', v: '我在同一个位置站了大概二十分钟。风从左边过来，栏杆是凉的，快门声在空旷里显得很轻。身后偶尔有车经过，声音从很远的地方滚过来，又滚走。' },
        { t: 'p', v: '那天我原本没打算拍人。只是等光的时候，一个穿深色外套的人走到我前面，停下来，一直没动。我举起相机，先拍了一张没有他的，又拍了一张有他的。' },
        { t: 'quote', v: '光线不会等你，但会奖励等待的人。' },
        { t: 'h2', v: '为什么是二十分钟' },
        { t: 'p', v: '蓝调时刻其实很短。太阳真正落下去的那几分钟，天空还亮，湖面还冷，两者的反差刚好落在相机能承受的范围里。再晚一点，暗部就开始糊了；再早一点，光又太硬。' },
        { t: 'img', src: 'p04', cap: '同一位置，18:31，水面开始出现细密的纹理' },
        { t: 'p', v: '我习惯在日落前四十分钟到一个位置，先什么都不拍，只是走一圈，看看风从哪边来、水往哪边走、有没有一块地方能站住脚。等光来的时候，剩下的只是按快门。' }
      ]
    },
    {
      id: 'road',
      title: '一台相机，一条公路',
      cat: '旅行',
      date: '2026.10.02',
      minutes: 5,
      cover: 'p03',
      deck: '关于为什么我总是一个人在路上，以及路上到底在拍什么。',
      capL: '果子沟 · 17:40',
      capR: 'f/5.6 · 1/500s · ISO 200',
      body: [
        { t: 'p', lead: true, v: '从伊宁往赛里木湖开，要翻过一座山。山那边是戈壁，山这边是云杉和雪。' },
        { t: 'p', v: '我习惯把相机放在副驾，镜头盖打开，电池装好。不是为了随时拍，是为了不用在好光出现的时候手忙脚乱。' },
        { t: 'quote', v: '在路上待久了会发现，最好的照片往往发生在你没打算拍的时候。' },
        { t: 'p', v: '所以后来我不再给每天定指标。开到一个地方，停，走一走，看看风。拍不到就拍不到，路还在。' },
        { t: 'p', v: '这条路上我最喜欢的一段，是两个隧道之间那几公里。没有信号，没有观景台，只有风从车窗缝里进来。' }
      ]
    },
    {
      id: 'composition',
      title: '关于构图的三个习惯',
      cat: '方法',
      date: '2026.09.15',
      minutes: 4,
      cover: 'p05',
      deck: '先找光，再找线，最后才放人。这套顺序我用了很多年，也救过很多次废片。',
      capL: '赛里木湖 · 18:20',
      capR: 'f/8 · 1/320s · ISO 100',
      body: [
        { t: 'p', lead: true, v: '有人问我构图有没有速成的方法。没有，但有几个习惯，坚持几年会有用。' },
        { t: 'h2', v: '先找光' },
        { t: 'p', v: '光在哪，画面重心就在哪。逆光会给你轮廓，侧光会给你质感，平光只能给你记录。先确定光的方向，再决定站哪。' },
        { t: 'p', v: '然后找线：路、栏杆、湖岸、山脊。线是画面的骨架，把人放在线上或者线的尽头，眼睛就会跟着走。' },
        { t: 'quote', v: '最后才放人。人是尺度，不是主角。' },
        { t: 'p', v: '这三步我用了很多年，也救过很多次废片。' }
      ]
    },
    {
      id: 'album',
      title: '把照片整理成册',
      cat: '工作流',
      date: '2026.08.30',
      minutes: 4,
      cover: 'p04',
      deck: '拍完不是结束。选片、排序、写说明，才是照片变成作品的过程。',
      capL: '赛里木湖 · 18:31',
      capR: '文件夹 · 第 3 版',
      body: [
        { t: 'p', lead: true, v: '拍完不是结束。硬盘里躺着几万张照片，如果不整理，它们就等于不存在。' },
        { t: 'p', v: '我的流程很笨：当天导入、当天粗选、一周内定稿。粗选只做一件事——删掉明显不行的。定稿才判断好坏。' },
        { t: 'h2', v: '排序比修图重要' },
        { t: 'p', v: '一组照片的顺序会决定它讲什么故事。先交代环境，再给细节，最后收在一个安静的画面里。顺序对了，普通的照片也能串起来。' },
        { t: 'p', v: '至于调色，我尽量少做。现场的光已经够好了，我只是把它还原回来。' }
      ]
    },
    {
      id: 'design-photo',
      title: '从设计到摄影，我看的是同一件事',
      cat: '随笔',
      date: '2026.07.12',
      minutes: 3,
      cover: 'p07',
      deck: '留白、层级、节奏——屏幕上的规矩，取景器里也成立。',
      capL: '赛里木湖 · 17:58',
      capR: '云层与山脊',
      body: [
        { t: 'p', lead: true, v: '做了十年设计，最近几年拍得多了，慢慢发现两件事其实是一件事。' },
        { t: 'p', v: '设计讲究层级：什么重要，什么次要，什么可以不要。拍照也一样——前景、主体、背景，得有一个是主角。' },
        { t: 'quote', v: '留白不是空，是让重要的东西有地方站。' },
        { t: 'p', v: '所以我看一张照片和看一个界面用的是同一双眼睛：先看结构，再看细节，最后看它有没有情绪。' }
      ]
    },
    {
      id: 'winter',
      title: '冬季拍摄的电池与手套',
      cat: '器材',
      date: '2026.01.20',
      minutes: 2,
      cover: 'p06',
      deck: '零下十度，电掉得比快门快。一些笨办法，和一些更笨的教训。',
      capL: '赛里木湖 · 18:26',
      capR: '零下 12 度',
      body: [
        { t: 'p', lead: true, v: '零下十度，相机的电掉得比快门快。第一次在冬天拍，我带了三块电池，两块在半小时内就报警了。' },
        { t: 'p', v: '后来学乖了：电池贴身放，用一块拿一块；备用电池揣在内袋，靠体温续命。' },
        { t: 'p', v: '还有手套。薄的触屏手套操作相机可以，但站久了手指会僵。我的办法是薄手套外面再套一层厚的，拍的时候脱外层。麻烦，但管用。' },
        { t: 'p', v: '最后一条：别把相机一直挂在外面。进屋之前装进包里，让它慢慢回温，不然镜头会起雾。' }
      ]
    }
  ];

  let POSTS = DEFAULT_POSTS;
  const imgUrl = src => /^(?:https?:|\/|assets\/)/.test(src) ? src : `${BASE}${src}.jpg`;

  const pad = n => String(n).padStart(2, '0');
  const findPost = id => POSTS.find(p => p.id === id) || POSTS[0];

  function renderBody(blocks) {
    return blocks.map(b => {
      if (b.t === 'h2') return `<h2>${b.v}</h2>`;
      if (b.t === 'quote') return `<blockquote>${b.v}</blockquote>`;
      if (b.t === 'img') {
        return `<figure><img src="${imgUrl(b.src)}" alt="" loading="lazy">${b.cap ? `<figcaption>${b.cap}</figcaption>` : ''}</figure>`;
      }
      return `<p${b.lead ? ' class="lead"' : ''}>${b.v}</p>`;
    }).join('');
  }

  /* ==========================================================================
     列表页
     ========================================================================== */
  function renderList() {
    const feature = document.getElementById('feature');
    if (!feature) return;

    const [latest, ...rest] = POSTS;
    document.getElementById('countMeta').innerHTML = `${POSTS.length} 篇 · 随笔与手记<br>更新至 ${latest.date.replace(/\./g, '-').slice(0, 7)}`;
    document.getElementById('footCount').textContent = `共 ${POSTS.length} 篇文章`;

    feature.href = `article.html?id=${latest.id}`;
    feature.innerHTML = `
      <div class="pic"><img src="${imgUrl(latest.cover)}" alt=""></div>
      <div class="txt">
        <div class="tag"><i></i>最新 · ${latest.cat}</div>
        <h2>${latest.title}</h2>
        <p>${latest.deck}</p>
        <div class="when"><span>${latest.date}</span><span>${latest.minutes} 分钟阅读</span></div>
        <span class="go">阅读全文 <span>→</span></span>
      </div>`;

    document.getElementById('rows').innerHTML = rest.map((post, i) => `
      <a class="row" href="article.html?id=${post.id}">
        <span class="no">${pad(i + 2)}</span>
        <h3>${post.title}</h3>
        <span class="cat">${post.cat}</span>
        <span class="date">${post.date}</span>
        <span class="ar">↗</span>
      </a>`).join('');
  }

  /* ==========================================================================
     内页
     ========================================================================== */
  function renderArticle() {
    const root = document.getElementById('articleRoot');
    if (!root) return;

    const id = new URLSearchParams(location.search).get('id');
    const post = findPost(id);
    const index = POSTS.indexOf(post);
    const prev = POSTS[(index - 1 + POSTS.length) % POSTS.length];
    const next = POSTS[(index + 1) % POSTS.length];

    document.title = `${post.title} · 文章`;

    document.getElementById('aKicker').innerHTML =
      `<i></i>${post.cat} · ${post.date} · ${post.minutes} 分钟`;
    document.getElementById('aTitle').textContent = post.title;
    document.getElementById('aDeck').textContent = post.deck;

    const heroImg = document.getElementById('aHeroImg');
    heroImg.src = imgUrl(post.cover);
    heroImg.alt = post.title;
    document.getElementById('capL').textContent = post.capL || '';
    document.getElementById('capR').textContent = post.capR || '';

    document.getElementById('aBody').innerHTML = renderBody(post.body);

    const pager = document.getElementById('aPager');
    pager.innerHTML = `
      <a href="article.html?id=${prev.id}"><span>上一篇</span><b>${prev.title}</b></a>
      <a href="article.html?id=${next.id}"><span>下一篇</span><b>${next.title}</b></a>`;
  }

  async function boot() {
    const preview = new URLSearchParams(location.search).get('preview') === '1';
    const url = preview ? '/api/content/articles' : 'data/articles.json';
    try {
      const r = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      if (r.ok) {
        const d = await r.json();
        const data = d.content || d;
        if (data && Array.isArray(data.posts) && data.posts.length) POSTS = data.posts;
      }
    } catch (e) { /* 用默认数据 */ }
    const page = document.body.dataset.page;
    if (page === 'articles') renderList();
    if (page === 'article') renderArticle();
  }
  boot();
})();
