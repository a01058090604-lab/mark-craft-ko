# mark-stats

mark-craft-ko.vercel.app 방문 통계를 보는 별도 사이트입니다.

- `index.html`: 통계 화면, `visit.js`: 사이트에 붙이는 기록 코드, `api/`: 기록과 조회
- Upstash Redis가 연결되어 있어야 합니다(`KV_REST_API_URL`, `KV_REST_API_TOKEN`).
- 비밀번호를 잊으면 Redis의 `auth` 키를 지우고 첫 화면에서 다시 정하세요.
