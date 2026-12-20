"""조합법 그림 생성기. npm run prerender 뒤에 실행합니다: python3 scripts/make-cards.py
필요한 것: playwright, Pillow, Galmuri 글꼴(npm pack galmuri로 받은 폴더를 GALMURI로 지정)"""
import html, os, re, io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
FONT = Path(os.environ['GALMURI']).resolve() / 'dist/Galmuri11-Bold.woff2'
ANY = {'판자': '아무 나무 판자', '원목': '아무 원목', '나무 반 블록': '아무 나무 반 블록', '양털': '아무 양털'}
ids = eval(re.search(r'window\.__cards=(\[.*?\]);', (ROOT / 'assets/guides.js').read_text())[1])

def recipe(slug):
    t = (ROOT / f'recipe/{slug}.html').read_text()
    grid = re.search(r'id="craftGrid">(.*?)<div class="craft-arrow"', t, re.S)[1]
    fix = lambda u: html.unescape(u) if u.startswith('http') else (ROOT / u.lstrip('/')).as_uri()
    cells = [(lambda m: fix(m[1]) if m else None)(re.search(r'data-rendered-src="([^"]+)"', c)) for c in re.split(r'<div class="slot">', grid)[1:10]]
    tag = re.search(r'<img[^>]*id="recipeImage"[^>]*>', t)[0]
    text = re.search(r'id="recipeSummary"[^>]*>([^<]+)', t)[1]
    names = re.findall(r'(?:^|, )([^,]+?) (\d+)개', re.match(r'.+?(?:은|는) (.+?)(?:로|으로) 만들 수', text)[1])
    pics = [fix(u) for u in re.findall(r'<div class="material">\s*<img[^>]*?data-rendered-src="([^"]+)"', t)]
    assert len(names) == len(pics), (slug, names, len(pics))
    return dict(name=html.unescape(re.search(r'id="recipeName">([^<]+)', t)[1]), cells=cells, out=fix(re.search(r'data-rendered-src="([^"]+)"', tag)[1]),
                mats=[(p, ANY.get(n, n), c) for p, (n, c) in zip(pics, names)], count=int(re.search(r'한 번 조합하면 (\d+)개', text)[1]))

def page(r):
    img = lambda u, s: f'<img src="{html.escape(u)}" style="width:{s}px;height:{s}px">' if u else ''
    size = 25 if len(r['mats']) > 3 else 29
    return f'''<meta charset=utf-8><style>@font-face{{font-family:G;src:url({FONT.as_uri()})}}*{{box-sizing:border-box;margin:0;font-weight:400}}
body{{width:1200px;height:630px;overflow:hidden;font-family:G;background:#5d8a3f;word-break:keep-all;color:#333}}img{{image-rendering:pixelated;display:block}}
.p{{position:absolute;inset:30px;background:#c6c6c6;border:8px solid;border-color:#fff #555 #555 #fff;padding:26px 40px}}h1{{font-size:55px;letter-spacing:-1px;white-space:nowrap}}
.row{{display:flex;align-items:center;margin-top:24px}}.g{{display:grid;grid-template-columns:repeat(3,126px)}}.s,.o{{display:flex;align-items:center;justify-content:center;border:5px solid;border-color:#373737 #fff #fff #373737;background:#8b8b8b}}
.s{{width:126px;height:126px}}.o{{width:170px;height:170px;position:relative;flex:none}}.o b{{position:absolute;right:8px;bottom:2px;font-size:44px;color:#fff;text-shadow:4px 4px #3f3f3f}}.ar{{font-size:77px;color:#777;margin:0 20px}}
.ms{{margin-left:30px;flex:1;min-width:0}}.m{{display:flex;align-items:center;gap:12px;padding:9px 0;font-size:{size}px;line-height:1.25}}.m span{{flex:1}}.m b{{white-space:nowrap}}.f{{position:absolute;right:40px;bottom:16px;font-size:22px;color:#555}}</style>
<div class=p><h1>{r['name']} 조합법</h1><div class=row><div class=g>{''.join(f'<div class=s>{img(c, 98)}</div>' for c in r['cells'])}</div><div class=ar>→</div><div class=o>{img(r['out'], 134)}{f"<b>{r['count']}</b>" if r['count'] > 1 else ''}</div>
<div class=ms>{''.join(f'<div class=m>{img(a, 50)}<span>{b}</span><b>{c}개</b></div>' for a, b, c in r['mats'])}</div></div><div class=f>마크 조합법 · mark-craft-ko.vercel.app</div></div>'''

out = ROOT / 'assets/cards'
out.mkdir(exist_ok=True)
tmp = out / '_card.html'
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 1200, 'height': 630})
    for i in ids:
        slug = i.replace('_', '-')
        r = recipe(slug)
        for attempt in range(4):
            tmp.write_text(page(r)); g.goto(tmp.as_uri(), wait_until='networkidle'); g.evaluate('document.fonts.ready')
            bad = g.evaluate('[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src)')
            if not bad: break
            # item/block 주소 중 한쪽에만 그림이 있는 아이템
            swap = lambda u: (u.replace('/item/', '/block/') if '/item/' in u else u.replace('/block/', '/item/')) if u in bad else u
            r.update(cells=[c and swap(c) for c in r['cells']], out=swap(r['out']), mats=[(swap(a), n, c) for a, n, c in r['mats']])
        over = g.evaluate("document.querySelector('h1').scrollWidth>document.querySelector('.p').clientWidth-70||document.querySelector('.ms').scrollHeight>400||[...document.querySelectorAll('.m')].some(m=>m.scrollWidth>m.clientWidth)")
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').quantize(128).save(out / f'{slug}.png')
        print(slug, '그림 실패' if bad else 'ok', bad or '', '넘침' if over else '')
    b.close()
tmp.unlink()
