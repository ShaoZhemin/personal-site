/* ==========================================================================
   项目日志 · 项目数据与渲染
   ========================================================================== */
(() => {
  'use strict';

  const DEFAULT_PROJECTS = [
    {
      id: 'imgsrch',
      name: '图像搜索助手',
      desc: '用一句话，在本地照片里找到你想要的那一张。',
      tags: ['Agent', '图像理解', 'RAG', '桌面端'],
      versions: [
        {
          v: 'v0.4.0', short: 'v0.4', date: '2026-11-20',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · 多模态', place: '本地优先',
          summary: '用一句话，在本地照片里找到你想要的那一张。v0.4 把图像理解换成了多模态模型，新增了「相似图片」和完全离线的本地索引模式。',
          sections: [
            {
              id: 'changes', title: '这次更新了什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '支持用自然语言检索本地照片库，中文、英文都可以。' },
                  { label: '新增', cls: 'new', text: '「相似图片」入口：选中一张照片，就能扩展搜索同一天、同一地点的画面。' },
                  { label: '优化', cls: 'imp', text: '索引速度提升约 2.4 倍，一万张照片约 40 秒完成。' },
                  { label: '优化', cls: 'imp', text: '检索结果支持按时间、地点排序。' },
                  { label: '修复', cls: 'fix', text: 'HEIC 文件读取失败的问题。' },
                  { label: '已知', cls: 'brk', text: 'Windows 下路径包含空格时会失败，下个版本修复。' }
                ]
              }]
            },
            {
              id: 'install', title: '安装',
              blocks: [{
                t: 'code', lang: 'bash', html:
`<span class="c-com"># 安装 CLI</span>
pip install imgsrch

<span class="c-com"># 建立本地索引（照片不出本机）</span>
imgsrch index ~/Pictures --local`
              }]
            },
            {
              id: 'search', title: '用一句话搜索',
              blocks: [{
                t: 'code', lang: 'python', html:
`<span class="c-key">from</span> imgsrch <span class="c-key">import</span> Index

idx = <span class="c-fn">Index</span>(<span class="c-str">"~/Pictures"</span>)
results = idx.<span class="c-fn">search</span>(<span class="c-str">"傍晚的湖边，有雪山"</span>)

<span class="c-key">for</span> r <span class="c-key">in</span> results[:<span class="c-str">5</span>]:
    <span class="c-fn">print</span>(r.path, r.score)`
              }]
            },
            {
              id: 'compare', title: '能力对比',
              blocks: [{
                t: 'table',
                head: ['能力', 'v0.3', 'v0.4'],
                rows: [
                  ['中文自然语言检索', '✓', '✓'],
                  ['相似图片扩展', '—', '✓'],
                  ['完全离线索引', '—', '✓'],
                  ['按地点排序', '—', '✓']
                ]
              }]
            },
            {
              id: 'next', title: '下一步',
              blocks: [{ t: 'p', text: 'v0.5 计划加入视频封面帧提取，以及和「照片自动打标」共用一套标签体系。有问题可以在 GitHub 提 issue。' }]
            }
          ],
          links: [
            { b: '在线 Demo ↗', s: '上传 20 张照片试用', href: '#' },
            { b: 'GitHub ↗', s: '源码与更新记录', href: '#' },
            { b: '使用文档 ↗', s: '参数与常见问题', href: '#' }
          ]
        },
        {
          v: 'v0.3.0', short: 'v0.3', date: '2026-10-15',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · 文本', place: '本地优先',
          summary: '中文检索上线。这一版把关键词匹配换成了向量检索，第一次能「描述着找」。',
          sections: [
            {
              id: 'changes', title: '这次更新了什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '支持中文自然语言检索。' },
                  { label: '优化', cls: 'imp', text: '索引速度提升 1.8 倍。' },
                  { label: '修复', cls: 'fix', text: '部分中文文件名显示乱码。' }
                ]
              }]
            },
            {
              id: 'limit', title: '已知限制',
              blocks: [{ t: 'p', text: '这一版还不支持相似图片，也做不到完全离线——向量化要调用一次在线接口。' }]
            }
          ],
          links: [{ b: 'GitHub ↗', s: '源码', href: '#' }]
        },
        {
          v: 'v0.2.0', short: 'v0.2', date: '2026-09-22',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · 文本', place: '本地运行',
          summary: '第一个能用的版本：本地建索引，按关键词搜索。',
          sections: [
            {
              id: 'changes', title: '包含什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '本地建立照片索引。' },
                  { label: '新增', cls: 'new', text: '关键词搜索与结果预览。' },
                  { label: '已知', cls: 'brk', text: '只支持英文关键词，中文还不行。' }
                ]
              }]
            },
            {
              id: 'start', title: '运行',
              blocks: [{
                t: 'code', lang: 'bash', html:
`pip install imgsrch==0.2.0
imgsrch index ~/Pictures
imgsrch search <span class="c-str">"lake"</span>`
              }]
            }
          ],
          links: []
        }
      ]
    },

    {
      id: 'prompt-debug',
      name: '提示词调试台',
      desc: '同一段提示词，同时看几个模型的输出，带批量测试和评分表。',
      tags: ['工具', 'Prompt', '评测'],
      versions: [
        {
          v: 'v1.2.0', short: 'v1.2', date: '2026-11-08',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · 文本', place: '网页端',
          summary: '同一段提示词，同时看三个模型的输出。v1.2 加了批量对比和评分表，调提示词不用再来回复制。',
          sections: [
            {
              id: 'changes', title: '这次更新了什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '并排对比：最多四个模型同时跑同一段输入。' },
                  { label: '新增', cls: 'new', text: '批量跑 20 条测试用例，自动生成通过率。' },
                  { label: '优化', cls: 'imp', text: '历史记录支持搜索和打标签。' },
                  { label: '修复', cls: 'fix', text: '长文本换行后滚动位置错乱。' }
                ]
              }]
            },
            {
              id: 'usage', title: '怎么用',
              blocks: [{ t: 'p', text: '在左侧写好提示词，右侧勾选要对比的模型，点「运行」。跑完会生成一张表格，逐条标出差异和耗时。' }]
            }
          ],
          links: [
            { b: '打开调试台 ↗', s: '浏览器直接用', href: '#' },
            { b: 'GitHub ↗', s: '源码', href: '#' }
          ]
        },
        {
          v: 'v1.1.0', short: 'v1.1', date: '2026-10-02',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · 文本', place: '网页端',
          summary: '加入历史记录，跑过的提示词不用再重写。',
          sections: [
            {
              id: 'changes', title: '这次更新了什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '提示词历史记录，可一键回填。' },
                  { label: '优化', cls: 'imp', text: '输入框支持多行与快捷缩进。' }
                ]
              }]
            }
          ],
          links: [{ b: '打开调试台 ↗', s: '浏览器直接用', href: '#' }]
        }
      ]
    },

    {
      id: 'rag',
      name: '文档问答 RAG',
      desc: '把一堆 PDF 丢进去，问它问题，答案带原文出处。',
      tags: ['RAG', '检索', 'PDF'],
      versions: [
        {
          v: 'v0.3.0', short: 'v0.3', date: '2026-10-24',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · Embedding', place: '本地部署',
          summary: '把一堆 PDF 丢进去，问它问题，答案带原文出处。v0.3 重做了切分策略，长文档的回答准确率明显提升。',
          sections: [
            {
              id: 'changes', title: '这次更新了什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '按标题层级切分，保留章节上下文。' },
                  { label: '新增', cls: 'new', text: '答案里可以点回原文页码。' },
                  { label: '优化', cls: 'imp', text: '长文档召回率提升约 18%。' },
                  { label: '修复', cls: 'fix', text: '扫描版 PDF 无法识别的问题。' }
                ]
              }]
            },
            {
              id: 'start', title: '快速开始',
              blocks: [{
                t: 'code', lang: 'bash', html:
`git clone https://github.com/shaozhemin/rag-doc
cd rag-doc

<span class="c-com"># 导入文档</span>
python ingest.py --dir ./papers

<span class="c-com"># 开始问答</span>
python ask.py`
              }]
            }
          ],
          links: [
            { b: 'GitHub ↗', s: '源码与示例', href: '#' },
            { b: '使用文档 ↗', s: '切分与参数', href: '#' }
          ]
        },
        {
          v: 'v0.2.0', short: 'v0.2', date: '2026-09-30',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · Embedding', place: '本地部署',
          summary: '支持 PDF 导入，回答开始给出处页码。',
          sections: [
            {
              id: 'changes', title: '这次更新了什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: 'PDF 批量导入与目录识别。' },
                  { label: '新增', cls: 'new', text: '回答附带引用页码。' },
                  { label: '已知', cls: 'brk', text: '扫描件仍然读不出来。' }
                ]
              }]
            }
          ],
          links: [{ b: 'GitHub ↗', s: '源码', href: '#' }]
        }
      ]
    },

    {
      id: 'tagger',
      name: '照片自动打标',
      desc: '给相册里的照片自动写标签：地点、天气、主体、情绪。',
      tags: ['实验', '视觉', 'Mac'],
      versions: [
        {
          v: 'v0.2.0', short: 'v0.2', date: '2026-10-09',
          state: '内测', stateType: 'beta',
          model: 'DeepSeek-V4 · 视觉', place: '本地运行',
          summary: '给相册里的照片自动写标签：地点、天气、主体、情绪。还在内测，准确率大概七成，先给自己用。',
          sections: [
            {
              id: 'changes', title: '这一版有什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '一次处理整个文件夹，结果写进 EXIF 关键词。' },
                  { label: '新增', cls: 'new', text: '支持自定义标签表，避免自由发挥。' },
                  { label: '已知', cls: 'brk', text: '夜景和逆光照片容易把主体认错。' }
                ]
              }]
            },
            {
              id: 'note', title: '一点说明',
              blocks: [{ t: 'p', text: '这个项目暂时不公开，等准确率稳定到八成再放出。想试用可以发邮件。' }]
            }
          ],
          links: [{ b: '邮件申请试用', s: 'shaozhemin@axaj.org', href: 'mailto:shaozhemin@axaj.org' }]
        }
      ]
    },

    {
      id: 'agent',
      name: '第一个 Agent',
      desc: '只会做三件事：查天气、读网页、写文件。代码不到 200 行。',
      tags: ['Agent', '工具调用', '起点'],
      versions: [
        {
          v: 'v0.1.0', short: 'v0.1', date: '2026-09-18',
          state: '已发布', stateType: 'ok',
          model: 'DeepSeek-V4 · Tools', place: '命令行',
          summary: '一个只会做三件事的 Agent：查天气、读网页、写文件。代码不到 200 行，是我后面所有项目的起点。',
          sections: [
            {
              id: 'changes', title: '包含什么',
              blocks: [{
                t: 'list', items: [
                  { label: '新增', cls: 'new', text: '三个工具：天气、网页抓取、文件读写。' },
                  { label: '新增', cls: 'new', text: '失败重试与步数上限，避免无限循环。' },
                  { label: '说明', cls: 'imp', text: '没有界面，纯命令行，适合当模板改。' }
                ]
              }]
            },
            {
              id: 'start', title: '运行',
              blocks: [{
                t: 'code', lang: 'bash', html:
`export DEEPSEEK_API_KEY=sk-xxx
python agent.py <span class="c-str">"帮我查一下明天杭州的天气，写成 note.md"</span>`
              }]
            }
          ],
          links: [{ b: 'GitHub ↗', s: '200 行示例代码', href: '#' }]
        }
      ]
    }
  ];

  /* ---------- 工具 ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const prettyDate = d => { if (!d || typeof d !== 'string') return ''; const [y, m, day] = d.split('-'); return `${y} 年 ${Number(m)} 月 ${Number(day)} 日`; };
  const shortDate = d => { const [y, m, day] = d.split('-'); return `${m}-${day}`; };
  let PROJECTS = DEFAULT_PROJECTS;
  const latest = p => (p.versions || [])[0] || {};
  const totalVersions = () => PROJECTS.reduce((n, p) => n + (p.versions || []).length, 0);
  const published = () => PROJECTS.filter(p => (p.versions || []).length);

  function renderBlocks(blocks) {
    return blocks.map(b => {
      if (b.t === 'p') return `<p>${b.text}</p>`;
      if (b.t === 'list') {
        return `<ul>${b.items.map(it =>
          `<li><span class="k ${it.cls}">${it.label}</span>${it.text}</li>`).join('')}</ul>`;
      }
      if (b.t === 'code') {
        return `<div class="code"><div class="code-bar"><span>${b.lang}</span><button type="button">复制</button></div><pre>${b.html}</pre></div>`;
      }
      if (b.t === 'table') {
        const head = `<tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>`;
        const rows = b.rows.map(r => `<tr>${r.map(c => {
          const cls = c === '✓' ? 'yes' : c === '—' ? 'no' : '';
          return `<td${cls ? ` class="${cls}"` : ''}>${esc(c)}</td>`;
        }).join('')}</tr>`).join('');
        return `<table class="tbl"><thead>${head}</thead><tbody>${rows}</tbody></table>`;
      }
      return '';
    }).join('');
  }

  /* ==========================================================================
     一、项目汇总
     ========================================================================== */
  function renderSummary() {
    const list = $('#projects');
    if (!list) return;

    const total = totalVersions();
    const list0 = published();
    $('#projCount').textContent = `${list0.length} 个项目`;
    $('#verCount').textContent = `${total} 个版本`;
    $('#lastUpdate').textContent = `最近更新 ${prettyDate(latest(PROJECTS[0]).date)}`;
    $('#filterAll').textContent = list0.length;
    $('#filterOk').textContent = list0.filter(p => (latest(p).stateType || 'ok') === 'ok').length;
    $('#filterBeta').textContent = list0.filter(p => latest(p).stateType === 'beta').length;

    function draw(filter) {
      const items = list0.filter(p => filter === 'all' || (latest(p).stateType || 'ok') === filter);
      list.innerHTML = items.map(p => {
        const l = latest(p);
        return `<a class="proj" href="project.html?id=${p.id}">
          <div>
            <h2><span class="dot ${l.stateType === 'beta' ? 'beta' : ''}"></span>${p.name}</h2>
            <p>${p.desc}</p>
            <div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
          </div>
          <div class="proj-side">
            <span class="v">${l.v}</span>
            <span class="date">${l.date} 更新</span>
            <span class="cnt">${p.versions.length} 个版本${l.stateType === 'beta' ? ' · 内测' : ''}</span>
          </div>
        </a>`;
      }).join('');
    }
    draw('all');

    $$('.filter').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        $$('.filter').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        draw(btn.dataset.filter);
        const q = $('#search');
        if (q) q.value = '';
      });
    });

    const search = $('#search');
    if (search) {
      search.addEventListener('input', () => {
        const q = search.value.trim().toLowerCase();
        if (!q) { draw('all'); return; }
        const hits = PROJECTS.filter(p =>
          (p.name + p.desc + p.tags.join(' ')).toLowerCase().includes(q));
        list.innerHTML = hits.length ? hits.map(p => {
          const l = latest(p);
          return `<a class="proj" href="project.html?id=${p.id}">
            <div><h2><span class="dot ${l.stateType === 'beta' ? 'beta' : ''}"></span>${p.name}</h2>
            <p>${p.desc}</p><div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div></div>
            <div class="proj-side"><span class="v">${l.v}</span><span class="date">${l.date} 更新</span>
            <span class="cnt">${p.versions.length} 个版本</span></div>
          </a>`;
        }).join('') : '<div class="empty" style="padding:24px 6px">没有匹配的项目</div>';
      });
    }
  }

  /* ==========================================================================
     二、项目详情（版本页）
     ========================================================================== */
  function renderProject() {
    const root = $('#main');
    if (!root) return;

    const params = new URLSearchParams(location.search);
    const project = PROJECTS.find(p => p.id === params.get('id')) || PROJECTS[0];
    if (!project.versions || !project.versions.length) {
      root.innerHTML = `<div class="crumb">日志 <span>/</span> <a href="journal.html">所有项目</a> <span>/</span> ${project.name}</div>
        <div class="page-head"><h1>${project.name}</h1><p>这个项目还没有发布版本。</p></div>`;
      document.title = `${project.name} · 项目日志`;
      return;
    }
    const vParam = params.get('v');
    let index = project.versions.findIndex(x => x.v === vParam);
    if (index < 0) index = 0;
    const version = project.versions[index];

    /* 侧栏 */
    $('#side').innerHTML = `
      <a class="back-all" href="journal.html">← 所有项目</a>
      <div class="proj-name">${project.name}</div>
      <div class="ver-list">
        ${project.versions.map((x, i) => `
          <a class="${i === index ? 'on' : ''}" href="project.html?id=${project.id}&v=${encodeURIComponent(x.v)}">
            <span class="vv">${x.short}</span>
            <span class="vd">${shortDate(x.date)}</span>
          </a>`).join('')}
      </div>`;

    /* 正文 */
    const older = project.versions[index + 1];
    const newer = project.versions[index - 1];
    const prevHtml = older
      ? `<a href="project.html?id=${project.id}&v=${encodeURIComponent(older.v)}">更早<b>${older.short} · ${prettyDate(older.date)}</b></a>` : '<span></span>';
    const nextHtml = newer
      ? `<a class="r" href="project.html?id=${project.id}&v=${encodeURIComponent(newer.v)}">更新<b>${newer.short} · ${prettyDate(newer.date)}</b></a>` : '<span></span>';

    root.innerHTML = `
      <div class="crumb">日志 <span>/</span> <a href="journal.html">所有项目</a> <span>/</span> ${project.name}</div>
      <div class="title-row">
        <h1>${project.name}</h1>
        <span class="ver">${version.v}</span>
        <span class="state ${version.stateType}"><i></i>${version.state}</span>
      </div>
      <div class="meta">
        <span>${prettyDate(version.date)}</span><i></i>
        <span>${version.model}</span><i></i>
        <span>${version.place}</span>
      </div>
      <div class="tags">${project.tags.map(t => `<span>${t}</span>`).join('')}</div>
      <hr>
      <div class="body">
        <p>${version.summary}</p>
        ${version.sections.map(s => {
          const media = (s.media || []).map(m => m.type === 'video'
            ? `<figure class="pmedia"><video src="${m.src}" controls playsinline preload="metadata"></video>${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`
            : `<figure class="pmedia"><img src="${m.src}" alt="" loading="lazy">${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`).join('');
          return `<h2 id="${s.id}">${s.title}</h2>${renderBlocks(s.blocks)}${media ? `<div class="pmedia-grid">${media}</div>` : ''}`;
        }).join('')}
      </div>
      <div class="nextprev">${prevHtml}${nextHtml}</div>
      <section class="comments" id="comments" aria-labelledby="cmTitle">
        <div class="cm-head">
          <h2 id="cmTitle">留言</h2>
          <span class="cm-count" id="cmCount">加载中…</span>
        </div>
        <form class="cm-form" id="cmForm" novalidate>
          <input class="cm-name" id="cmName" name="name" maxlength="20" autocomplete="nickname" placeholder="署名（可留空）" aria-label="署名">
          <textarea class="cm-input" id="cmText" name="text" maxlength="1000" rows="3" placeholder="写下你想说的…" aria-label="留言内容" required></textarea>
          <input class="cm-hp" id="cmWebsite" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
          <div class="cm-foot">
            <span class="cm-msg" id="cmMsg" role="status" aria-live="polite"></span>
            <span class="cm-len" id="cmLen">0 / 1000</span>
            <button class="cm-submit" id="cmSubmit" type="submit">发布留言</button>
          </div>
        </form>
        <div class="cm-list" id="cmList"><div class="cm-empty">加载留言…</div></div>
      </section>`;

    $('#toc').innerHTML = `
      <h5>本页目录</h5>
      <ul>${version.sections.map((s, i) =>
        `<li><a class="${i === 0 ? 'on' : ''}" href="#${s.id}">${s.title}</a></li>`).join('')}
        <li><a href="#comments">留言</a></li></ul>
      <div class="toc-card"><b>关于这个项目</b>${project.desc}<br>共 ${project.versions.length} 个版本记录。</div>`;

    document.title = `${project.name} ${version.v} · 项目日志`;

    initComments(root, project.id, version.v);

    const search = $('#search');
    if (search) {
      search.addEventListener('input', () => {
        const q = search.value.trim().toLowerCase();
        $$('.ver-list a').forEach(a => {
          a.style.display = a.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
      });
    }
  }

  /* ==========================================================================
     三、版本留言
     ========================================================================== */
  const cmPad = n => String(n).padStart(2, '0');

  function cmTime(ts) {
    const t = Number(ts) * 1000;
    if (!Number.isFinite(t) || t <= 0) return '';
    const diff = Math.max(0, (Date.now() - t) / 1000);
    if (diff < 60) return '刚刚';
    if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
    if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} 天前`;
    const d = new Date(t);
    return `${d.getFullYear()}-${cmPad(d.getMonth() + 1)}-${cmPad(d.getDate())}`;
  }

  function cmFullTime(ts) {
    const t = Number(ts) * 1000;
    if (!Number.isFinite(t) || t <= 0) return '';
    const d = new Date(t);
    return `${d.getFullYear()}-${cmPad(d.getMonth() + 1)}-${cmPad(d.getDate())} ${cmPad(d.getHours())}:${cmPad(d.getMinutes())}`;
  }

  function cmItemHtml(c) {
    const name = c.name || '匿名';
    const ts = Number(c.ts);
    const iso = Number.isFinite(ts) && ts > 0 ? new Date(ts * 1000).toISOString() : '';
    return `<article class="cm-item">
      <div class="cm-meta"><b class="${name === '匿名' ? 'anon' : ''}">${esc(name)}</b><time datetime="${esc(iso)}" title="${esc(cmFullTime(ts))}">${esc(cmTime(ts))}</time></div>
      <p class="cm-body">${esc(c.text)}</p>
    </article>`;
  }

  async function initComments(scope, projectId, version) {
    const form = $('#cmForm', scope);
    const list = $('#cmList', scope);
    const countEl = $('#cmCount', scope);
    const nameEl = $('#cmName', scope);
    const textEl = $('#cmText', scope);
    const lenEl = $('#cmLen', scope);
    const msgEl = $('#cmMsg', scope);
    const btn = $('#cmSubmit', scope);
    const hp = $('#cmWebsite', scope);
    if (!form || !list) return;

    let comments = [];
    let busy = false;
    let msgTimer = 0;

    const setMsg = (text, cls = '') => {
      clearTimeout(msgTimer);
      msgEl.textContent = text;
      msgEl.className = 'cm-msg' + (cls ? ` ${cls}` : '');
      if (text && cls === 'ok') {
        msgTimer = setTimeout(() => {
          msgEl.textContent = '';
          msgEl.className = 'cm-msg';
        }, 3000);
      }
    };

    const drawList = () => {
      countEl.textContent = `${comments.length} 条`;
      list.innerHTML = comments.length
        ? comments.map(cmItemHtml).join('')
        : '<div class="cm-empty">还没有留言，来说第一句。</div>';
    };

    const updateLen = () => { lenEl.textContent = `${textEl.value.length} / 1000`; };
    textEl.addEventListener('input', updateLen);
    textEl.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy) return;
      const text = textEl.value.trim();
      const name = nameEl.value.trim();
      if (!text) {
        setMsg('写点什么再发布。', 'err');
        textEl.focus();
        return;
      }
      busy = true;
      btn.disabled = true;
      btn.textContent = '发布中…';
      setMsg('');
      try {
        const r = await fetch('/api/comments', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ project: projectId, v: version, name, text, website: hp.value }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.error || '发布失败，请稍后再试');
        comments.unshift(d.comment);
        drawList();
        textEl.value = '';
        updateLen();
        setMsg('已发布', 'ok');
      } catch (err) {
        setMsg(err && err.message ? err.message : '发布失败，请稍后再试', 'err');
      } finally {
        busy = false;
        btn.disabled = false;
        btn.textContent = '发布留言';
      }
    });

    try {
      const r = await fetch(`/api/comments?project=${encodeURIComponent(projectId)}&v=${encodeURIComponent(version)}`, {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (!d.ok) throw new Error();
      const server = Array.isArray(d.comments) ? d.comments : [];
      const seen = new Set(server.map(c => c.id));
      comments = [...comments.filter(c => !seen.has(c.id)), ...server];
      drawList();
    } catch (err) {
      countEl.textContent = '';
      list.innerHTML = '<div class="cm-empty">留言暂时加载失败，稍后再试。</div>';
      form.hidden = true;
    }
  }

  /* ---------- 公共交互 ---------- */
  function bindCommon() {
    const input = $('#search');
    if (input) {
      window.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          input.focus();
        }
      });
    }
    document.addEventListener('click', e => {
      const btn = e.target.closest('.code-bar button');
      if (!btn) return;
      const pre = btn.closest('.code').querySelector('pre');
      navigator.clipboard?.writeText(pre.textContent).then(() => {
        btn.textContent = '已复制';
        setTimeout(() => { btn.textContent = '复制'; }, 1600);
      }).catch(() => {});
    });
  }

  async function boot() {
    const preview = new URLSearchParams(location.search).get('preview') === '1';
    const url = preview ? '/api/content/journal' : 'data/journal.json';
    try {
      const r = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      if (r.ok) {
        const d = await r.json();
        const data = d.content || d;
        if (data && Array.isArray(data.projects) && data.projects.length) PROJECTS = data.projects;
      }
    } catch (e) { /* 用默认数据 */ }
    const page = document.body.dataset.page;
    if (page === 'journal') { renderSummary(); bindCommon(); }
    if (page === 'project') { renderProject(); bindCommon(); }
  }
  boot();
})();
