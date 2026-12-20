// Mark Craft Ko 정적 페이지 생성기
// 사용법: npm install && npm run build
// 하는 일: 브라우저에서 쓰는 assets/app.js를 가짜 DOM(linkedom)에서 그대로 실행해
//          홈, /recipes, /recipe/<아이템> 페이지를 미리 렌더링한 HTML로 저장합니다.
//          검색엔진이 JavaScript를 실행하지 않아도 조합법 내용을 읽을 수 있게 됩니다.
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mark-craft-ko.vercel.app';
const CACHE = path.join(ROOT, '.cache');
const today = new Date().toISOString().slice(0, 10);

const template = await readFile(path.join(ROOT, 'src/template.html'), 'utf8');
const appJs = await readFile(path.join(ROOT, 'assets/app.js'), 'utf8');
const guidesJs = await readFile(path.join(ROOT, 'assets/guides.js'), 'utf8');
const appCss = await readFile(path.join(ROOT, 'assets/app.css'), 'utf8');

// assets는 7일간 캐시되므로, 내용이 바뀌면 주소(?v=)도 바꿔 방문자가 바로 새 파일을 받게 합니다.
const version = createHash('sha256').update(appJs + guidesJs + appCss).digest('hex').slice(0, 8);
const withVersion = html => html.replace(/(\/assets\/(?:app|guides)\.(?:js|css))"/g, '$1?v=' + version + '"');

// sitemap의 수정일은 제목·설명·본문이 실제로 바뀐 페이지만 오늘로 바꿉니다.
const oldDates = new Map();
if (existsSync(path.join(ROOT, 'sitemap.xml'))) {
  const old = await readFile(path.join(ROOT, 'sitemap.xml'), 'utf8');
  for (const m of old.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)) oldDates.set(m[1], m[2]);
}
const visible = html => [/<title>[^<]*/, /<meta name="description"[^>]*/, html.includes('class="recipe-page show"') ? /<section class="recipe-page[\s\S]*<\/main>/ : /<main>[\s\S]*<\/main>/].map(r => html.match(r)?.[0]).join().replace(/<p id="recipeDesc">[^<]*<\/p>/, '');
const dates = new Map();
async function save(url, file, html) {
  const full = path.join(ROOT, file);
  const before = existsSync(full) ? await readFile(full, 'utf8') : '';
  const same = before && visible(before) === visible(html);
  dates.set(url, (same && oldDates.get(SITE + url)) || today);
  await writeFile(full, withVersion(html));
}

// 외부 데이터(PrismarineJS, 한국어 번역)는 한 번 받아 .cache에 저장합니다.
async function cachedFetch(url) {
  await mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, url.replace(/[^a-z0-9.]+/gi, '_'));
  let body;
  if (existsSync(file)) body = await readFile(file, 'utf8');
  else {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ' ' + r.status);
    body = await r.text();
    await writeFile(file, body);
  }
  return { ok: true, status: 200, json: async () => JSON.parse(body) };
}

// 가짜 브라우저 환경을 만들고 app.js를 실행합니다.
const { window, document } = parseHTML(template);
const fakeLocation = { pathname: '/', hash: '', search: '', href: SITE + '/' };
window.__PRERENDER__ = true;
const noop = () => {};
const ctx = vm.createContext({
  window, document, console, Map, Set, JSON, Promise, Math, Number, String, Array, Object, RegExp, Error, Infinity,
  location: fakeLocation,
  history: { pushState: noop, replaceState: noop },
  fetch: cachedFetch,
  setTimeout, clearTimeout,
});
window.scrollTo = noop;
vm.runInContext(guidesJs, ctx, { filename: 'guides.js' });
vm.runInContext(appJs, ctx, { filename: 'app.js' });
const app = window.__app;
await app.loadEdition('java');
const items = app.items.filter(x => x.recipeRaw);
console.log('조합 가능한 아이템', items.length + '개');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function render(pathname) {
  fakeLocation.pathname = pathname;
  fakeLocation.href = SITE + pathname;
  app.route();
  return '<!doctype html>\n' + document.documentElement.toString();
}

// 레시피 페이지에서는 홈 전용 소개 글을 빼서 페이지마다 내용이 겹치지 않게 합니다.
function stripHome(html) {
  return html
    .replace(/<section class="panel seo-guide"[\s\S]*?<\/section>/, '')
    .replace(/<h1>마인크래프트<span>아이템 조합법<\/span><\/h1>/, '<p class="hero-title">마인크래프트<span>아이템 조합법</span></p>');
}

// 홈: 레시피를 하나도 렌더링하지 않은 상태에서 먼저 저장해야 다른 아이템 내용이 섞이지 않습니다.
await save('/', 'index.html', render('/'));

await mkdir(path.join(ROOT, 'recipe'), { recursive: true });

const urls = [];
for (const item of items) {
  const p = app.recipePath(item.id);
  const html = stripHome(render(p));
  await save(p, p.slice(1) + '.html', html);
  urls.push(p);
}

// 더 이상 없는 아이템의 페이지 정리
for (const f of await readdir(path.join(ROOT, 'recipe'))) {
  if (!urls.includes('/recipe/' + f.replace(/\.html$/, ''))) await rm(path.join(ROOT, 'recipe', f));
}

// 전체 조합법 목록 페이지 (/recipes): 모든 레시피로 가는 링크 모음
{
  const order = ['도구', '무기', '방어구', '블록', '레드스톤', '식량', '물약', '기타'];
  const groups = new Map(order.map(c => [c, []]));
  for (const it of items) (groups.get(it.category) || groups.get('기타')).push(it);
  let body = '<section class="panel all-recipes"><nav class="breadcrumb" aria-label="현재 위치"><a href="/">홈</a> › 전체 조합법</nav>' +
    '<h1 class="panel-heading">마인크래프트 전체 조합법 목록</h1>' +
    '<p class="recipe-summary">자바 에디션 1.21 기준으로 작업대·화로 등에서 만들 수 있는 아이템 ' + items.length + '개의 조합법을 분류별로 모았습니다. 이름을 누르면 재료와 조합대 배치를 볼 수 있어요.</p>';
  for (const [cat, list] of groups) {
    if (!list.length) continue;
    list.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    body += '<h2>' + esc(cat) + ' (' + list.length + ')</h2><ul class="link-chips">' +
      list.map(it => '<li><a href="' + app.recipePath(it.id) + '"><img src="' + esc(app.texture(it.id)) + '" alt="" loading="lazy" width="26" height="26" onerror="this.style.visibility=\'hidden\'">' + esc(it.name) + '</a></li>').join('') +
      '</ul>';
  }
  body += '</section>';
  const { document: d } = parseHTML(template);
  d.title = '마크 전체 조합법 목록 – 분류별로 한눈에 | Mark Craft Ko';
  const desc = '🧭 도구·무기·방어구·블록·레드스톤·식량까지! 마인크래프트 아이템 ' + items.length + '개 조합법을 분류별로 한 페이지에 모았어요. 이름만 누르면 재료와 배치가 바로 나와요.';
  d.querySelector('meta[name="description"]').setAttribute('content', desc);
  d.querySelector('meta[property="og:title"]').setAttribute('content', d.title);
  d.querySelector('meta[property="og:description"]').setAttribute('content', desc);
  d.querySelector('meta[property="og:url"]').setAttribute('content', SITE + '/recipes');
  d.querySelector('link[rel="canonical"]').setAttribute('href', SITE + '/recipes');
  d.getElementById('seoStructuredData').textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: d.title, description: desc, url: SITE + '/recipes', inLanguage: 'ko-KR',
  });
  d.querySelector('main').innerHTML = body;
  d.querySelectorAll('script[src^="/assets/"]').forEach(x => x.remove());
  d.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '/recipes'));
  await save('/recipes', 'recipes.html', '<!doctype html>\n' + d.documentElement.toString());
}

// sitemap.xml
const cards = new Set(window.__cards.map(id => app.recipePath(id)));
const all = ['/', '/recipes', ...urls];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
  all.map(u => '  <url><loc>' + SITE + u + '</loc><lastmod>' + dates.get(u) + '</lastmod>' + (cards.has(u) ? '<image:image><image:loc>' + SITE + '/assets/cards/' + u.slice(8) + '.png</image:loc></image:image>' : '') + '</url>').join('\n') + '\n</urlset>\n';
await writeFile(path.join(ROOT, 'sitemap.xml'), sitemap);
console.log('완료: 레시피 페이지', urls.length, '개 + 홈 + 전체 목록, sitemap', all.length, '개 URL');
