# 디자인 스타일 — 미니멀 · 큰 타이포 · 좌측 제목 + 우측 콘텐츠

기준 문서: `포트폴리오_기획서_기능정의서_수정사항2.md` (2026-10-17), 「포트폴리오 디자인 계획서 수정」 PDF, `포트폴리오_디자인_수정사항.md` (2026-10-20 — 글꼴·색상·인트로)
실제 코드: `index.html` — 수정 전에 이 파일도 함께 열어볼 것

## 기본 설정
- 컨텐츠 최대 폭: 1280px (인트로·이미지 푸터는 화면 전체 사용)
- 화면 구분: PC 1024px 이상 · 태블릿 768~1023px · 모바일 767px 이하
- 간격: 10px 단위 (`--sp1`=10px, `--sp2`=20px, `--sp3`=30px …)
- 모서리: 기본 8px (`--r`), 필요하면 4px 단위 (`--r-sm`=4px). 태그는 알약형(999px)
- 분위기 참고: studiokyle(미니멀·전체 목록) / 구조·레이아웃·인트로 참고: insplanet

## 색상 (변수로 선언 · 2026-12-01 세이지 그린 팔레트)
변수 이름은 색 이름이 아닌 역할 기준이다: 배경 `--bg` · 포인트 `--primary` · 면 `--surface` · 장식 `--accent` · 글자 `--ink`/`--ink-soft` · 구분선 `--line`.

```
--bg:#f7f7f4        오프화이트 — 전체 배경
--primary:#2f5d50   딥 그린 포인트 — 강조 단어·링크·버튼 (제한적으로 반복)
--surface:#e4e8e1   연한 세이지 — 카드·섹션 배경, 태그 배경
--ink:#1f2623       주요 글자 — 타이틀·이름·주요 제목·본문
--accent:#b9cdbf    세이지 — 작은 장식·그래픽
--ink-soft:#55605b  보조 글자 — 설명·작업 분야·부가 정보 (연한 세이지 배경 위에서는 #46504b)
--line:#dce1d9      구분선
```
- 세이지(장식색)은 본문 글자색으로 쓰지 않는다.
- 포인트 버튼 위 글자는 배경색(대비 약 7:1 — 15px 본문 기준 4.5:1 통과).
- 팔레트 외에 쓰는 값: 버튼 hover `#244a40`, 푸터 사진 그라데이션 `rgba(31,38,35,…)`(주요 글자색 반투명).
- `css/style.css`(index)와 `css/projects.css`(전체 작업물)의 색상 변수는 똑같이 유지한다.
- 웹접근성: 글자 대비 4.5:1 이상, 입력창 테두리는 `--ink-soft`(`--line`은 단순 구분선에만), 글자를 `opacity`로 흐리게 하지 않는다.
- 작업물 이미지의 원래 색은 그대로 둔다.

## 글꼴
| 용도 | 글꼴 | 굵기 |
| --- | --- | --- |
| 한글·본문·메뉴 설명·버튼·폼 | 에스코어드림 (`'Escoredream'`, 변수 `--f-body`) | 400, 500 |
| 로고·인트로 큰 제목·섹션 제목(Who am I·Works·Notes·Contact)·메뉴 항목·푸터 로고·전체 작업물 페이지 제목 | Cormorant Garamond (`'Cormorant Garamond'`, 변수 `--f-title`) | 600 |

```css
@font-face{font-family:'Escoredream';src:url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-4Regular.woff') format('woff');font-weight:400;font-display:swap}
@font-face{font-family:'Escoredream';src:url('https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-5Medium.woff') format('woff');font-weight:500;font-display:swap}
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,600&display=swap" rel="stylesheet">  (index.html·projects.html head)
```
- Cormorant Garamond는 600 굵기(정체·이탤릭)만 불러오므로 제목류는 `font-weight:600`으로 지정한다. 영문 전용 글꼴이라 한글은 에스코어드림으로 표시된다. 자간: 로고 0.01em · 섹션 제목·푸터 로고 0 · 메뉴 -0.005em · 인트로·목록 페이지 큰 제목 -0.015em/-0.01em.
- `index.html`(`css/style.css`)과 `projects.html`(`css/projects.css`)의 글꼴 선언은 똑같이 유지한다.

## 페이지 구성 (메인 = 한 페이지)
인트로 → Who am I → Works → Notes → Contact → 이미지 푸터

| 영역 | 레이아웃 |
| --- | --- |
| 헤더 | 왼쪽 로고, 오른쪽 햄버거 메뉴. 배경은 바로 아래 섹션의 배경색을 따라 바뀜(오프화이트↔연한 세이지, 0.3초 전환, 이미지 푸터 위에서는 투명 — `js/script.js` `headerBg()`). 메뉴가 열리면 같은 자리에 X 닫기 버튼(Esc로도 닫힘). **PC·태블릿·모바일 모두 햄버거** (닫힌 상태에 메뉴 항목 나열 안 함) |
| 인트로 | 풀스크린. 왼쪽 아래 큰 `Portfolio`(Cormorant Garamond 600, 84~260px, 자간 -0.015em) → 소개 문장 `쌓아온 경험에 새로운 가능성을 더하는 정재은입니다.`(PC·태블릿 한 줄, 모바일 3줄 — `.br-m`)(14~18px, PC 1200px 이상 18px · 화면이 좁아지면 자연스럽게 줄어듦, `정재은`만 포인트색), 오른쪽 위 `Designing ideas into / experiences.`(20~28px·500, 행간 1.4, experiences 포인트색) + `GRAPHIC · UI/UX · WEB · AI CONTENT`(13px), 오른쪽 아래 세로 SCROLL |
| Who am I | **연한 세이지 배경** (보조 글자 `#46504b`, 프로필 사진 자리는 오프화이트). 좌측: 제목 / 우측 순서: About Me(제목 아래 왼쪽 프로필 사진 3:4·최대 240px(태블릿 180px, 모바일은 사진 위·글 아래) + 오른쪽 이름 · 직무 → 핵심 문장 → 짧은 소개) · Experience · Skill & Tool(안내 문장 + 4개 카드: 번호 → 분야명(코모란트) → 한 줄 설명 → 구분선 → 도구 목록. PC는 1줄 넓게(세이지 `--accent`)·좁게(오프화이트), 2줄 좁게·넓게 / 태블릿 2열 같은 너비 / 모바일 1열). PC·태블릿은 About Me + Experience가 한 화면(`.about-screen`, 최소 높이 `100vh - --pin-top`)을 채우고, 다 들어오면 잠시 멈춤(`.stack` 안 `.hold-inner` sticky, 멈춤 길이 `--pause`=70vh) → Skill & Tool 화면(`.skill-screen`, 세이지 배경)이 아래에서 올라와 앞 화면을 덮는 화면 전환(앞 화면은 흐려지며 0.95배로 작아짐) → 잠시 멈췄다가 섹션과 함께 올라감. Skill 카드에 마우스를 올리면(모바일은 누르면) 배경이 딥 그린으로 진해지고 제목이 20px로 작아져 번호 옆으로 오며, 기본 설명 대신 구체적인 작업 목록(`.skill-detail`)이 보임 (Education은 주석 처리) |
| Works | 오프화이트 배경. 좌측: 제목 고정 + `Selected Projects` + `지난 프로젝트 더보기`(모바일은 목록 아래) / 우측: 프로젝트 세로 나열 (프로젝트명 → 16:9 이미지 → 2줄 설명 → 알약 태그 → `자세히 보기`). **메인은 최대 4개**(Supabase `projects` 테이블의 `is_featured`), 프로젝트를 누르면 `work.html`로 이동, 프로젝트 아래 `지난 프로젝트 더보기` → `projects.html`. PC·태블릿은 Who am I와 같은 화면 전환: 작업물이 하나씩 멈췄다가(`--pause`) 다음 작업물이 아래에서 올라와 덮음(`#project-list.stack`, 각 작업물 `.hold-inner`) |
| Notes | **연한 세이지 배경** (보조 글자 `#46504b`, 분류 알약은 오프화이트). 좌측: 제목 고정 + `Records & Thoughts` + `전체 글 보기`(모바일은 목록 아래) / 우측: 게시판 글 목록 (왼쪽 칸 날짜 + 그 아래 분류 알약 · 오른쪽 칸 제목 · 한 줄 요약, 모바일은 날짜·분류 한 줄). 메인은 최대 5개. 목록이 한 화면에 들어오도록 간격을 좁힘(글 위아래 20px). PC·태블릿은 Who am I·Works와 같은 방식으로 목록 전체가 올라오면 잠시 멈췄다가 올라감(`.stack` > `.notes-screen`). 데이터는 Supabase `notes` 테이블(`js/supabase.js`), 글을 누르면 `note.html`로 이동 |
| 전체 작업물 (`projects.html`) | 큰 `Works` 제목 + 총 개수, 분야 필터(전체·UI/UX·WEB·BRANDING·AI VISUAL·3D), 3열(태블릿 2열·모바일 1열) 카드: 4:3 이미지 → 분야·연도 → 프로젝트명 → 2줄 설명. 처음 6개, `프로젝트 더 보기`로 6개씩 추가. 상세에서 돌아오면 필터·개수·스크롤 위치 복원 |
| 전체 글 (`notes.html`) | 큰 `Notes` 제목 + 총 개수, 분류 필터, 1열 목록(날짜 · 분류 알약 · 제목 · 요약), 6개씩 `글 더 보기`, 아래 `메인으로 돌아가기` → `index.html#notes` |
| 노트 상세 (`note.html`) | 오프화이트 배경, 가운데 1열(최대 800px): 분류 알약 · 날짜 → 제목 → 요약 → 본문(줄바꿈 유지) → `목록으로 돌아가기` 버튼 → `notes.html` |
| Contact | 오프화이트 배경. 좌측: 제목 고정 / 우측: 폼 — 성함(필수), 이메일(필수), 문의내용(필수), 개인정보 동의(필수), `메일보내기`. 수신 주소 `happyer.jae@gmail.com` (Web3Forms로 바로 전송, 문의내용 1000자 제한·글자 수 표시, 숨은 `botcheck` 체크박스로 자동 전송 차단) |
| 이미지 푸터 | 큰 배경 이미지(높이 70vh) + 아래쪽 어두운 그라데이션 위에 왼쪽 큰 로고 `jeongJAE`, 오른쪽 저작권 표기 |

### 섹션 제목 전환 (`.pin`)
1. 섹션이 아래에서 올라오는 동안 제목은 크게, 흐릿하게(블러 8px) 보이다가 점점 또렷해져 화면 왼쪽 가운데 높이에 자리 잡는다.
2. 잠시 머문 뒤 스크롤하면 작아지면서 위로 올라가 왼쪽 위(`--pin-top`=110px)에 고정된다. 작아진 크기 58px(`--title-sm`, 모바일 정적 배치는 53px).
3. 섹션이 끝날 때까지 고정, 끝나면 섹션과 함께 올라간다.
- PC·태블릿(768px 이상) + 움직임 허용일 때만 `html.motion` 클래스로 동작한다.
- 모바일·'동작 줄이기' 설정에서는 효과 없이 1열 정적 배치로 보여준다.

## 버튼
- 모바일 기준으로 먼저 설계: 최소 높이 50px, 모서리 8px, 딥 그린 배경 + 오프화이트 글자.
- 모바일에서는 폼 버튼을 가로 전체 폭으로, PC·태블릿에서는 오른쪽 정렬.

## 수정 시 지켜야 할 것
- 색은 위 팔레트 변수만 사용하고, 새 색을 임의로 추가하지 않기
- 제목류는 Cormorant Garamond, 한글·본문은 에스코어드림 — 두 글꼴 외 다른 글꼴 섞지 않기
- 섹션 제목(`.pin-title`)은 `width:fit-content` 유지 — 크게 확대될 때 가로 스크롤이 생기지 않도록
- 간격은 10px 단위, 모서리는 8px 기본(4px 단위) 유지
- 한글 줄바꿈 `word-break: keep-all` 유지
- 섹션은 "좌측 제목 + 우측 콘텐츠" 2단 구조 유지 (모바일은 1열)
- 섹션 제목 전환 효과를 바꿀 때 모바일·동작 줄이기 설정에서 내용이 가려지지 않는지 확인
- 메인 Works는 최대 4개까지만 노출

## 체크리스트

### 아직 체크 안 된 것
- [ ] 실제 모바일 기기에서 인트로 문구가 겹치거나 잘리지 않는지
- [ ] 메뉴로 바로 이동했을 때 제목 축소·고정 상태가 정상인지
- [ ] 이미지 푸터의 모바일 크롭 확인
- [ ] 키보드만으로 메뉴 열기·닫기·폼 입력이 되는지

### 내용 중 사용자가 직접 바꿔야 할 것 (`index.html`의 `TODO` 주석 위치)
- [ ] 경력·학력 (`OO 디자인 스튜디오`, `OO대학교` 등 임시 문구)
- [ ] Skill & Tool 항목별 설명 문장
- [ ] 프로젝트 이름·설명·태그·이미지 (최대 4개)
- [ ] `img/profile.jpg`, `img/project-1~3.jpg`, `img/visual.jpg`(푸터 배경)를 실제 사진으로 교체
- [ ] `자세히 보기` 링크 — 프로젝트 상세 페이지를 만든 뒤 연결
- [ ] 푸터 저작권 표기의 최종 이름 확인

## 이전 스타일 문서
처음 비교했던 4가지 스타일(`style-a-minimal.md` ~ `style-d-dark.md`)은 참고용으로만 남겨둔다. 현재 디자인 기준은 이 문서다.
