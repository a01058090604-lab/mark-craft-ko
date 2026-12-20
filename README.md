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
