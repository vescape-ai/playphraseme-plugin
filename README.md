# PlayPhrase.me — movie clip English (potapenko skill wrap)

[potapenko/playphraseme-skill](https://github.com/potapenko/playphraseme-skill)(MIT, © PlayPhrase.me)을 그대로 감싼 Grok Bot / Cursor Agent 플러그인입니다. 영어 표현을 물으면 PlayPhrase.me 공개 Learning API에서 **실제로 확인된** 표현·단어를 골라 설명하고, 그 표현이 영화·드라마 대사에서 쓰이는 장면을 바로 들을 수 있는 PlayPhrase.me 링크를 붙여 줍니다.

> Wraps (forks) potapenko's PlayPhrase.me skill for Grok Bot / Cursor agents. Not affiliated with or endorsed by PlayPhrase.me.

## 설치 (팀 마켓플레이스)

1. Cursor 대시보드 → **Plugins** → 팀 마켓플레이스에서 GitHub URL로 가져오기
2. URL: `https://github.com/vescape-ai/playphraseme-plugin`

API 키, 변수, MCP 서버, `npm install`이 필요 없습니다. 플러그인은 스킬 하나(`skills/playphraseme`)만 담고 있습니다.

### Claude Code

```text
/plugin marketplace add vescape-ai/playphraseme-plugin
/plugin install playphraseme@playphraseme-plugin
```

```bash
claude plugin marketplace add vescape-ai/playphraseme-plugin
claude plugin install playphraseme@playphraseme-plugin
```

### Codex CLI

```bash
codex plugin marketplace add vescape-ai/playphraseme-plugin
codex plugin add playphraseme@playphraseme-plugin
```

Codex CLI 안에서 `/plugins`로 설치할 수도 있으며, 설치 후 새 세션을 시작합니다. 스킬 전용 플러그인이므로 추가 설정 없이 그대로 동작합니다.

## 하는 일

- 표현 뜻, 뉘앙스 비교, 더 자연스러운 표현, 상황별 영어, 어휘, 문법, 발음, 요청 시 연습
- 수준별(CEFR A1–C2) 숙어·구문·단어 고르기, 한국어 뜻(`translate-to=ko`) 함께 보기
- 표현마다 PlayPhrase.me Classic Search 링크(영화·TV 클립 모음), Common Phrases/Words 카탈로그, Reels, Clip Search 링크

에이전트는 이미 가진 웹 읽기 기능(WebFetch, curl 등)으로 아래 세 공개 엔드포인트 중 하나에 **익명 GET 한 번**만 보냅니다. 인증·쿠키·재시도·대량 수집·영상 다운로드는 하지 않습니다.

| 용도 | 엔드포인트 |
| --- | --- |
| 아는 문장 주변 표현 | `GET https://www.playphrase.me/api/v1/learning/common-phrases/suggestions` |
| 조건별 다어절 표현 | `GET https://www.playphrase.me/api/v1/learning/common-phrases` |
| 조건별 단어 | `GET https://www.playphrase.me/api/v1/learning/common-words` |

데이터 모양: `CommonPhrase = { id, text, count≥5, language, language-level, translate?, phrase-type?, formality?, register?, function?, emotion?, topic?, … }`, 응답은 `{ items[], skip, limit, has-more }`. 영상·자막 URL은 API에 없고, 학습자는 `https://www.playphrase.me/#/search?language=en&q=<정확한 text>` 링크로 장면을 듣습니다.

핵심 규칙(원 스킬 그대로): 학습 자료로 내놓는 영어 예문은 반드시 API가 돌려준 `text`/`word`와 정확히 일치해야 합니다. API가 비었거나 실패하면 지어낸 예문이나 링크를 주지 않습니다.

## 예시 질문

```text
"cut me some slack"이 무슨 뜻이야? 친구한테랑 상사한테 써도 돼?
B2 수준 숙어 다섯 개 알려주고 영화에서 들을 수 있는 링크도 줘.
거절을 부드럽게 하는 표현 알려줘. 이메일용으로도.
```

## 원본과의 관계

- `skills/playphraseme/`는 upstream 커밋 [`1aa1080`](https://github.com/potapenko/playphraseme-skill/tree/1aa1080f4710dda868d8136907fd687ee4f4c9a4/skills/playphraseme)(2026-11-06)을 **한 글자도 고치지 않고** 복사했습니다. `UPSTREAM.json`에 파일별 sha256이 있고 테스트가 이를 확인합니다.
- 이 저장소가 더한 것: `plugin.json`, `.cursor-plugin/plugin.json`, 검증 스크립트, 테스트, 이 README.
- upstream은 "instruction-only"를 원칙으로 런타임 스크립트를 넣지 않습니다. 그 원칙에 맞춰 MCP 서버도 넣지 않았습니다.

### upstream 갱신

```bash
git clone https://github.com/potapenko/playphraseme-skill /tmp/up
rm -rf skills/playphraseme && cp -r /tmp/up/skills/playphraseme skills/
npm run sync-hashes   # 그다음 UPSTREAM.json의 commit/commitDate 수정
npm test && npm run validate && npm run smoke
```

## 주간 자동 갱신 (초안 PR)

`.github/workflows/upstream-sync.yml`이 매주 월요일 09:17(KST)에, 그리고 수동 실행(`workflow_dispatch`)으로 원본(potapenko/playphraseme-skill)을 확인합니다. 바뀌었으면 `upstream-sync/auto` 브랜치로 **초안 PR 하나**를 열거나 갱신하고, 가짜 키·목 데이터로 돌린 검증 결과를 PR 본문에 붙입니다. 자동으로 병합하지 않습니다.

- 감지: `skills/playphraseme/`를 원본 기본 브랜치(`master`) HEAD와 비교합니다. 기록된 SHA는 `UPSTREAM.json`의 `commit`입니다. 바뀌면 복사, `npm run sync-hashes`, NOTICE·README 핀 갱신까지 PR에 담습니다.
- 수동 실행에서 `force`를 켜면 변화가 없어도 검증만 돌립니다(PR은 변경이 있을 때만 생깁니다).
- 기본 토큰(`GITHUB_TOKEN`)으로 만든 PR은 다른 워크플로를 깨우지 않아 검증을 같은 워크플로 안에서 돌립니다. 이 PR에서 CI까지 돌리려면 저장소 시크릿 `UPSTREAM_SYNC_TOKEN`(PAT)을 넣습니다.

## 개발

```bash
npm ci
npm test          # 매니페스트 스키마, upstream 무결성, 링크, URL 규칙
npm run validate  # Agent Plugins 1.0.0 스키마
npm run smoke     # 공개 API 실호출 3회(엔드포인트당 1회, 10초 제한, 재시도 없음)
```

## 라이선스

- `skills/playphraseme/`: MIT, Copyright (c) 2026 PlayPhrase.me — [LICENSE](LICENSE)
- 플러그인 포장 파일: MIT, Copyright (c) 2026 Vescape — [NOTICE](NOTICE)
