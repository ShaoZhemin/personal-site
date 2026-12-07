/* 首页内容：从 data/site.json 读取；后台预览时改读草稿 */
(() => {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function setText(sel, v) {
    const el = $(sel);
    if (el && v != null) el.textContent = v;
  }

  function apply(d) {
    if (!d) return;

    if (d.hero) {
      setText('#heroLine1', d.hero.line1);
      setText('#heroLine2', d.hero.line2);
      setText('#heroLede', d.hero.lede);
      setText('#heroCtaText', d.hero.cta);
      setText('#heroFoot', d.hero.location);
    }

    if (Array.isArray(d.projects)) {
      const list = $('#workList');
      if (list) {
        list.innerHTML = d.projects.map((p, i) => `
          <a class="row" href="${esc(p.href || '#')}">
            <span class="row__no">${String(i + 1).padStart(2, '0')}</span>
            <span class="row__title">${esc(p.title)}</span>
            <span class="row__meta">${esc(p.meta)}</span>
            <span class="row__year">${esc(p.count)}</span>
            <span class="row__arrow">↗</span>
          </a>`).join('');
      }
    }

    if (d.contact) {
      const c = d.contact;
      const h = $('#contactTitle');
      if (h) {
        const t = c.title || '';
        const a = c.accent || '';
        const i = a ? t.indexOf(a) : -1;
        h.innerHTML = i >= 0
          ? `<span class="ln"><span>${esc(t.slice(0, i))}<span class="grad">${esc(a)}</span>${esc(t.slice(i + a.length))}</span></span>`
          : `<span class="ln"><span>${esc(t)}</span></span>`;
      }
      const mail = $('#contactMail');
      if (mail && c.email) {
        mail.href = `mailto:${c.email}`;
        mail.innerHTML = `${esc(c.email)} <span class="ar">↗</span>`;
      }
      const social = $('#contactSocial');
      if (social && Array.isArray(c.links)) {
        social.innerHTML = c.links
          .filter(l => l && l.href)
          .map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`)
          .join('');
      }
    }

    if (d.footer) {
      setText('#footLeft', d.footer.left);
      setText('#footRight', d.footer.right);
    }
  }

  const preview = new URLSearchParams(location.search).get('preview') === '1';
  const url = preview ? '/api/content/site' : 'data/site.json';

  fetch(url, { cache: 'no-store', credentials: 'same-origin' })
    .then(r => (r.ok ? r.json() : null))
    .then(d => apply(d && d.content ? d.content : d))
    .catch(() => {});
})();
