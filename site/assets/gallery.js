/* ==========================================================================
   图库 · 相册数据与页面逻辑
   ========================================================================== */
(() => {
  'use strict';

  const BASE = 'assets/img/albums/';

  const DEFAULT_ALBUMS = [
    {
      id: 'blue-hour',
      title: '赛里木湖 · 蓝调时刻',
      place: '新疆 · 赛里木湖',
      date: '2026.11',
      cover: 'p01',
      photos: [
        { src: 'p01', title: '湖与山', time: '18:12' },
        { src: 'p02', title: '望向湖面', time: '18:42' },
        { src: 'p03', title: '傍晚的岸', time: '18:35' },
        { src: 'p09', title: '远处的雪山', time: '18:12' },
        { src: 'p04', title: '水面', time: '18:31' },
        { src: 'p05', title: '雪线', time: '18:20' }
      ]
    },
    {
      id: 'snow',
      title: '雪山与云',
      place: '新疆 · 赛里木湖',
      date: '2026.11',
      cover: 'p05',
      photos: [
        { src: 'p05', title: '雪线', time: '18:20' },
        { src: 'p07', title: '云层', time: '17:58' },
        { src: 'p09', title: '远处的雪山', time: '18:12' },
        { src: 'p03', title: '傍晚的岸', time: '18:35' }
      ]
    },
    {
      id: 'shore',
      title: '岸边的二十分钟',
      place: '新疆 · 赛里木湖',
      date: '2026.11',
      cover: 'p04',
      photos: [
        { src: 'p04', title: '水面', time: '18:31' },
        { src: 'p06', title: '石柱与湖', time: '18:26' },
        { src: 'p08', title: '侧影', time: '18:44' },
        { src: 'p02', title: '望向湖面', time: '18:42' }
      ]
    }
  ];

  let ALBUMS = DEFAULT_ALBUMS;
  const imgUrl = src => /^(?:https?:|\/|assets\/)/.test(src) ? src : `${BASE}${src}.jpg`;

  const pad = n => String(n).padStart(2, '0');
  const totalPhotos = ALBUMS.reduce((n, a) => n + a.photos.length, 0);

  /* ==========================================================================
     相册列表页
     ========================================================================== */
  function renderGallery() {
    const cols = document.querySelectorAll('.' + 'albums .col');
    if (!cols.length) return;

    document.getElementById('albumCount').textContent = `${ALBUMS.length} 个相册`;
    document.getElementById('photoCount').textContent = `${totalPhotos} 张照片`;
    document.getElementById('footCount').textContent = `共 ${ALBUMS.length} 个相册 · ${totalPhotos} 张照片`;

    ALBUMS.forEach((album, i) => {
      const el = document.createElement('a');
      el.className = 'album';
      el.style.order = String(i);
      el.href = `album.html?id=${encodeURIComponent(album.id)}`;
      el.innerHTML = `
        <div class="cover">
          <img src="${imgUrl(album.cover)}" alt="${album.title}" loading="lazy">
          <span class="num">${pad(i + 1)}</span>
          <span class="count">${album.photos.length} 张</span>
        </div>
        <div class="info">
          <h2>${album.title}</h2>
          <span class="meta">${album.date}</span>
        </div>`;
      cols[i % 2].appendChild(el);
    });
  }

  /* ==========================================================================
     相册浏览页
     ========================================================================== */
  function renderAlbum() {
    const viewer = document.querySelector('.viewer');
    if (!viewer) return;

    const id = new URLSearchParams(location.search).get('id');
    const album = ALBUMS.find(a => a.id === id) || ALBUMS[0];
    const photos = album.photos || [];

    if (!photos.length) {
      viewer.innerHTML = '<div style="padding:140px 0;text-align:center;color:rgba(255,255,255,.45);font-size:14px">这个相册还没有照片</div>';
      document.title = `${album.title} · 图库`;
      return;
    }

    const photoEl = document.getElementById('photo');
    const curEl = document.getElementById('cur');
    const totalEl = document.getElementById('total');
    const titleEl = document.getElementById('photoTitle');
    const metaEl = document.getElementById('photoMeta');
    const nameEl = document.getElementById('albumName');
    const placeEl = document.getElementById('albumPlace');
    const thumbsEl = document.getElementById('thumbs');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');

    document.title = `${album.title} · 图库`;
    nameEl.textContent = album.title;
    placeEl.textContent = `${album.place} / ${album.date}`;
    totalEl.textContent = pad(photos.length);

    let index = 0;

    photos.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = i === 0 ? 'on' : '';
      b.setAttribute('aria-label', p.title);
      b.innerHTML = `<img src="${imgUrl(p.src)}" alt="" loading="lazy">`;
      b.addEventListener('click', () => show(i));
      thumbsEl.appendChild(b);
    });

    const thumbBtns = Array.from(thumbsEl.children);

    function show(i, immediate) {
      index = (i + photos.length) % photos.length;
      const p = photos[index];

      curEl.textContent = pad(index + 1);
      titleEl.textContent = p.title;
      metaEl.textContent = `${album.place} · ${p.time}`;
      thumbBtns.forEach((b, k) => b.classList.toggle('on', k === index));

      const swap = () => {
        photoEl.src = imgUrl(p.src);
        if (photoEl.complete) {
          requestAnimationFrame(() => photoEl.classList.remove('is-changing'));
        } else {
          photoEl.onload = () => photoEl.classList.remove('is-changing');
        }
      };

      if (immediate) return swap();
      photoEl.classList.add('is-changing');
      setTimeout(swap, 240);

      // 预载下一张
      const next = photos[(index + 1) % photos.length];
      const im = new Image();
      im.src = imgUrl(next.src);
    }

    prevBtn.addEventListener('click', () => show(index - 1));
    nextBtn.addEventListener('click', () => show(index + 1));

    window.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
      else if (e.key === 'Escape') location.href = 'gallery.html';
    });

    // 触屏滑动
    let startX = null;
    viewer.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) show(index + (dx > 0 ? -1 : 1));
      startX = null;
    }, { passive: true });

    show(0, true);
  }

  async function boot() {
    const preview = new URLSearchParams(location.search).get('preview') === '1';
    const url = preview ? '/api/content/gallery' : 'data/gallery.json';
    try {
      const r = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      if (r.ok) {
        const d = await r.json();
        const data = d.content || d;
        if (data && Array.isArray(data.albums) && data.albums.length) ALBUMS = data.albums;
      }
    } catch (e) { /* 用默认数据 */ }
    const page = document.body.dataset.page;
    if (page === 'gallery') renderGallery();
    if (page === 'album') renderAlbum();
  }
  boot();
})();
