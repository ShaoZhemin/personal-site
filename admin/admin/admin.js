/* 后台逻辑：内容编辑、草稿、发布、预览 */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const state = {
    data: { site: null, gallery: null, articles: null },
    dirty: { site: false, gallery: false, articles: false },
    section: 'hero',
    view: 'desk',
    album: null,
    post: null,
    jproject: null,
    jbuf: null,
    jfilter: 'all',
    comments: [],
    commentsLoaded: false,
    commentsError: false,
    timer: {},
  };

  const TITLES = { hero: '首屏', projects: '项目列表', contact: '联系方式', footer: '页脚', gallery: '图库', articles: '文章', journal: '项目日志', comments: '留言' };

  const DEFAULT = {
    site: {
      hero: { line1: '拿着相机走世界', line2: '打开数字新世界', lede: '「书里有一个世界」「翻一页，就是另一个世界」', cta: '查看网站', location: '新疆 · 赛里木湖' },
      projects: [
        { title: '图库', meta: '摄影作品', count: '128 张', href: 'gallery.html' },
        { title: '文章', meta: '长文与笔记', count: '24 篇', href: 'articles.html' },
        { title: '日志', meta: '日常记录', count: '36 篇', href: 'journal.html' },
      ],
      contact: {
        title: '一起，做点有重量的事。', accent: '有重量的事', email: 'shaozhemin@axaj.org',
        links: [
          { label: 'B站', href: 'https://space.bilibili.com/14123045' },
          { label: 'GitHub', href: 'https://github.com/ShaoZhemin' },
          { label: '公众号', href: 'https://mp.weixin.qq.com/s/QzWyLu7QpwlSP-3TXcrjBw' },
        ],
      },
      footer: { left: '© 2026 邵哲敏', right: '设计与开发 · 邵哲敏' },
    },
    gallery: { albums: [] },
    articles: { posts: [] },
    journal: { projects: [] },
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const imgUrl = src => {
    if (/^https?:|^\//.test(src)) return src;
    if (src.startsWith('assets/')) return '/' + src;
    return `/assets/img/albums/${src}.jpg`;
  };

  function getPath(obj, path) {
    return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }
  function setPath(obj, path, value) {
    const keys = path.split('.');
    let o = obj;
    for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
    o[keys[keys.length - 1]] = value;
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function syncDirty() {
    const any = Object.values(state.dirty).some(Boolean);
    $('#dirty').classList.toggle('show', any);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'X-Admin': '1', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
      ...opts,
    });
    if (res.status === 401) { location.href = '/admin/login'; throw new Error('unauth'); }
    return res;
  }

  /* ---------------- 表单小件 ---------------- */
  function field(label, path, value, hint) {
    return `<div class="field"><label>${label}${hint ? `<em>${hint}</em>` : ''}</label>
      <input class="input" data-path="${path}" value="${esc(value)}"></div>`;
  }
  function sectionHead(title, sub, extra = '') {
    return `<div class="page-head"><h1>${title}</h1><p>${sub}</p>${extra}</div>`;
  }

  /* ---------------- 站点信息 ---------------- */
  function renderHero() {
    const h = state.data.site.hero;
    return sectionHead('首屏', '首页第一屏的文字，右边会实时预览。') + `
      <div class="card">
        <h2>标题</h2><p class="hint">第二行以渐变色显示，字号约为第一行的 64%。</p>
        ${field('第一行', 'hero.line1', h.line1)}
        ${field('第二行', 'hero.line2', h.line2)}
      </div>
      <div class="card">
        <h2>副标题与按钮</h2>
        ${field('小字', 'hero.lede', h.lede)}
        <div class="pair">${field('按钮文字', 'hero.cta', h.cta)}${field('左下角地点', 'hero.location', h.location)}</div>
      </div>`;
  }

  function renderProjects() {
    const rows = state.data.site.projects.map((p, i) => `
      <div class="pitem">
        <div class="ph">
          <span class="n">${String(i + 1).padStart(2, '0')}</span>
          <input class="m t" data-path="projects.${i}.title" value="${esc(p.title)}" placeholder="标题">
          <button class="del" data-del="${i}" title="删除">×</button>
        </div>
        <div class="pair">
          <input class="m" data-path="projects.${i}.meta" value="${esc(p.meta)}" placeholder="副标题">
          <input class="m" data-path="projects.${i}.count" value="${esc(p.count)}" placeholder="数量">
        </div>
        <input class="m" style="margin-top:8px" data-path="projects.${i}.href" value="${esc(p.href)}" placeholder="链接，例如 gallery.html">
      </div>`).join('');
    return sectionHead('项目列表', '首页中间那几行，可以增删和改链接。') + `
      <div class="card"><h2>项目</h2><p class="hint">顺序就是首页显示顺序。</p>
        ${rows}<span class="add" id="addProj">+ 添加一行</span></div>`;
  }

  function renderContact() {
    const c = state.data.site.contact;
    const links = c.links.map((l, i) => `
      <div class="pair" style="align-items:end">
        ${field('名称', `contact.links.${i}.label`, l.label)}
        ${field('链接', `contact.links.${i}.href`, l.href)}
      </div>`).join('');
    return sectionHead('联系方式', '联系区的标题、邮箱和三个链接。') + `
      <div class="card"><h2>标题</h2>
        ${field('标题', 'contact.title', c.title)}
        ${field('高亮部分', 'contact.accent', c.accent, '要用渐变色显示的字')}</div>
      <div class="card"><h2>邮箱</h2>${field('邮箱', 'contact.email', c.email)}</div>
      <div class="card"><h2>链接</h2><p class="hint">留空则隐藏该链接。</p>${links}</div>`;
  }

  function renderFooter() {
    const f = state.data.site.footer;
    return sectionHead('页脚', '最下面那一条。') + `
      <div class="card"><h2>文字</h2>
        <div class="pair">${field('版权', 'footer.left', f.left)}${field('署名', 'footer.right', f.right)}</div></div>`;
  }

  /* ---------------- 图库 ---------------- */
  function renderGallery() {
    const albums = state.data.gallery.albums;
    const total = albums.reduce((n, a) => n + (a.photos ? a.photos.length : 0), 0);
    if (state.album !== null) return renderAlbumEditor(state.album);

    const items = albums.map((a, i) => `
      <div class="alist-item">
        <img class="thumb" src="${a.cover ? imgUrl(a.cover) : (a.photos?.[0] ? imgUrl(a.photos[0].src) : '/assets/img/logo-64.png')}" alt="">
        <div class="ai"><div class="name">${esc(a.title)}</div>
          <div class="sub">${a.photos ? a.photos.length : 0} 张 · ${esc(a.date || '')}</div></div>
        <button class="btn sm" data-edit-album="${i}">编辑</button>
        <button class="del" data-del-album="${i}">×</button>
      </div>`).join('');

    return sectionHead('图库', `${albums.length} 个相册 · ${total} 张照片`, '') + `
      <div class="card">
        <div class="row-actions"><button class="btn" id="newAlbum">＋ 新建相册</button></div>
        ${items || '<div class="empty">还没有相册，先新建一个。</div>'}
      </div>`;
  }

  function renderAlbumEditor(index) {
    const albums = state.data.gallery.albums;
    const a = albums[index];
    const photos = (a.photos || []).map((p, j) => `
      <figure class="ph">
        <img src="${imgUrl(p.src)}" alt="">
        <figcaption>
          <input class="psrc" data-path="albums.${index}.photos.${j}.title" value="${esc(p.title || '')}" placeholder="标题">
          <span class="ptime">
            <input class="ptime-in" data-path="albums.${index}.photos.${j}.time" value="${esc(p.time || '')}" placeholder="时间">
          </span>
        </figcaption>
        <button class="ph-del" data-del-photo="${j}" title="删除">×</button>
        <button class="ph-cover" data-cover-photo="${j}">设为封面</button>
      </figure>`).join('');

    return `<div class="backline"><button class="link" id="backAlbums">← 所有相册</button></div>
      ${sectionHead(esc(a.title), '编辑相册信息和照片。')}
      <div class="card">
        <h2>相册信息</h2>
        ${field('标题', `albums.${index}.title`, a.title)}
        <div class="pair">
          ${field('地点', `albums.${index}.place`, a.place)}
          ${field('日期', `albums.${index}.date`, a.date, '例如 2026.11')}
        </div>
      </div>
      <div class="card">
        <h2>照片 ${(a.photos || []).length} 张</h2>
        <p class="hint">拖入或点击上传，上传后自动压缩。第一张就是封面，也可以单独指定。</p>
        <div class="photo-grid">${photos || '<div class="empty">还没有照片</div>'}</div>
        <label class="upload-btn">＋ 上传照片<input type="file" id="albumUpload" accept="image/*" multiple hidden></label>
      </div>`;
  }

  /* ---------------- 文章 ---------------- */
  const bodyToText = blocks => blocks.map(b => {
    if (b.t === 'h2') return '## ' + b.v;
    if (b.t === 'quote') return '> ' + b.v;
    if (b.t === 'img') return `![${b.cap || ''}](${b.src})`;
    return b.v;
  }).join('\n\n');

  const textToBody = text => text.split(/\n{2,}/).map(chunk => {
    const s = chunk.trim();
    if (!s) return null;
    if (s.startsWith('## ')) return { t: 'h2', v: s.slice(3).trim() };
    if (s.startsWith('> ')) return { t: 'quote', v: s.slice(2).trim() };
    const m = s.match(/^!\[(.*?)\]\((.*?)\)$/s);
    if (m) return { t: 'img', cap: m[1].trim(), src: m[2].trim() };
    return { t: 'p', v: s.replace(/\n/g, ' ') };
  }).filter(Boolean);

  function renderArticles() {
    const posts = state.data.articles.posts;
    if (state.post !== null) return renderPostEditor(state.post);

    const rows = posts.map((p, i) => `
      <div class="alist-item">
        <img class="thumb wide" src="${p.cover ? imgUrl(p.cover) : '/assets/img/logo-64.png'}" alt="">
        <div class="ai"><div class="name">${esc(p.title)}</div>
          <div class="sub">${esc(p.cat || '')} · ${esc(p.date || '')} · ${p.body ? p.body.length : 0} 段</div></div>
        <button class="btn sm" data-edit-post="${i}">编辑</button>
        <button class="del" data-del-post="${i}">×</button>
      </div>`).join('');

    return sectionHead('文章', `${posts.length} 篇。第一篇会作为首页头条。`) + `
      <div class="card">
        <div class="row-actions"><button class="btn" id="newPost">＋ 新建文章</button></div>
        ${rows || '<div class="empty">还没有文章。</div>'}
      </div>`;
  }

  function renderPostEditor(index) {
    const p = state.data.articles.posts[index];
    return `<div class="backline"><button class="link" id="backPosts">← 所有文章</button></div>
      ${sectionHead(esc(p.title || '未命名'), '改完自动存草稿，点发布上线。')}
      <div class="card">
        <h2>基本信息</h2>
        ${field('标题', `posts.${index}.title`, p.title)}
        ${field('摘要', `posts.${index}.deck`, p.deck)}
        <div class="pair">
          ${field('分类', `posts.${index}.cat`, p.cat)}
          ${field('日期', `posts.${index}.date`, p.date, '例如 2026.11.18')}
        </div>
        <div class="pair">
          ${field('阅读时长', `posts.${index}.minutes`, p.minutes, '分钟')}
          ${field('封面图', `posts.${index}.cover`, p.cover, '相册文件名或上传路径')}
        </div>
        <label class="upload-btn small">上传封面<input type="file" id="coverUpload" accept="image/*" hidden></label>
      </div>
      <div class="card">
        <h2>正文</h2>
        <p class="hint">空行分段；<code>## 小标题</code>、<code>&gt; 引用</code>、<code>![说明](图片路径)</code>。</p>
        <textarea class="input textarea body-area" id="bodyArea">${esc(bodyToText(p.body || []))}</textarea>
      </div>`;
  }

  /* ---------------- 渲染 ---------------- */
  function currentName() {
    if (state.section === 'gallery') return 'gallery';
    if (state.section === 'articles') return 'articles';
    return 'site';
  }

  function render() {
    const map = {
      hero: renderHero, projects: renderProjects, contact: renderContact, footer: renderFooter,
      gallery: renderGallery, articles: renderArticles, journal: renderJournal, comments: renderComments,
    };
    document.body.classList.toggle('no-preview', state.section === 'journal' || state.section === 'comments');
    $('#editor').innerHTML = map[state.section]();
    $('#crumb').textContent = TITLES[state.section];
    $$('[data-sec]').forEach(a => a.classList.toggle('on', a.dataset.sec === state.section));
    const cnt = $('#cmNavCount');
    if (cnt) cnt.textContent = state.comments.length || '';
    if (state.section === 'comments' && !state.commentsLoaded) loadComments();
    renderPreview();
  }

  function previewUrl() {
    if (state.section === 'gallery') {
      const id = state.album !== null && state.data.gallery.albums[state.album]?.id;
      return id ? `/album.html?preview=1&id=${encodeURIComponent(id)}` : '/gallery.html?preview=1';
    }
    if (state.section === 'articles') {
      const id = state.post !== null && state.data.articles.posts[state.post]?.id;
      return id ? `/article.html?preview=1&id=${encodeURIComponent(id)}` : '/articles.html?preview=1';
    }
    return '/?preview=1';
  }

  function renderPreview() {
    if (state.section === 'journal' || state.section === 'comments') return;
    const stage = $('#stage');
    const src = previewUrl() + '&t=' + Date.now();
    if (state.view === 'phone') {
      stage.innerHTML = `<div class="phone-frame"><iframe src="${src}" tabindex="-1"></iframe></div>`;
    } else {
      stage.innerHTML = `<div class="frame">
        <div class="chrome"><i></i><i></i><i></i><span class="u">shaozhemin.com</span></div>
        <div class="screen"><iframe src="${src}" tabindex="-1"></iframe></div>
      </div>`;
    }
  }

  /* ---------------- 保存 ---------------- */
  async function saveDraft(name) {
    const res = await api(`/api/content/${name}`, { method: 'PUT', body: JSON.stringify(state.data[name]) });
    if (res.ok) {
      state.dirty[name] = false;
      syncDirty();
      toast('已存草稿');
      renderPreview();
    } else {
      toast('保存失败');
    }
  }

  function scheduleSave(changed) {
    state.dirty[changed] = true;
    syncDirty();
    clearTimeout(state.timer[changed]);
    state.timer[changed] = setTimeout(() => saveDraft(changed), 900);
  }

  /* ---------------- 事件 ---------------- */
  function bind() {
    document.addEventListener('input', e => {
      const jp = e.target.dataset.jp;
      if (jp && state.jbuf) {
        setPath(state.jbuf.data, jp, e.target.value);
        return;
      }
      const path = e.target.dataset.path;
      if (path) {
        const target = state.section === 'gallery' ? state.data.gallery
          : state.section === 'articles' ? state.data.articles
          : state.data.site;
        const root = path.startsWith('albums.') ? state.data.gallery
          : path.startsWith('posts.') ? state.data.articles
          : state.data.site;
        setPath(root, path, e.target.value);
        scheduleSave(currentName());
        return;
      }
      if (e.target.id === 'bodyArea' && state.post !== null) {
        state.data.articles.posts[state.post].body = textToBody(e.target.value);
        scheduleSave('articles');
      }
    });

    $('#editor').addEventListener('click', async e => {
      const t = e.target;
      if (handleJournalClick(t)) return;
      if (handleCommentsClick(t)) return;

      if (t.dataset.del !== undefined) {
        state.data.site.projects.splice(Number(t.dataset.del), 1);
        render(); scheduleSave('site'); return;
      }
      if (t.id === 'addProj') {
        state.data.site.projects.push({ title: '新项目', meta: '', count: '', href: '#' });
        render(); scheduleSave('site'); return;
      }

      if (t.id === 'newAlbum') {
        state.data.gallery.albums.unshift({
          id: 'album-' + Date.now(), title: '新相册', place: '', date: '', cover: '', photos: [],
        });
        state.album = 0; render(); scheduleSave('gallery'); return;
      }
      if (t.dataset.delAlbum !== undefined) {
        if (!confirm('删除这个相册？')) return;
        state.data.gallery.albums.splice(Number(t.dataset.delAlbum), 1);
        render(); saveDraft('gallery'); return;
      }
      if (t.dataset.editAlbum !== undefined) {
        state.album = Number(t.dataset.editAlbum); render(); return;
      }
      if (t.id === 'backAlbums') { state.album = null; render(); return; }

      if (t.dataset.delPhoto !== undefined && state.album !== null) {
        state.data.gallery.albums[state.album].photos.splice(Number(t.dataset.delPhoto), 1);
        render(); saveDraft('gallery'); return;
      }
      if (t.dataset.coverPhoto !== undefined && state.album !== null) {
        const a = state.data.gallery.albums[state.album];
        a.cover = a.photos[Number(t.dataset.coverPhoto)].src;
        render(); saveDraft('gallery'); return;
      }

      if (t.id === 'newPost') {
        state.data.articles.posts.unshift({
          id: 'post-' + Date.now(), title: '新文章', cat: '', date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
          minutes: 5, cover: '', deck: '', capL: '', capR: '', body: [],
        });
        state.post = 0; render(); scheduleSave('articles'); return;
      }
      if (t.dataset.delPost !== undefined) {
        if (!confirm('删除这篇文章？')) return;
        state.data.articles.posts.splice(Number(t.dataset.delPost), 1);
        render(); saveDraft('articles'); return;
      }
      if (t.dataset.editPost !== undefined) {
        state.post = Number(t.dataset.editPost); render(); return;
      }
      if (t.id === 'backPosts') { state.post = null; render(); return; }
    });

    $('#editor').addEventListener('change', async e => {
      if (e.target.dataset.jmedia) {
        const si = Number(e.target.dataset.si);
        const files = Array.from(e.target.files || []);
        if (!state.jbuf || !state.jbuf.data.sections[si]) return;
        const sec = state.jbuf.data.sections[si];
        sec.media = sec.media || [];
        for (const f of files) {
          toast('上传中…');
          const fd = new FormData();
          fd.append('file', f);
          const r = await api('/api/upload', { method: 'POST', body: fd, headers: { 'X-Admin': '1' } });
          if (!r.ok) { toast('上传失败'); continue; }
          const d = await r.json();
          sec.media.push({ type: f.type.startsWith('video') ? 'video' : 'image', src: d.url, caption: '' });
        }
        render();
        toast('已插入，记得点保存');
        return;
      }
      if (e.target.id === 'albumUpload' && state.album !== null) {
        const files = Array.from(e.target.files || []);
        const album = state.data.gallery.albums[state.album];
        for (const f of files) {
          const fd = new FormData();
          fd.append('file', f);
          const r = await api('/api/upload', { method: 'POST', body: fd, headers: { 'X-Admin': '1' } });
          if (!r.ok) { toast('上传失败'); continue; }
          const d = await r.json();
          album.photos.push({ src: d.url, title: f.name.replace(/\.[^.]+$/, ''), time: '' });
        }
        render(); saveDraft('gallery');
        toast(`已上传 ${files.length} 张`);
      }
      if (e.target.id === 'coverUpload' && state.post !== null) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const fd = new FormData();
        fd.append('file', f);
        const r = await api('/api/upload', { method: 'POST', body: fd, headers: { 'X-Admin': '1' } });
        if (!r.ok) { toast('上传失败'); return; }
        const d = await r.json();
        state.data.articles.posts[state.post].cover = d.url;
        render(); saveDraft('articles');
      }
    });

    $$('[data-sec]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        state.section = a.dataset.sec;
        state.album = null; state.post = null;
        render();
      });
    });

    $$('.pv-tabs button').forEach(b => {
      b.addEventListener('click', () => {
        state.view = b.dataset.view;
        $$('.pv-tabs button').forEach(x => x.classList.toggle('on', x === b));
        renderPreview();
      });
    });

    $('#publish').addEventListener('click', async () => {
      for (const name of ['site', 'gallery', 'articles', 'journal']) {
        await api(`/api/content/${name}`, { method: 'PUT', body: JSON.stringify(state.data[name]) });
        state.dirty[name] = false;
      }
      syncDirty();
      const pub = await api('/api/publish', { method: 'POST', body: '{}' });
      if (pub.ok) { toast('已发布到网站'); renderPreview(); } else { toast('发布失败'); }
    });

    $('#discard').addEventListener('click', async () => {
      if (!confirm('丢弃所有草稿，恢复成线上版本？')) return;
      await api('/api/discard', { method: 'POST', body: '{}' });
      await load();
      toast('已恢复线上版本');
    });

    $('#logout').addEventListener('click', async () => {
      await fetch('/api/logout', { method: 'POST', headers: { 'X-Admin': '1' } });
      location.href = '/';
    });

    window.addEventListener('beforeunload', e => {
      if (Object.values(state.dirty).some(Boolean)) { e.preventDefault(); e.returnValue = ''; }
    });
  }

  /* ---------------- 项目日志（论坛式） ---------------- */
  const J_STATES = ['已发布', '内测'];
  const jLatest = p => (p.versions || [])[0] || {};
  const jCur = () => state.data.journal.projects[state.jproject];

  function jKindCls(k) { return k === '新增' ? 'new' : k === '优化' ? 'imp' : k === '修复' ? 'fix' : 'brk'; }

  function jItems(v) {
    if (!v || !v.sections) return [];
    const sec = v.sections.find(s => s.id === 'changes') || v.sections[0];
    const b = sec && (sec.blocks || []).find(x => x.t === 'list');
    return b ? b.items.map(i => ({ kind: i.label, text: i.text })) : [];
  }

  function jCode(v) {
    const sec = (v.sections || []).find(s => s.id === 'install');
    const b = sec && (sec.blocks || [])[0];
    return b && b.t === 'code' ? { lang: b.lang || 'bash', code: String(b.html || '').replace(/<[^>]+>/g, '') } : null;
  }

  function jItemRows(items) {
    return items.map((it, i) => `<div class="jrow">
      <select data-jp="items.${i}.kind">${['新增', '优化', '修复', '已知'].map(k => `<option ${k === it.kind ? 'selected' : ''}>${k}</option>`).join('')}</select>
      <input data-jp="items.${i}.text" value="${esc(it.text)}" placeholder="这一条更新…">
      <button class="x" data-jdelitem="${i}">×</button>
    </div>`).join('');
  }

  function jSectionToEditable(sec) {
    const b = (sec.blocks || [])[0] || { t: 'p' };
    const type = b.t === 'list' ? 'list' : b.t === 'code' ? 'code' : b.t === 'table' ? 'table' : 'p';
    let content = '';
    if (type === 'list') content = (b.items || []).map(i => `${i.label || '新增'} | ${i.text || ''}`).join('\n');
    else if (type === 'code') content = String(b.html || '').replace(/<[^>]+>/g, '');
    else if (type === 'table') content = [b.head ? b.head.join(' | ') : '', ...(b.rows || []).map(r => r.join(' | '))].filter(Boolean).join('\n');
    else content = b.text || '';
    return { title: sec.title || '', type, lang: b.lang || 'bash', content, media: (sec.media || []).map(m => ({ type: m.type, src: m.src, caption: m.caption || '' })) };
  }

  function jEditableToSections(list) {
    return (list || []).map((sec, i) => {
      const title = (sec.title || '').trim() || '小节';
      if (sec.type === 'code') return { id: 's' + i, title, media: sec.media || [], blocks: [{ t: 'code', lang: sec.lang || 'bash', html: esc(sec.content || '') }] };
      if (sec.type === 'table') {
        const lines = (sec.content || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split('|').map(c => c.trim()));
        return { id: 's' + i, title, media: sec.media || [], blocks: [{ t: 'table', head: lines[0] || [], rows: lines.slice(1) }] };
      }
      if (sec.type === 'list') {
        const items = (sec.content || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
          const m = l.split('|');
          const label = (m[0] || '').trim() || '新增';
          return { label, cls: jKindCls(label), text: (m.slice(1).join('|') || '').trim() };
        }).filter(x => x.text);
        return { id: 's' + i, title, media: sec.media || [], blocks: [{ t: 'list', items }] };
      }
      return { id: 's' + i, title, media: sec.media || [], blocks: [{ t: 'p', text: (sec.content || '').trim() }] };
    });
  }

  function jVersionForm(data, title, saveLabel) {
    const secs = data.sections || [];
    return `<div class="jvcard editing">
      <div class="jvhead"><b>${esc(title)}</b>
        <span class="jsp"></span>
        <button class="btn sm" data-jsave>${saveLabel}</button>
        <button class="btn sm gh" data-jcancel>取消</button>
      </div>
      <div class="pair">
        <div class="field"><label>版本号</label><input class="input" data-jp="v" value="${esc(data.v)}" placeholder="v0.5.0"></div>
        <div class="field"><label>日期</label><input class="input" data-jp="date" value="${esc(data.date)}" placeholder="2026-12-08"></div>
      </div>
      <div class="pair">
        <div class="field"><label>状态</label><select class="input" data-jp="state">${J_STATES.map(st => `<option ${st === data.state ? 'selected' : ''}>${st}</option>`).join('')}</select></div>
        <div class="field"><label>模型</label><input class="input" data-jp="model" value="${esc(data.model)}" placeholder="DeepSeek-V4"></div>
      </div>
      <div class="field"><label>摘要</label><textarea class="input textarea" data-jp="summary" style="height:56px">${esc(data.summary)}</textarea></div>

      <div class="jlabel">小节</div>
      ${secs.map((sec, i) => `<div class="jsecedit">
        <div class="jsechead">
          <input class="input" data-jp="sections.${i}.title" value="${esc(sec.title)}" placeholder="小节标题，例如 安装">
          <select class="jsmall" data-jp="sections.${i}.type">
            ${[['list', '列表'], ['code', '代码'], ['p', '段落'], ['table', '表格']].map(([k, l]) => `<option value="${k}" ${sec.type === k ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
          <button class="x" data-jdelsection="${i}">×</button>
        </div>
        ${sec.type === 'code' ? `<input class="input jsmallin" data-jp="sections.${i}.lang" value="${esc(sec.lang)}" placeholder="语言，例如 bash">` : ''}
        <textarea class="input textarea" data-jp="sections.${i}.content" style="height:74px;font-size:11.5px;line-height:1.7">${esc(sec.content)}</textarea>
        ${sec.type === 'list' ? '<div class="jhint">每行一条，写法：新增 | 文本内容</div>' : sec.type === 'table' ? '<div class="jhint">每行一行表格，用 | 分隔；第一行是表头</div>' : ''}
        <div class="jmedia">
          ${(sec.media || []).map((m, mi) => `<div class="jm">
            ${m.type === 'video' ? `<video src="${esc(m.src)}" muted></video>` : `<img src="${esc(m.src)}" alt="">`}
            <button class="x" data-jdelmedia="${i}.${mi}">×</button>
            <input class="jcap" data-jp="sections.${i}.media.${mi}.caption" value="${esc(m.caption)}" placeholder="说明">
          </div>`).join('')}
          <label class="jaddm">＋ 图片<input type="file" data-jmedia="img" data-si="${i}" accept="image/*" multiple hidden></label>
          <label class="jaddm">＋ 视频<input type="file" data-jmedia="video" data-si="${i}" accept="video/*" hidden></label>
        </div>
      </div>`).join('')}
      <span class="jadd" data-jaddsection>＋ 添加小节</span>
    </div>`;
  }

  function jVersionCard(p, v, i) {
    if (state.jbuf && state.jbuf.kind === 'version' && state.jbuf.index === i) {
      return jVersionForm(state.jbuf.data, v.v, '保存');
    }
    const items = jItems(v);
    return `<div class="jvcard">
      <div class="jvhead">
        <span class="av"><img src="/assets/img/logo-64.png" alt=""></span>
        <b>邵哲敏</b><span class="jwho">发布了</span>
        <span class="jver">${esc(v.v)}</span>
        <span class="jsp"></span>
        <span class="jd">${esc(v.date)} · ${esc(v.state)}</span>
      </div>
      ${v.summary ? `<p>${esc(v.summary)}</p>` : ''}
      <ul>${items.map(it => `<li><span class="k ${jKindCls(it.kind)}">${esc(it.kind)}</span>${esc(it.text)}</li>`).join('')}</ul>
      <div class="jvfoot"><a data-jeditver="${i}">编辑</a><a data-jdelver="${i}">删除</a></div>
    </div>`;
  }

  function renderJournal() {
    if (state.jproject !== null) return renderThread();
    return renderFeed();
  }

  function renderFeed() {
    const ps = state.data.journal.projects;
    const f = state.jfilter || 'all';
    const list = ps.filter(p => f === 'all' || (jLatest(p).stateType || 'ok') === f);
    const rows = list.map(p => {
      const i = ps.indexOf(p), l = jLatest(p);
      return `<div class="jthread" data-open="${i}">
        <div class="av"><img src="/assets/img/logo-64.png" alt=""></div>
        <div>
          <div class="jname">${esc(p.name)} <span class="jpill ${l.stateType === 'beta' ? 'beta' : 'ok'}"><i></i>${l.stateType === 'beta' ? '内测' : '已发布'}</span></div>
          <p class="jsnip">${esc(p.desc || '')}</p>
          <div class="jtags">${(p.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
          <div class="jmeta"><b>${esc(l.v || '')}</b> · 最新版本</div>
        </div>
        <div class="jside">${p.versions.length} 个版本<br>${esc(String(l.date || '').slice(5))}</div>
      </div>`;
    }).join('');
    const total = ps.reduce((n, p) => n + p.versions.length, 0);
    return `<div class="jfeed">
      <div class="jhead">
        <div><h1>项目日志</h1><p>${ps.length} 个项目 · ${total} 个版本</p></div>
        <button class="btn jpri" data-jnewproj>＋ 发布新项目</button>
      </div>
      <div class="jcomposer">
        <span class="av"><img src="/assets/img/logo-64.png" alt=""></span>
        <input class="jin" id="jNewName" placeholder="发布一个新项目，先写个名字…">
        <button class="btn" id="jCreate">发布</button>
      </div>
      <div class="jfilters">
        ${[['all', '全部'], ['ok', '已发布'], ['beta', '内测']].map(([k, label]) =>
          `<a class="${f === k ? 'on' : ''}" data-jfilter="${k}">${label}</a>`).join('')}
      </div>
      ${rows || '<div class="empty">还没有项目。</div>'}
    </div>`;
  }

  function renderThread() {
    const p = jCur();
    if (!p) return renderFeed();

    const editingProject = state.jbuf && state.jbuf.kind === 'project';
    const post = editingProject ? `<div class="jpost editing">
        <div class="field"><label>项目名</label><input class="input" data-jp="name" value="${esc(state.jbuf.data.name)}"></div>
        <div class="field"><label>简介</label><textarea class="input textarea" data-jp="desc" style="height:56px">${esc(state.jbuf.data.desc)}</textarea></div>
        <div class="field"><label>标签（用逗号分隔）</label><input class="input" data-jp="tags" value="${esc(state.jbuf.data.tags)}"></div>
        <div class="jvfoot"><button class="btn sm" data-jsave>保存</button><button class="btn sm gh" data-jcancel>取消</button></div>
      </div>` : `<div class="jpost">
        <div class="jwho">
          <span class="av"><img src="/assets/img/logo-64.png" alt=""></span>
          <div><b>邵哲敏</b><span>${esc(p.versions.length ? p.versions[p.versions.length - 1].date : '')} 创建 · ${p.versions.length} 个版本</span></div>
          <span class="jacts"><a data-jeditproj>编辑项目信息</a><a data-jdelproj>删除项目</a></span>
        </div>
        <h1>${esc(p.name)}</h1>
        <p class="jdesc">${esc(p.desc || '')}</p>
        <div class="jtags">${(p.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
      </div>`;

    const versions = p.versions.map((v, i) => jVersionCard(p, v, i)).join('');
    const composing = state.jbuf && state.jbuf.kind === 'new';

    return `<div class="jfeed">
      <div class="jback"><button class="link" data-jback>← 所有项目</button></div>
      ${post}
      <div class="jsec"><h2>版本更新</h2><span>${p.versions.length} 个版本</span></div>
      ${versions || '<div class="empty">还没有版本</div>'}
      ${composing ? jVersionForm(state.jbuf.data, '新版本', '发布版本') : `<button class="jnewver" data-jnewver>＋ 发布新版本</button>`}
    </div>`;
  }

  function createJournalProject(name) {
    const p = { id: 'p' + Date.now(), name: (name || '新项目').trim(), desc: '', tags: [], versions: [] };
    state.data.journal.projects.unshift(p);
    state.jproject = 0;
    state.jbuf = { kind: 'project', data: { name: p.name, desc: '', tags: '' } };
    render();
  }

  function openVersionBuf(v, index) {
    const c = jCode(v) || { lang: 'bash', code: '' };
    state.jbuf = {
      kind: 'version', index,
      data: {
        v: v.v, short: v.short, date: v.date, state: v.state, model: v.model || '',
        summary: v.summary || '', sections: (v.sections || []).map(jSectionToEditable)
      }
    };
    render();
  }

  function openNewVersionBuf() {
    const p = jCur();
    const last = p && p.versions[0] || {};
    state.jbuf = {
      kind: 'new', index: -1,
      data: {
        v: '', date: new Date().toISOString().slice(0, 10), state: '已发布',
        model: last.model || '', summary: '',
        sections: [
          { title: '这次更新了什么', type: 'list', lang: 'bash', content: '新增 | ' },
          { title: '安装', type: 'code', lang: 'bash', content: '' }
        ]
      }
    };
    render();
  }

  function saveJournalBuf() {
    const buf = state.jbuf;
    const p = jCur();
    if (!buf || !p) { toast('编辑已失效，请重新打开版本'); return; }

    // 保存前把表单里所有输入同步进缓冲，避免漏掉未触发 input 的值
    try {
      $$('#editor [data-jp]').forEach(el => setPath(buf.data, el.dataset.jp, el.value));
    } catch (err) { /* 忽略 */ }

    if (buf.kind === 'project') {
      p.name = (buf.data.name || '').trim() || '未命名项目';
      p.desc = buf.data.desc || '';
      p.tags = (buf.data.tags || '').split(/[,，]/).map(t => t.trim()).filter(Boolean);
    } else {
      const d = buf.data;
      if (!d.v || !String(d.v).trim()) {
        toast('请先填版本号，例如 v0.1.0');
        const el = $('#editor [data-jp="v"]');
        if (el) { el.focus(); el.style.borderColor = '#e05a5a'; }
        return;
      }
      const v = String(d.v).trim();
      const short = 'v' + v.replace(/^v/i, '').split('.').slice(0, 2).join('.');
      const sections = jEditableToSections(d.sections);

      if (buf.kind === 'version') {
        const target = p.versions[buf.index];
        const rest = (target.sections || []).filter(s => s.id !== 'changes' && s.id !== 'install');
        Object.assign(target, {
          v, short, date: d.date, state: d.state,
          stateType: d.state === '内测' ? 'beta' : 'ok',
          model: d.model, summary: d.summary,
          sections: [...sections, ...rest]
        });
      } else {
        p.versions.unshift({
          v, short, date: d.date, state: d.state,
          stateType: d.state === '内测' ? 'beta' : 'ok',
          model: d.model, place: '', summary: d.summary,
          sections, links: []
        });
      }
    }

    state.jbuf = null;
    saveDraft('journal');
    render();
  }

  function handleJournalClick(t) {
    if (state.section !== 'journal') return false;
    const sel = '[data-open],[data-jback],[data-jfilter],[data-jnewproj],[data-jeditproj],[data-jdelproj],[data-jsave],[data-jcancel],[data-jnewver],[data-jeditver],[data-jdelver],[data-jadditem],[data-jdelitem],[data-jaddsection],[data-jdelsection],[data-jdelmedia]';
    const el = (t.closest && t.closest(sel)) || t;
    const d = el.dataset || {};

    if (d.open !== undefined) { state.jproject = Number(d.open); state.jbuf = null; render(); return true; }
    if (d.jback !== undefined) { state.jproject = null; state.jbuf = null; render(); return true; }
    if (d.jfilter) { state.jfilter = d.jfilter; render(); return true; }
    if (d.jnewproj !== undefined) { createJournalProject(''); return true; }
    if (el.id === 'jCreate') { createJournalProject($('#jNewName') ? $('#jNewName').value : ''); return true; }
    if (d.jeditproj !== undefined) {
      const p = jCur();
      state.jbuf = { kind: 'project', data: { name: p.name, desc: p.desc || '', tags: (p.tags || []).join(', ') } };
      render(); return true;
    }
    if (d.jsave !== undefined) { saveJournalBuf(); return true; }
    if (d.jcancel !== undefined) { state.jbuf = null; render(); return true; }
    if (d.jdelproj !== undefined) {
      if (!confirm('删除这个项目？')) return true;
      state.data.journal.projects.splice(state.jproject, 1);
      state.jproject = null; state.jbuf = null;
      saveDraft('journal'); render(); return true;
    }
    if (d.jeditver !== undefined) { openVersionBuf(jCur().versions[Number(d.jeditver)], Number(d.jeditver)); return true; }
    if (d.jdelver !== undefined) {
      if (!confirm('删除这个版本？')) return true;
      jCur().versions.splice(Number(d.jdelver), 1);
      saveDraft('journal'); render(); return true;
    }
    if (d.jnewver !== undefined) { openNewVersionBuf(); return true; }
    if (d.jdelmedia !== undefined) {
      const [si, mi] = String(d.jdelmedia).split('.').map(Number);
      state.jbuf.data.sections[si].media.splice(mi, 1); render(); return true;
    }
    if (d.jaddsection !== undefined) { state.jbuf.data.sections.push({ title: '新小节', type: 'p', lang: 'bash', content: '' }); render(); return true; }
    if (d.jdelsection !== undefined) { state.jbuf.data.sections.splice(Number(d.jdelsection), 1); render(); return true; }
    if (d.jadditem !== undefined) { state.jbuf.data.items.push({ kind: '新增', text: '' }); render(); return true; }
    if (d.jdelitem !== undefined) { state.jbuf.data.items.splice(Number(d.jdelitem), 1); render(); return true; }
    return false;
  }

  /* ---------------- 留言管理 ---------------- */
  function fmtTs(ts) {
    const d = new Date(Number(ts) * 1000);
    if (Number.isNaN(d.getTime())) return '';
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function renderComments() {
    const items = state.comments || [];
    const rows = items.map(c => `<div class="cmcard">
      <div class="cmcard-h">
        <b>${esc(c.name || '匿名')}</b>
        <span class="cmwhere">${esc(c.projectName || c.project || '')} · ${esc(c.version || '')}</span>
        <time>${esc(fmtTs(c.ts))}</time>
        <button class="btn sm gh" data-cmdel="${esc(c.id)}">删除</button>
      </div>
      <p>${esc(c.text)}</p>
    </div>`).join('');
    const body = !state.commentsLoaded
      ? '<div class="empty">加载中…</div>'
      : state.commentsError
        ? '<div class="empty">加载失败，点「刷新」重试。</div>'
        : (rows || '<div class="empty">还没有留言。</div>');
    return `<div class="cmfeed">${sectionHead('留言', '访客无需登录即可在各版本页留言；这里只做查看和删除。')}
      <div class="cmbar"><span>共 ${items.length} 条</span><button class="btn sm" data-cmrefresh>刷新</button></div>${body}</div>`;
  }

  async function loadComments() {
    try {
      const r = await api('/api/admin/comments');
      const d = await r.json();
      state.comments = d.comments || [];
      state.commentsLoaded = true;
      state.commentsError = false;
      const cnt = $('#cmNavCount');
      if (cnt) cnt.textContent = state.comments.length || '';
    } catch (e) {
      state.commentsLoaded = true;
      state.commentsError = true;
    }
    if (state.section === 'comments') render();
  }

  async function deleteComment(id) {
    try {
      const r = await api('/api/comments/' + encodeURIComponent(id), { method: 'DELETE' });
      if (!r.ok) { toast('删除失败'); return; }
      state.comments = state.comments.filter(c => c.id !== id);
      render();
      toast('已删除');
    } catch (e) {
      toast('删除失败，请检查网络');
    }
  }

  function handleCommentsClick(t) {
    if (state.section !== 'comments') return false;
    const el = t.closest && t.closest('[data-cmdel],[data-cmrefresh]');
    if (!el) return false;
    if (el.dataset.cmrefresh !== undefined) {
      state.commentsLoaded = false;
      state.commentsError = false;
      render();
      return true;
    }
    if (el.dataset.cmdel) {
      if (!confirm('删除这条留言？')) return true;
      deleteComment(el.dataset.cmdel);
      return true;
    }
    return false;
  }

  /* ---------------- 启动 ---------------- */
  async function load() {
    const names = ['site', 'gallery', 'articles', 'journal'];
    const results = await Promise.all(names.map(n => api(`/api/content/${n}`).then(r => r.json())));
    names.forEach((n, i) => {
      const d = results[i];
      const base = JSON.parse(JSON.stringify(DEFAULT[n]));
      state.data[n] = Object.assign(base, d.content || {});
    });
    const st = await (await api('/api/status')).json();
    names.forEach(n => { state.dirty[n] = !!(st.items && st.items[n] && st.items[n].hasDraft); });
    await loadComments();
    syncDirty();
    render();
  }

  (async () => {
    try {
      const s = await (await fetch('/api/session')).json();
      if (!s.authenticated) { location.href = '/admin/login'; return; }
      bind();
      await load();
    } catch (e) {
      location.href = '/admin/login';
    }
  })();
})();
