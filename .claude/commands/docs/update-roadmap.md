---
description: 'ROADMAP.md의 산출물 파일 존재 여부를 검증하고 완료된 항목을 자동으로 체크합니다'
allowed-tools:
  [
    'Read',
    'Edit',
    'Bash(find:*)',
    'Bash(date:*)',
    'Bash(npm run build:*)',
    'Bash(npm run lint:*)',
  ]
---

# Claude 명령어: Update Roadmap

`docs/ROADMAP.md`의 각 Phase 산출물 파일을 검증하고, 완료된 항목의 `[ ]`를 `[x]`로 업데이트하며 헤더 날짜와 버전을 갱신합니다.

## 사용법

```
/docs:update-roadmap
```

## 프로세스

### 1단계: ROADMAP.md 읽기

`docs/ROADMAP.md`를 Read로 읽습니다.

- 헤더 `> 마지막 업데이트: YYYY-MM-DD | 버전: X.Y`에서 현재 날짜와 버전을 기록합니다
- 각 Phase에서 현재 `[ ]` 상태인 항목을 파악합니다
- 이미 `[x]`인 항목은 처리 대상에서 제외합니다

### 2단계: Phase 0~3 산출물 파일 존재 확인

아래 파일들을 다음 패턴으로 각각 확인합니다:

```bash
find '<절대경로>' -maxdepth 0 -type f -size +0c 2>/dev/null
```

출력이 있으면 존재(완료), 없으면 미존재(미완료)로 판정합니다.

**중요**: `[id]`가 포함된 경로는 반드시 작은따옴표로 감쌉니다 (bash 글로브 확장 방지).

**Phase 0 — 기반 설정**:
- `lib/notion.ts`
- `lib/notion-invoice.ts`
- `lib/format-currency.ts`

**Phase 1 — 컴포넌트**:
- `components/invoice/invoice-status.tsx`
- `components/invoice/invoice-header.tsx`
- `components/invoice/invoice-items.tsx`
- `components/invoice/invoice-summary.tsx`
- `components/invoice/invoice-pdf-button.tsx`

**Phase 2 — 페이지**:
- `app/invoice/[id]/page.tsx`
- `app/invoice/[id]/loading.tsx`
- `app/invoice/[id]/not-found.tsx`

**Phase 3 — API**:
- `app/api/invoice/[id]/pdf/route.ts`

### 3단계: Phase 4 자동화 가능 항목 검증

다음 두 명령을 순서대로 실행합니다. exit code 0이면 해당 항목을 완료로 판정합니다.

```bash
npm run lint
npm run build
```

**자동 체크 절대 금지** — 아래 항목들은 런타임·외부 서비스 의존으로 자동 판정하지 않습니다:
- Notion DB 스키마 확인 및 실데이터 검증
- UI/UX 수동 테스트 (전체 플로우, 다크 모드, 반응형)
- PDF 다운로드 내용 확인
- `@media print` CSS 동작 확인
- E2E 시나리오 1~5 (Playwright MCP)
- API 회귀 테스트

### 4단계: 체크박스 업데이트

2~3단계에서 완료로 판정된 항목 중 현재 `[ ]` 상태인 것만 Edit 도구로 `[x]`로 변경합니다.

**규칙**:
- Edit 호출 1회 = 변경 1개 (일괄 처리 금지)
- old_string에 해당 라인의 전체 텍스트를 사용합니다 (앞 공백 포함)
- 동일한 텍스트가 여러 섹션에 반복되는 경우 앞뒤 한 줄씩을 old_string에 포함해 고유하게 만듭니다
- 이미 `[x]`인 항목은 절대 수정하지 않습니다
- 완료 판정이 되지 않은 항목은 `[ ]` 그대로 유지합니다

### 5단계: 헤더 날짜 및 버전 업데이트

오늘 날짜를 가져옵니다:

```bash
date +%Y-%m-%d
```

버전 증가: `버전: X.Y`에서 Y를 정수로 1 증가합니다 (예: `1.2` → `1.3`, `1.9` → `1.10`).

Edit 도구로 헤더 라인 전체를 교체합니다:

```
old: > 마지막 업데이트: 2026-06-25 | 버전: 1.2
new: > 마지막 업데이트: {오늘 날짜} | 버전: {새 버전}
```

### 6단계: 변경 요약 출력

다음 형식으로 결과를 보고합니다:

```
## ROADMAP 업데이트 완료

헤더: 버전 X.Y → X.Z | 날짜 {이전} → {오늘}

새로 체크된 항목:
- Phase N: [항목 설명]
...

수동 검증 필요 (자동 체크 불가):
- Phase 4: [미완료 항목 목록]

기존 유지 (변경 없음):
- Phase 0~3: 모든 산출물 파일 [x] 확인
```

## 주의사항

- 이미 `[x]`인 항목은 절대 `[ ]`로 되돌리지 않습니다
- `npm run build`는 수 분 소요될 수 있습니다. 완료될 때까지 기다린 후 다음 단계로 진행합니다
- 프로젝트 루트는 `/Users/minhyeong/workspaces/courses/invoice-web`입니다
- find 명령에서 `[id]` 경로는 반드시 작은따옴표 사용: `find '.../app/invoice/[id]/page.tsx' -maxdepth 0 -type f -size +0c 2>/dev/null`
