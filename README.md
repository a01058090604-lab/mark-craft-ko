# mark-craft-ko
## 빌드 (SEO용 정적 페이지 생성)

`assets/app.js`나 `src/template.html`을 고친 뒤에는 아래 명령으로 페이지를 다시 만들어 함께 커밋하세요.

```bash
npm install
npm run prerender
```

- `src/template.html`: 모든 페이지의 뼈대 (직접 수정하는 파일)
- `assets/guides.js`: 검색 많은 아이템의 추가 설명과 검색 결과 문구 (직접 수정하는 파일)
- `assets/app.js`, `assets/app.css`: 사이트 동작과 디자인 (직접 수정하는 파일)
- `index.html`, `recipes.html`, `recipe/*.html`, `sitemap.xml`: 빌드가 만드는 파일 (직접 고치지 마세요)

## 방문 통계

- `/stats`: 통계 화면(`stats.html`), `api/visit.js`: 기록, `api/stats.js`: 조회
- Vercel Storage의 Upstash Redis가 연결되어 있어야 기록됩니다. 비밀번호를 잊으면 Redis의 `auth` 키를 지우고 `/stats`에서 다시 정하세요.
