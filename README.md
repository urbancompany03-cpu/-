# TubeScout (MVP)

A lightweight Electron desktop app for discovering YouTube ideas, filtering by Creative Commons, saving **channel favorites**, and **auto-generating titles & scripts**.

## Features (MVP)
- Keyword or channel search via YouTube Data API v3
- Filter: Creative Commons only
- Sort by viewCount/likeCount (basic scoring)
- Channel Favorites: add/remove, quick search by favorite
- Auto Title & Script (rule-based templates; optional OpenAI hookup)
- Export list as CSV

## Quick Start
1) Install Node 18+
2) `npm install`
3) Create `.env` in project root:
```
YT_API_KEY=YOUR_YOUTUBE_DATA_API_KEY
OPENAI_API_KEY=YOUR_OPTIONAL_KEY
```
4) Run `npm start`

## Notes
- This MVP uses fetch to call YouTube REST endpoints directly (no googleapis dependency).
- All storage is local. Favorites & cache stored via electron-store.
- OpenAI is optional; without it, the app uses templates to generate titles/scripts.

## Legal
- Respect YouTube Terms of Service and content licenses.
- Only reuse videos marked as Creative Commons (check attribution requirements).


## New in v0.2
- NSIS 설치형(.exe 인스톨러) 빌드 타깃 추가 (`npm run dist:nsis`)
- 힙합 톤 제목/대본 템플릿
- 설명/태그 자동 생성 + 해시태그 규칙(소문자, 공백제거, 중복제거, 최대 14개)
- 한국/글로벌 국가 프리셋 버튼

## New in v0.3
- 국가 프리셋 확장: US / JP / BR 추가
- 커스텀 키워드 시드 편집 UI
- 해시태그 개수/길이/금지어 설정 UI
- 썸네일용 5초 훅 카피(카피 뱅크) 자동 생성

## New in v0.4
- **Coupang 링크 임포터**: OpenGraph 메타 자동 추출(제목/설명/이미지/가격 시도)
- **관련 영상 찾기(안전모드)**: 제품명 기반 YouTube 검색(선택 시 CC만)
- **쇼츠 샷리스트 자동생성**: 15–30초 구성 템플릿 + 제휴 고지 라인
- 다운로드 기능은 제공하지 않으며, 라이선스 준수(특히 CC) 기준으로 링크만 안내합니다.
