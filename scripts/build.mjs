// Mark Craft Ko 정적 페이지 생성기
// 사용법: npm install && npm run build
// 하는 일: 브라우저에서 쓰는 assets/app.js를 가짜 DOM(linkedom)에서 그대로 실행해
//          홈, /recipes, /recipe/<아이템> 페이지를 미리 렌더링한 HTML로 저장합니다.
//          검색엔진이 JavaScript를 실행하지 않아도 조합법 내용을 읽을 수 있게 됩니다.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://mark-craft-ko.vercel.app';
const CACHE = path.join(ROOT, '.cache');
const today = new Date().toISOString().slice(0, 10);

const template = await readFile(path.join(ROOT, 'src/template.html'), 'utf8');
const appJs = await readFile(path.join(ROOT, 'assets/app.js'), 'utf8');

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

// 이전 빌드 결과 정리
await rm(path.join(ROOT, 'recipe'), { recursive: true, force: true });
await mkdir(path.join(ROOT, 'recipe'), { recursive: true });

const urls = [];
for (const item of items) {
  const p = app.recipePath(item.id);
  const html = stripHome(render(p));
  await writeFile(path.join(ROOT, p.slice(1) + '.html'), html);
  urls.push(p);
}

// 홈
await writeFile(path.join(ROOT, 'index.html'), render('/'));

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
  d.title = '마크 전체 조합법 ' + items.length + '개 - 분류별로 한눈에 보기';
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
  d.querySelector('script[src="/assets/app.js"]').remove();
  d.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '/recipes'));
  await writeFile(path.join(ROOT, 'recipes.html'), '<!doctype html>\n' + d.documentElement.toString());
}

// sitemap.xml
const all = ['/', '/recipes', ...urls];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  all.map(u => '  <url><loc>' + SITE + u + '</loc><lastmod>' + today + '</lastmod></url>').join('\n') + '\n</urlset>\n';
await writeFile(path.join(ROOT, 'sitemap.xml'), sitemap);
console.log('완료: 레시피 페이지', urls.length, '개 + 홈 + 전체 목록, sitemap', all.length, '개 URL');
