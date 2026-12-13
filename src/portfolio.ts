// The auto-generated portfolio: a manifest of the collection + a Storybook-like
// shell (sidebar nav grouped by framework → each fiddle in an iframe pane).
// Flatly palette (navy band, light page, teal accent) + embedded Lato. Self-contained — deploys to any static host.

import type { FiddleMeta } from './readme-meta.js'
import { latoFaceCss } from './fonts.js'

export interface ManifestEntry {
  framework: string
  name: string // fiddle-0001-foo
  friendly: string // foo
  url: string // f/<framework>/<name>/index.html
  thumb: string | null // thumbs/<framework>__<name>.png
  live: boolean // false = source-only (no runnable demo; opens straight to code)
  files: string[] // source files, relative to the fiddle dir (for the source view)
  // README-derived metadata (see readme-meta.ts) — the "what is this?" layer.
  // Optional: fields are omitted from the manifest when empty to keep it lean.
  title?: string // "### Title" display name
  desc?: string // "### Description" plaintext
  date?: string // "### Creation Date"
  tags?: string[] // "### Tags"
  fork?: string // "### Forked From" fiddle name (same framework) — lineage deep-link
  pen?: string // "### Published Version Link" (codepen/jsfiddle/…)
}

export function buildManifest(
  items: {
    framework: string
    name: string
    friendly: string
    hasThumb: boolean
    live?: boolean
    files?: string[]
    meta?: FiddleMeta | null
  }[]
): ManifestEntry[] {
  return items
    .map((i) => ({
      framework: i.framework,
      name: i.name,
      friendly: i.friendly,
      url: `f/${i.framework}/${i.name}/`, // the DIRECTORY, not index.html — so SPA routers (vue-router) match their home route instead of falling to a 404 on "/index.html"
      thumb: i.hasThumb ? `thumbs/${i.framework}__${i.name}.png` : null,
      live: i.live !== false,
      files: i.files ?? [],
      ...(i.meta?.title ? { title: i.meta.title } : {}),
      ...(i.meta?.desc ? { desc: i.meta.desc } : {}),
      ...(i.meta?.date ? { date: i.meta.date } : {}),
      ...(i.meta?.tags?.length ? { tags: i.meta.tags } : {}),
      ...(i.meta?.fork ? { fork: i.meta.fork } : {}),
      ...(i.meta?.pen ? { pen: i.meta.pen } : {})
    }))
    .sort((a, b) => a.framework.localeCompare(b.framework) || a.name.localeCompare(b.name))
}

export function shellHtml(
  manifest: ManifestEntry[],
  title = 'fiddles',
  favorite = '',
  homeUrl = '',
  meta: { siteUrl?: string; ogImage?: string } = {}
): string {
  // README-derived text is user-authored: escape `<` so a description containing
  // "</script>" can't terminate the inline script element (JSON.stringify doesn't).
  const DATA = JSON.stringify(manifest).replace(/</g, '\\u003c')
  // Optional "← home" link (config `homeUrl`) — set when the gallery is nested under a parent
  // site (e.g. `../`); omitted for standalone `fiddle preview`. Escaped for the HTML attribute.
  const homeLink = homeUrl
    ? `<a class="home" href="${homeUrl.replace(/"/g, '&quot;')}">← home</a>`
    : ''
  // The landing fiddle (config `favorite`, as "<framework>/<name>"). Only honored if it
  // matches a real entry — otherwise the shell falls back to the "select a fiddle" prompt.
  const FAV = JSON.stringify(favorite && manifest.some((m) => `${m.framework}/${m.name}` === favorite) ? favorite : '').replace(/</g, '\\u003c')
  // Link-preview (Open Graph) meta — emitted only when config `siteUrl` is set, since
  // og:url/og:image must be absolute. The description is derived from the manifest so
  // it stays current without configuration.
  const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const nFw = new Set(manifest.map((m) => m.framework)).size
  const nLive = manifest.filter((m) => m.live).length
  const ogDesc = `${manifest.length} interactive fiddles across ${nFw} frameworks (${nLive} running live) — a browsable, forkable build-to-learn collection.`
  const ogMeta = meta.siteUrl
    ? `
<!-- link previews (LinkedIn / iMessage / Slack / social) -->
<meta property="og:type" content="website">
<meta property="og:url" content="${attr(meta.siteUrl)}">
<meta property="og:title" content="${attr(`${title} · Brady House`)}">
<meta property="og:description" content="${attr(ogDesc)}">${
        meta.ogImage
          ? `
<meta property="og:image" content="${attr(meta.ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`
          : ''
      }
<meta name="description" content="${attr(ogDesc)}">`
    : ''
  // Regular only: nothing in the shell sets bold text in the sans face (headings/labels are monospace),
  // so embedding the 700 weight would add ~31 KB of unused base64. Add 700 here if that changes.
  const LATO = latoFaceCss([400])
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Brady House</title>${ogMeta}
<style>
  ${LATO}
  /* Palette: Bootswatch "Flatly", contrast-checked to WCAG AA. Token names are legacy: --phos* are the accents. */
  :root{--phos:#0f7360;--phos-dim:#2c3e50;--cursor:#ffffff;--phos-bg:#2c3e50;--ink:#ffffff;
    --panel:#f8f8f9;--panel-2:#ebecec;--line:#cecfd0;--text:#212529;--muted:#646669;
    --hero-text:#ffffff;--hero-dim:#d5d8dc;--hero-chip:#4a5968;--hero-chip-line:#a0a8b0;--hero-chip-hover:#63707e;
    --mono:ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;--sans:"Lato",-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,sans-serif}
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html,body{height:100%}
  body{background:var(--ink);color:var(--text);font-family:var(--sans);display:grid;grid-template-columns:300px 1fr;grid-template-rows:auto 1fr;height:100vh;height:100dvh;overflow:hidden}
  /* header */
  header{grid-column:1/-1;background:var(--phos-bg);border-bottom:1px solid var(--line);position:relative;overflow:hidden;padding:14px 20px;font-family:var(--mono);display:flex;align-items:center;justify-content:space-between;gap:16px}
  header h1{position:relative;color:var(--hero-text);font-size:15px;font-weight:700;letter-spacing:.02em}
  header h1 .dim{color:var(--hero-dim);font-weight:400}
  header .home{position:relative;flex:none;color:var(--hero-text);background:var(--hero-chip);text-decoration:none;font-size:12px;border:1px solid var(--hero-chip-line);border-radius:6px;padding:5px 11px;transition:.12s}
  header .home:hover{background:var(--hero-chip-hover);border-color:var(--hero-text)}
  /* sidebar */
  aside{border-right:1px solid var(--line);overflow-y:auto;padding:12px}
  .search{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:8px;color:var(--text);
    font-family:var(--mono);font-size:12px;padding:8px 10px;margin-bottom:10px;outline:none}
  .search:focus{border-color:var(--phos)}
  .fw-header{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;user-select:none;
    font-family:var(--mono);font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:6px 8px;margin:1px 0;border-radius:6px}
  .fw-header:hover{background:var(--panel-2);color:var(--phos)}
  .fw-header .chev{display:inline-block;font-size:8px;transition:transform .15s;color:var(--phos-dim)}
  .fw-group.open>.fw-header{color:var(--phos-dim)}
  .fw-group.open>.fw-header .chev{transform:rotate(90deg)}
  .fw-header .cnt{color:var(--muted);font-size:10px}
  .fw-items{display:none;margin:0 0 6px 8px}
  .fw-group.open>.fw-items{display:block}
  .item{display:flex;gap:9px;align-items:center;padding:6px 8px;border-radius:8px;cursor:pointer;border:1px solid transparent;transition:.12s}
  .item:hover{background:var(--panel-2);border-color:var(--line)}
  .item.active{background:var(--panel-2);border-color:var(--phos)}
  .item .thumb{width:44px;height:30px;border-radius:4px;background:var(--panel-2) center/cover no-repeat;border:1px solid var(--line);flex:none}
  .item .lbl{font-size:12.5px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .item.active .lbl{color:var(--phos)}
  /* stage */
  main{position:relative;display:flex;flex-direction:column;min-width:0}
  .bar{display:flex;align-items:center;gap:10px;padding:8px 16px;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:12px;color:var(--muted)}
  .bar .cur{color:var(--phos)}
  .toggle{margin-left:auto;font-family:var(--mono);font-size:11px;color:var(--phos-dim);background:transparent;border:1px solid var(--line);border-radius:6px;padding:4px 9px;cursor:pointer}
  .toggle:hover{color:var(--phos);border-color:var(--phos)}
  .bar a{color:var(--phos-dim);text-decoration:none}.bar a:hover{color:var(--phos)}
  /* README info card — the "what is this?" layer (parsed from each fiddle's README) */
  .info{display:none;border-bottom:1px solid var(--line);background:var(--panel-2);padding:10px 16px;font-family:var(--mono);position:relative}
  .info>*{position:relative}
  .info .desc{color:var(--text);font-size:12px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
  .info .more{font-family:var(--mono);font-size:10.5px;color:var(--phos-dim);background:transparent;border:none;cursor:pointer;padding:2px 0;margin-top:2px}
  .info .more:hover{color:var(--phos)}
  .info .d{color:var(--muted);font-size:10.5px;white-space:nowrap}
  .info .meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;align-items:center}
  .info .tag{font-size:10px;color:var(--phos-dim);border:1px solid var(--line);border-radius:999px;padding:2px 8px;white-space:nowrap}
  .info a{color:var(--phos-dim);text-decoration:none;font-size:11px;border:1px solid var(--line);border-radius:6px;padding:2px 8px}
  .info a:hover{color:var(--phos);border-color:var(--phos)}
  .info::-webkit-scrollbar{width:8px}.info::-webkit-scrollbar-thumb{background:var(--line);border-radius:4px}
  .stage{flex:1;min-height:0;position:relative;padding:22px;background:var(--panel)}
  .stage iframe{width:100%;height:100%;border:1px solid var(--line);border-radius:10px;background:#fff;box-shadow:0 1px 2px rgba(33,37,41,.08),0 10px 30px rgba(33,37,41,.12)}
  .code{display:none;position:absolute;inset:22px;flex-direction:column;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel);box-shadow:0 1px 2px rgba(33,37,41,.08),0 10px 30px rgba(33,37,41,.12)}
  .tabs{display:flex;gap:2px;overflow-x:auto;background:var(--panel-2);border-bottom:1px solid var(--line);padding:6px 6px 0;flex:none}
  .tabs::-webkit-scrollbar{height:0}
  .tab{font-family:var(--mono);font-size:11px;color:var(--muted);background:transparent;border:1px solid transparent;border-bottom:none;border-radius:6px 6px 0 0;padding:6px 10px;cursor:pointer;white-space:nowrap}
  .tab:hover{color:var(--phos)}
  .tab.active{color:var(--phos);background:var(--panel);border-color:var(--line)}
  .code pre{margin:0;flex:1;overflow:auto;padding:16px 18px;font-family:var(--mono);font-size:12.5px;line-height:1.55;color:var(--text);white-space:pre;tab-size:2}
  /* source view: file tree rail + open-file tabs + line numbers */
  .code{flex-direction:row}
  .cview{flex:1;min-width:0;display:flex;flex-direction:column}
  .ftree{width:240px;flex:none;border-right:1px solid var(--line);background:var(--panel);display:flex;flex-direction:column;min-height:0;overflow:auto;font-family:var(--mono);font-size:12.5px}
  .code.notree .ftree,.code.notree .cfiles{display:none}
  .ftree .fh{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);padding:12px 14px 8px;flex:none}
  .ftree .flist{flex:1;padding:0 6px 8px}
  .trow{display:flex;align-items:center;gap:6px;width:100%;text-align:left;border:0;background:none;color:var(--text);font:inherit;padding:4px 8px;border-radius:6px;cursor:pointer;white-space:nowrap}
  .trow:hover{background:var(--panel-2)}
  .trow.sel{background:#e6eeec;color:var(--phos);font-weight:700}
  .trow .ch{width:10px;flex:none;color:var(--muted);font-size:10px}
  .trow .bd{width:18px;flex:none;text-align:center;color:var(--muted);font-size:10px;font-weight:700}
  .trow .nm{overflow:hidden;text-overflow:ellipsis}
  .trow .ct,.trow .st{margin-left:auto;padding-left:8px;font-size:11px;color:var(--muted)}
  .trow .st{color:#8f5c0b}
  .kids{margin-left:14px;border-left:1px solid var(--line);padding-left:2px}
  .ftree .ff{flex:none;border-top:1px solid var(--line);padding:8px 14px;display:flex;gap:14px;position:sticky;bottom:0;background:var(--panel)}
  .ftree .ff button{border:0;background:none;color:var(--phos);font:inherit;font-size:12px;cursor:pointer;padding:0}
  .ftree .ff button:hover{text-decoration:underline}
  .tab .x{margin-left:8px;opacity:.55;font-size:13px;line-height:1}.tab .x:hover{opacity:1}
  .cbar{display:flex;align-items:center;gap:10px;padding:6px 14px;border-bottom:1px solid var(--line);font-family:var(--mono);font-size:12px;color:var(--muted);flex:none;background:var(--panel)}
  .cbar .cpath{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cbar .cpath b{color:var(--text)}
  .cbar .csp{flex:1}
  .cbar a,.cbar button{font:inherit;font-size:11.5px;color:var(--phos);background:none;border:1px solid var(--line);border-radius:6px;padding:2px 9px;cursor:pointer;text-decoration:none;white-space:nowrap}
  .cbar a:hover,.cbar button:hover{border-color:var(--phos)}
  .cbar .cfiles{display:none}
  .cbody{flex:1;min-height:0;overflow:auto;display:flex;align-items:flex-start;background:var(--panel)}
  .cbody .gut{position:sticky;left:0;flex:none;background:var(--panel);border-right:1px solid var(--line);color:#8d8f91;text-align:right;white-space:pre;user-select:none;padding:16px 10px 16px 14px;font-family:var(--mono);font-size:12.5px;line-height:1.55;min-height:100%}
  .cbody pre{flex:1 0 auto;overflow:visible;margin:0;padding:16px 18px;min-height:100%}
  .tc{color:#6c6f72;font-style:italic}.ts{color:#0f7360}.tk{color:#a8325e}.tn{color:#8f5c0b}
  @media(max-width:720px){
    .ftree{position:absolute;z-index:3;left:0;top:0;bottom:0;width:min(80%,280px);box-shadow:6px 0 18px rgba(33,37,41,.2);transform:translateX(-102%);transition:transform .18s}
    .code.tree-open .ftree{transform:none}
    .cbar .cfiles{display:inline-block}
    .cbar .cmeta{display:none}
  }
  .empty{flex:1;display:grid;place-items:center;color:var(--muted);font-family:var(--mono);font-size:13px}
  aside::-webkit-scrollbar{width:8px}aside::-webkit-scrollbar-thumb{background:var(--line);border-radius:4px}
  /* mobile: the 300px sidebar becomes an off-canvas drawer; the stage gets the screen */
  .menuBtn{display:none;background:var(--hero-chip);border:1px solid var(--hero-chip-line);border-radius:6px;color:var(--hero-text);font-size:16px;padding:4px 10px;cursor:pointer;flex:none;font-family:var(--mono)}
  .backdrop{display:none;position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:40}
  @media(max-width:720px){
    body{grid-template-columns:1fr}
    header{padding:10px 12px;gap:10px}
    header h1{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    header h1 .dim2{display:none} /* the "— a decade of build-to-learn" tail */
    .menuBtn{display:inline-block}
    aside{position:fixed;top:0;bottom:0;left:0;width:min(84vw,320px);z-index:50;background:var(--ink);
      transform:translateX(-105%);transition:transform .2s ease;box-shadow:12px 0 40px rgba(33,37,41,.25)}
    body.nav-open aside{transform:translateX(0)}
    body.nav-open .backdrop{display:block}
    .bar{padding:7px 10px;font-size:11px;flex-wrap:wrap}
    .stage{padding:10px}
    .code{inset:10px}
    .info{padding:8px 12px}
    .info .desc{-webkit-line-clamp:3}
  }
</style>
</head>
<body>
  <header><button class="menuBtn" onclick="toggleNav()" aria-label="browse fiddles">☰</button><h1>brady@house<span class="dim">:~/</span>fiddles<span class="dim dim2"> — a decade of build-to-learn</span></h1>${homeLink}</header>
  <div class="backdrop" onclick="toggleNav(false)"></div>
  <aside>
    <input class="search" placeholder="search framework or fiddle…" oninput="render(this.value)">
    <div id="nav"></div>
  </aside>
  <main>
    <div class="bar">
      <span class="cur" id="cur">—</span>
      <button class="toggle" id="codeBtn" onclick="toggleCode()" style="display:none">&lt;/&gt; source</button>
      <a id="pop" href="#" target="_blank" style="display:none">open ↗</a>
    </div>
    <div class="info" id="info"></div>
    <div class="empty" id="empty">select a fiddle from the left</div>
    <div class="stage" id="stage" style="display:none">
      <iframe id="frame" allowfullscreen allow="fullscreen"></iframe>
      <div class="code" id="code"><div class="ftree" id="ftree" aria-label="source files"></div><div class="cview"><div class="tabs" id="tabs"></div><div class="cbar"><button class="cfiles" id="cfiles" type="button">☰ Files</button><span class="cpath" id="cpath"></span><span class="csp"></span><span class="cmeta" id="cmeta"></span><a id="craw" target="_blank" rel="noopener">raw ↗</a><button id="ccopy" type="button">Copy</button></div><div class="cbody" id="cbody"><div class="gut" id="gut" aria-hidden="true"></div><pre id="src"></pre></div></div></div>
    </div>
  </main>
<script>
  const FIDDLES = ${DATA};
  const FAVORITE = ${FAV};
  // Prettify a fiddle name for display: SelectAppend → Select Append,
  // CSVReporter → CSV Reporter, ent_ag-grid → ent ag grid. (Raw name is kept
  // for hashes/links.)
  function humanize(s){
    return String(s)
      .replace(/[-_]+/g,' ')
      .replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2')
      .replace(/([a-z\\d])([A-Z])/g,'$1 $2')
      .replace(/\\s+/g,' ').trim();
  }
  const nav = document.getElementById('nav'), frame = document.getElementById('frame'),
        empty = document.getElementById('empty'), cur = document.getElementById('cur'), pop = document.getElementById('pop'),
        stage = document.getElementById('stage'), code = document.getElementById('code'),
        tabs = document.getElementById('tabs'), src = document.getElementById('src'), codeBtn = document.getElementById('codeBtn'),
        info = document.getElementById('info');
  // README info card — everything set via textContent (never innerHTML) so README
  // content can't inject markup.
  function renderInfo(f){
    info.innerHTML='';
    // No title row — the bar above already reads "framework / Title". The card is
    // the description (full width) plus a meta row: date · tags · lineage · pen.
    if(!(f.desc || (f.tags&&f.tags.length) || f.fork || f.pen)){ info.style.display='none'; return; }
    if(f.desc){
      const p=document.createElement('div'); p.className='desc'; p.textContent=f.desc; info.appendChild(p);
      // When the 4-line clamp hides text, "… readme" opens the full README in the
      // source view (every assembled fiddle ships its README in files[]).
      requestAnimationFrame(function(){
        const readme=(f.files||[]).find(x=>/^readme\.(md|markdown)$/i.test(x));
        if(readme && p.scrollHeight > p.clientHeight + 1){
          const btn=document.createElement('button'); btn.className='more'; btn.textContent='… readme';
          btn.onclick=function(){ setView(true); loadCode(f, readme); };
          p.after(btn);
        }
      });
    }
    const meta=document.createElement('div'); meta.className='meta';
    if(f.date){ const d=document.createElement('span'); d.className='d'; d.textContent=f.date; meta.appendChild(d); }
    (f.tags||[]).forEach(function(tg){ const s=document.createElement('span'); s.className='tag'; s.textContent=tg; meta.appendChild(s); });
    if(f.fork){
      const parent=FIDDLES.find(x=>x.framework===f.framework&&x.name===f.fork);
      if(parent){
        const a=document.createElement('a'); a.href='#'+f.framework+'/'+f.fork;
        a.textContent='↳ forked from '+(parent.title||humanize(parent.friendly));
        a.onclick=function(e){ e.preventDefault(); open(parent, document.querySelector('.item[data-key="'+f.framework+'/'+f.fork+'"]')); };
        meta.appendChild(a);
      }
    }
    if(f.pen){ const a=document.createElement('a'); a.href=f.pen; a.target='_blank'; a.rel='noopener'; a.textContent='pen ↗'; meta.appendChild(a); }
    if(meta.children.length) info.appendChild(meta);
    info.style.display='block';
  }
  let current = null, codeOn = false;
  function setView(showCode){
    codeOn = showCode;
    code.style.display = showCode ? 'flex' : 'none';
    frame.style.display = showCode ? 'none' : 'block';
    codeBtn.textContent = showCode ? '▶ preview' : '</> source';
    if(!showCode && current) history.replaceState(null,'','#'+current.framework+'/'+current.name);
  }
  // Mobile drawer: ☰ toggles the sidebar; picking a fiddle closes it.
  function toggleNav(force){ document.body.classList.toggle('nav-open', force); }
  function open(f, el){
    current = f;
    toggleNav(false);
    document.querySelectorAll('.item.active').forEach(e=>e.classList.remove('active'));
    if(el){ el.classList.add('active'); const g=el.closest('.fw-group'); if(g) g.classList.add('open'); el.scrollIntoView({block:'nearest'}); }
    empty.style.display='none'; stage.style.display='block';
    cur.textContent = f.framework + ' / ' + (f.title || humanize(f.friendly));
    renderInfo(f);
    if(f.live !== false){
      setView(false); frame.src=f.url;                 // land on the live demo
      pop.style.display='inline'; pop.href=f.url;
      codeBtn.style.display = (f.files && f.files.length) ? 'inline' : 'none';
    } else {
      frame.src='about:blank';                          // no runnable demo — source only
      setView(true); loadCode(f);
      pop.style.display='none';
      codeBtn.style.display='none';                     // nothing to toggle back to
    }
    location.hash = f.framework + '/' + f.name;
  }
  function toggleCode(){ if(current){ setView(!codeOn); if(codeOn) loadCode(current); } }
  // ---- source view: file tree + open-file tabs + line numbers + light syntax colour ----
  // Small flat fiddles keep plain tabs; bigger ones get a collapsible tree rail.
  const ftree=document.getElementById('ftree'), cpath=document.getElementById('cpath'), cmeta=document.getElementById('cmeta'),
        ccopy=document.getElementById('ccopy'), craw=document.getElementById('craw'), gut=document.getElementById('gut'),
        cbody=document.getElementById('cbody');
  const ENTRY_GUESS=['src/App.tsx','src/App.jsx','src/App.vue','src/App.svelte','src/main.tsx','src/main.ts','src/main.jsx','src/index.tsx','src/index.ts','app.js','main.js','index.html'];
  const COLOURED=/\\.(?:js|jsx|mjs|cjs|ts|tsx|json|css|html|vue|svelte)$/i;
  const TOK=/(\\/\\*[\\s\\S]*?\\*\\/|<!--[\\s\\S]*?-->|\\/\\/[^\\n]*)|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(import|from|export|default|const|let|var|function|return|if|else|for|while|switch|case|break|continue|new|class|extends|async|await|try|catch|throw|typeof|instanceof|interface|type|enum|public|private|readonly|true|false|null|undefined|this|void|of|in|as)\\b|\\b(\\d+(?:\\.\\d+)?)\\b/g;
  const BADGE={ts:'TS',tsx:'TS',js:'JS',jsx:'JS',mjs:'JS',cjs:'JS',json:'{}',css:'#',scss:'#',html:'<>',md:'i',markdown:'i',svg:'◇',vue:'V',svelte:'S'};
  let cFid=null, cFiles=[], cOpen=[], cCur=null, cDirs=new Set(), cTree=true, cTok=0;
  const cCache=new Map();
  const cBase=f=>f.url.replace(/[^/]*$/, '');
  const isReadme=p=>/^readme\\.(md|markdown)$/i.test(p);
  const baseName=p=>p.split('/').pop();
  function escHtml(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function colour(text){
    let out='', last=0, m; TOK.lastIndex=0;
    while((m=TOK.exec(text))){
      out+=escHtml(text.slice(last,m.index));
      out+='<span class="t'+(m[1]?'c':m[2]?'s':m[3]?'k':'n')+'">'+escHtml(m[0])+'</span>';
      last=TOK.lastIndex;
    }
    return out+escHtml(text.slice(last));
  }
  function pickEntry(files){
    for(const g of ENTRY_GUESS) if(files.includes(g)) return g;
    return files.find(p=>!isReadme(p)&&!p.includes('/')&&/\\.(?:html|jsx?|tsx?|vue)$/i.test(p)) || files[0];
  }
  function buildTree(files){
    const root={dirs:{},files:[],path:''};
    files.forEach(p=>{
      const parts=p.split('/'); let n=root;
      parts.slice(0,-1).forEach((d,i)=>{ n=n.dirs[d]||(n.dirs[d]={dirs:{},files:[],path:parts.slice(0,i+1).join('/')}); });
      n.files.push(p);
    });
    return root;
  }
  const countFiles=n=>n.files.length+Object.values(n.dirs).reduce((a,d)=>a+countFiles(d),0);
  function paintNode(n, into, entry){
    Object.keys(n.dirs).sort().forEach(function(name){
      const d=n.dirs[name], open=cDirs.has(d.path);
      const row=document.createElement('button'); row.className='trow dir'; row.setAttribute('aria-expanded', open);
      const ch=document.createElement('span'); ch.className='ch'; ch.textContent=open?'▾':'▸';
      const lb=document.createElement('span'); lb.className='nm'; lb.textContent=name;
      const ct=document.createElement('span'); ct.className='ct'; ct.textContent=countFiles(d);
      row.append(ch, lb, ct);
      row.onclick=function(){ open?cDirs.delete(d.path):cDirs.add(d.path); paintTree(); };
      into.appendChild(row);
      if(open){ const kids=document.createElement('div'); kids.className='kids'; paintNode(d, kids, entry); into.appendChild(kids); }
    });
    n.files.slice().sort((a,b)=>isReadme(a)?-1:isReadme(b)?1:a.localeCompare(b)).forEach(function(p){
      const row=document.createElement('button'); row.className='trow file'+(p===cCur?' sel':''); row.title=p;
      if(p===cCur) row.setAttribute('aria-current','true');
      const bd=document.createElement('span'); bd.className='bd'; bd.textContent=BADGE[(p.split('.').pop()||'').toLowerCase()]||'·';
      const lb=document.createElement('span'); lb.className='nm'; lb.textContent=baseName(p);
      row.append(bd, lb);
      if(p===entry||isReadme(p)){ const st=document.createElement('span'); st.className='st'; st.title=p===entry?'entry point':'readme'; st.textContent=p===entry?'★':'ⓘ'; row.appendChild(st); }
      row.onclick=function(){ showFile(p); code.classList.remove('tree-open'); };
      into.appendChild(row);
    });
  }
  function paintTree(){
    const keep=ftree.scrollTop; ftree.textContent='';
    const head=document.createElement('div'); head.className='fh'; head.textContent='Files · '+cFiles.length; ftree.appendChild(head);
    const list=document.createElement('div'); list.className='flist'; ftree.appendChild(list);
    paintNode(buildTree(cFiles), list, pickEntry(cFiles));
    const foot=document.createElement('div'); foot.className='ff';
    [['expand all',function(){ (function w(n){ Object.values(n.dirs).forEach(d=>{cDirs.add(d.path);w(d);}); })(buildTree(cFiles)); paintTree(); }],
     ['collapse all',function(){ cDirs.clear(); paintTree(); }]].forEach(function(a){
      const b=document.createElement('button'); b.textContent=a[0]; b.onclick=a[1]; foot.appendChild(b);
    });
    ftree.appendChild(foot); ftree.scrollTop=keep;
  }
  function paintTabs(){
    tabs.textContent='';
    cOpen.forEach(function(p){
      const dupe=cOpen.some(q=>q!==p&&baseName(q)===baseName(p));
      const parts=p.split('/'); const label=dupe&&parts.length>1?parts.slice(-2).join('/'):baseName(p);
      const t=document.createElement('button'); t.className='tab'+(p===cCur?' active':''); t.title=p; t.textContent=label;
      t.onclick=function(){ showFile(p); };
      if(cTree&&cOpen.length>1){
        const x=document.createElement('span'); x.className='x'; x.textContent='×'; x.title='close';
        x.onclick=function(e){ e.stopPropagation(); closeTab(p); };
        t.appendChild(x);
      }
      tabs.appendChild(t);
    });
  }
  function closeTab(p){
    const i=cOpen.indexOf(p); if(i<0) return; cOpen.splice(i,1);
    if(p===cCur) showFile(cOpen[Math.min(i,cOpen.length-1)]||pickEntry(cFiles)); else paintTabs();
  }
  function paintBar(p){
    cpath.textContent='';
    const parts=p.split('/'), last=parts.pop();
    if(parts.length) cpath.appendChild(document.createTextNode(parts.join(' / ')+' / '));
    const b=document.createElement('b'); b.textContent=last; cpath.appendChild(b);
    craw.href=cBase(cFid)+p.split('/').map(encodeURIComponent).join('/');
  }
  function fetchText(url){
    if(cCache.has(url)) return Promise.resolve(cCache.get(url));
    return fetch(url).then(r=>r.ok?r.text():'// '+r.status+' — '+url, ()=>'// could not load '+url).then(function(t){ cCache.set(url,t); return t; });
  }
  function showFile(p){
    if(!cOpen.includes(p)) cOpen.push(p);
    cCur=p; const tok=++cTok, fid=cFid;
    if(cTree) paintTree();
    paintTabs(); paintBar(p);
    src.textContent='loading…'; gut.textContent=''; cmeta.textContent='';
    history.replaceState(null,'','#'+fid.framework+'/'+fid.name+'/'+encodeURI(p));
    fetchText(cBase(fid)+p).then(function(t){
      if(tok!==cTok) return; // a newer file/fiddle was chosen meanwhile
      const n=t.replace(/\\n$/,'').split('\\n').length;
      gut.textContent=Array.from({length:n},(_,i)=>i+1).join('\\n');
      if(COLOURED.test(p)&&t.length<300000) src.innerHTML=colour(t); else src.textContent=t;
      cmeta.textContent=n+' lines'; cbody.scrollTop=0; cbody.scrollLeft=0;
      ccopy.onclick=function(){
        const done=function(){ ccopy.textContent='Copied'; setTimeout(function(){ ccopy.textContent='Copy'; },1200); };
        try{ navigator.clipboard.writeText(t).then(done,function(){}); }catch(e){}
      };
    });
  }
  function loadCode(f, startFile){
    cFid=f; cFiles=(f.files&&f.files.length)?f.files:['index.html'];
    cTree=cFiles.length>6 || (cFiles.length>3 && cFiles.some(p=>p.includes('/'))); // flat little fiddles keep plain tabs
    code.classList.toggle('notree', !cTree); code.classList.remove('tree-open');
    const start=(startFile&&cFiles.includes(startFile))?startFile:pickEntry(cFiles);
    const readme=cFiles.find(isReadme);
    cOpen = cTree ? ((readme&&readme!==start)?[readme]:[]) : cFiles.slice();
    cDirs=new Set(); const segs=start.split('/'); segs.slice(0,-1).forEach((d,i)=>cDirs.add(segs.slice(0,i+1).join('/')));
    if(cFiles.some(p=>p.startsWith('src/'))) cDirs.add('src');
    showFile(start);
  }
  document.getElementById('cfiles').onclick=function(){ code.classList.toggle('tree-open'); };
  cbody.addEventListener('click',function(){ code.classList.remove('tree-open'); });
  function itemEl(f){
    const it=document.createElement('div'); it.className='item'; it.dataset.key=f.framework+'/'+f.name;
    const isFav = (f.framework+'/'+f.name) === FAVORITE;
    const star = isFav ? '<span title="landing fiddle" style="margin-left:auto;color:var(--phos);font-size:11px">★</span>' : '';
    const tag = (!isFav && f.live===false) ? '<span style="margin-left:auto;color:var(--muted);font-size:9.5px;letter-spacing:.05em">src</span>' : '';
    it.innerHTML='<div class="thumb"'+(f.thumb?' style="background-image:url('+f.thumb+')"':'')+'></div><div class="lbl"></div>'+star+tag;
    it.querySelector('.lbl').textContent = f.title || humanize(f.friendly); // textContent: titles come from READMEs
    if(f.desc) it.title = f.desc; // hover tooltip answers "what is this?" before opening
    it.onclick=()=>open(f,it); return it;
  }
  function render(filter=''){
    filter = filter.trim().toLowerCase();
    const byFw = {};
    // A filter that IS a framework name (the site's #three/#vue chips land here via
    // landOnFramework) means that framework exactly — not every fiddle whose
    // description mentions it.
    const exactFw = filter && FIDDLES.some(f=>f.framework.toLowerCase()===filter);
    for(const f of FIDDLES){
      if(exactFw){ if(f.framework.toLowerCase()!==filter) continue; }
      // Otherwise search the README-derived metadata too: title, description, tags —
      // so "tooltip", "webgl", "tween" find fiddles whose dir name never says so.
      else if(filter && !(f.framework+' '+f.friendly+' '+humanize(f.friendly)+' '+(f.title||'')+' '+(f.desc||'')+' '+((f.tags||[]).join(' '))).toLowerCase().includes(filter)) continue;
      (byFw[f.framework] ||= []).push(f);
    }
    nav.innerHTML='';
    const fws = Object.keys(byFw).sort();
    for(const fw of fws){
      const grp=document.createElement('div'); grp.className='fw-group';
      if(filter || fws.length===1) grp.classList.add('open'); // auto-expand when searching
      const h=document.createElement('div'); h.className='fw-header';
      h.innerHTML='<span><span class="chev">▶</span> '+fw+'</span><span class="cnt">'+byFw[fw].length+'</span>';
      h.onclick=()=>grp.classList.toggle('open');
      grp.appendChild(h);
      const box=document.createElement('div'); box.className='fw-items';
      for(const f of byFw[fw]) box.appendChild(itemEl(f));
      grp.appendChild(box); nav.appendChild(grp);
    }
  }
  render();
  // Land on: (1) a deep-linked fiddle if the URL has a hash, else (2) the developer's
  // favorite fiddle, else (3) the "select a fiddle" prompt. Both routes reuse open().
  function landOn(fw, name){
    const f=FIDDLES.find(x=>x.framework===fw&&x.name===name);
    if(f) open(f, [...document.querySelectorAll('.item')].find(e=>e.dataset.key===fw+'/'+name));
    return !!f;
  }
  // Framework-only hash (e.g. #three, deep-linked from the site's "Earlier explorations"):
  // filter the sidebar to that framework and open its landing fiddle — the favorite if it
  // lives in that framework, else the first live one.
  function landOnFramework(fw){
    const box=document.querySelector('.search'); if(box) box.value=fw;
    render(fw);
    const favInFw = (FAVORITE && FAVORITE.split('/')[0]===fw) ? FIDDLES.find(x=>x.framework+'/'+x.name===FAVORITE) : null;
    const pick = favInFw || FIDDLES.find(x=>x.framework===fw && x.live!==false) || FIDDLES.find(x=>x.framework===fw);
    if(pick) open(pick, [...document.querySelectorAll('.item')].find(e=>e.dataset.key===pick.framework+'/'+pick.name));
    return !!pick;
  }
  const hash = location.hash.slice(1);
  if(hash.includes('/')){
    const seg=hash.split('/'), fw=seg[0], name=seg[1];
    let file=''; try{ file=decodeURIComponent(seg.slice(2).join('/')); }catch(e){}
    if(landOn(fw,name) && file){ const f=FIDDLES.find(x=>x.framework===fw&&x.name===name); if(f&&(f.files||[]).includes(file)){ setView(true); loadCode(f,file); } }
  } else if(hash){
    landOnFramework(hash);
  } else if(FAVORITE){
    const [fw,name]=FAVORITE.split('/'); landOn(fw,name);
  }
</script>
</body>
</html>
`
}
