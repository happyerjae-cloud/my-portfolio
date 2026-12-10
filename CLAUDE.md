# CLAUDE.md

## 프로젝트

바이브코딩 수업용 개인 포트폴리오 사이트. 기획서(`포트폴리오_기획서_기능정의서_수정사항2.md`)를 기준으로 메인 페이지(`index.html`)를 완성해 가는 단계입니다.

## 파일 구조

- `index.html` — 메인 페이지 (인트로 → 선언 문구 `.statement` → Who am I → Works → Notes → Contact → 이미지 푸터)
- `projects.html` — 전체 작업물 목록 (분야 필터 · 6개씩 더 보기). 작업물 데이터는 Supabase `projects` 테이블(메인 Works도 같은 테이블에서 `is_featured`인 것 최대 4개), 처음 데이터를 넣는 SQL은 `supabase-works.sql`
- `notes.html` — 전체 글 목록 (분류 필터 · 6개씩 더 보기, `css/note.css` · `js/notes.js`)
- `note.html` — Notes 글 상세 (`note.html?id=번호`, `css/note.css` · `js/note.js`). 글 데이터는 Supabase `notes` 테이블, 연결 정보는 `js/supabase.js`
- `work.html` — Works 작업물 상세 (`work.html?id=번호`, `css/note.css` · `js/work.js`, 유튜브·비메오 영상 재생)
- `write.html` — 관리자 전용 글쓰기·수정·삭제 (`write.html?type=works`는 작업물 등록·수정·삭제, 권한 SQL `supabase-works-admin.sql`) (메뉴에 링크 없음, 푸터 저작권 표기 오른쪽의 투명 버튼 `.admin-link`로 이동, `js/write.js` · `css/write.css`). 본문 서식·정리 규칙은 `js/rich.js`, 글쓰기 권한·사진 저장소 설정 SQL은 `supabase-storage.sql`
- `css/cursor.css` · `js/cursor.js` — 배경 얇은 원 선 + 마우스 포인터 (insplanet 참고). 모든 페이지 공통, 요소는 JS가 만들어 넣음
- `포트폴리오_디자인_수정사항.md` — 인트로·글꼴·색상 수정 제안 (2026-10-20 적용, Portfolio 타이틀 유지안)
- `design-style.md` — 현재 디자인 기준: 색상·글꼴·간격·레이아웃 규칙, 체크리스트 (수정 전 반드시 확인)
- `포트폴리오_기획서_기능정의서_수정사항2.md` — 기획·기능 기준 문서 (가장 최신)
- `포트폴리오  디자인 계획서 수정.pdf` — 디자인 계획서 원본
- `와이어프레임2.png` — 메인 페이지 와이어프레임
- `portfolio-plan.html`, `features.html` — 기획서·기능정의서 웹문서
- `img/` — 사진 폴더 (`visual.jpg`, `profile.jpg`, `project-1.jpg`, `project-2.jpg`, `project-3.jpg`)
- `templates-index.html`, `style-a~d-*.html/.md` — 처음 비교했던 스타일 4종 (참고용, 현재 기준 아님)

## 규칙

- 사진은 `./img/파일명` 상대경로로 참조합니다. 사진을 바꿀 때는 이 폴더 안 파일을 같은 이름으로 덮어씁니다.
- 글꼴은 두 가지만 사용합니다: 로고·타이틀 코모란트 가라몬드(Cormorant Garamond, 600 · Google Fonts `<link>`), 한글·본문 에스코어드림(Escoredream, 400·500, 선언 문구 `.statement-text`만 600). (2026-11-05 영도에서 변경, 600은 2026-12-10 추가)
- 색상은 팔레트만 사용합니다: 배경 `#F7F7F4` · 포인트 `#2F5D50` · 연한 세이지 `#E4E8E1` · 주요 글자 `#1F2623` · 보조 글자 `#55605B` · 세이지 `#B9CDBF`. (2026-12-01 세이지 그린 팔레트로 변경, CSS 변수는 `--bg`·`--primary`·`--surface`·`--ink`·`--ink-soft`·`--accent`·`--line`)
- 간격은 10px 단위, 모서리는 8px 기본(필요 시 4px 단위)입니다.
- 한글 줄바꿈 시 단어 중간이 잘리지 않도록 `word-break: keep-all`을 유지합니다.
- 메뉴는 PC·태블릿·모바일 모두 햄버거 아이콘 방식입니다.
- 버튼은 모바일 기준으로 먼저 설계하고 PC·태블릿에서 크기를 조절합니다.

## 다음 작업

`design-style.md`의 "아직 체크 안 된 것"과 "내용 중 사용자가 직접 바꿔야 할 것" 항목부터 진행합니다. 이후 프로젝트 상세 페이지를 만듭니다(기획서 4.7). 헤더·메뉴·푸터 코드는 `index.html`·`projects.html`·`notes.html`·`note.html`·`work.html`에 똑같이 들어 있으니 한쪽을 고치면 나머지도 함께 고칩니다.

## 디자인 방향

- 방향: 미니멀 · 큰 타이포그래피 · 좌측 제목 + 우측 콘텐츠 (기존 스타일 C 카드형에서 변경)
- 참고 문서: design-style.md (색상·글꼴·레이아웃 규칙 요약본)
- 참고 코드: index.html — 화면을 만들거나 고칠 때 design-style.md뿐 아니라 이 파일도 직접 열어서 실제 코드를 참고할 것
- 참고 사이트: insplanet(구조·레이아웃·인트로), studiokyle(미니멀 분위기·전체 작업물 목록)
- 인트로 문구: `Portfolio` / `정재은 JEONG JAEEUN` / `배운 것을 나만의 시선으로 풀어내는 디자이너 정재은입니다.` / `Designing ideas into experiences.` / `UI/UX · WEB · AI VISUAL`
- 핵심 연출: 섹션 제목(Who am I·Works·Notes·Contact)이 크게 나타났다가 스크롤에 따라 작아지며 왼쪽 위에 고정되고, 섹션이 끝나면 함께 올라감

## 지켜야 할 것

- design-style.md의 "수정 시 지켜야 할 것" 항목을 그대로 유지
