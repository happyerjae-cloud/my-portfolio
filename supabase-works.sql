-- 기존 Works 9개를 projects 테이블에 넣기
-- Supabase SQL Editor에 전체를 붙여넣고 Run. 테이블이 비어 있지 않으면 아무것도 넣지 않습니다.
insert into public.projects
  (title, category, year, summary, description, tags, image_url, is_featured, sort_order, is_published)
select * from (values
  ('카페 브랜드 아이덴티티', 'BRANDING', 2026, '동네 로스터리 카페의 로고, 컬러, 패키지, 메뉴판까지 하나의 톤으로 정리한 브랜딩 프로젝트',
   '동네 로스터리 카페의 로고, 컬러, 패키지, 메뉴판까지 하나의 톤으로 정리한 브랜딩 프로젝트입니다. 따뜻하고 편안한 공간의 인상을 그래픽으로 옮겼습니다.',
   array['BRANDING', 'GRAPHIC', 'PACKAGE', 'AI VISUAL'], './img/project-1.jpg', true, 10, true),
  ('모바일 주문 앱 UI', 'UI/UX', 2026, '매장 대기 없이 미리 주문하고 픽업하는 흐름을 설계한 모바일 앱',
   '매장 대기 없이 미리 주문하고 픽업하는 흐름을 설계했습니다. 메뉴 탐색부터 결제까지 단계를 줄이는 데 집중했습니다.',
   array['UI/UX', 'MOBILE', 'PROTOTYPE'], './img/project-2.jpg', true, 20, true),
  ('브랜드 웹사이트 리뉴얼', 'WEB', 2025, '오래된 홈페이지를 반응형으로 다시 설계하고 직접 퍼블리싱',
   '오래된 홈페이지를 반응형으로 다시 설계하고 직접 퍼블리싱했습니다. 3D 비주얼로 메인 화면의 인상을 새롭게 만들었습니다.',
   array['WEB', 'UI/UX', '3D'], './img/project-3.jpg', true, 30, true),
  ('디저트 패키지 키 비주얼', 'AI VISUAL', 2025, '생성형 AI로 시즌 디저트 패키지의 키 비주얼을 제작',
   null,
   array['AI VISUAL'], './img/project-1.jpg', false, 40, true),
  ('굿즈 3D 목업', '3D', 2025, 'Blender로 브랜드 굿즈의 3D 목업과 제품 이미지를 제작',
   null,
   array['3D'], './img/project-2.jpg', false, 50, true),
  ('예약 서비스 UX 개선', 'UI/UX', 2025, '예약 단계의 이탈 지점을 찾아 화면 흐름을 다시 설계',
   null,
   array['UI/UX'], './img/project-3.jpg', false, 60, true),
  ('베이커리 로고 리디자인', 'BRANDING', 2024, '오래된 베이커리 로고를 현재 매장 분위기에 맞게 정리',
   null,
   array['BRANDING'], './img/project-1.jpg', false, 70, true),
  ('포트폴리오 랜딩 페이지', 'WEB', 2024, 'HTML·CSS로 직접 구현한 개인 랜딩 페이지',
   null,
   array['WEB'], './img/project-2.jpg', false, 80, true),
  ('공간 3D 렌더링', '3D', 2024, '카페 인테리어 시안을 3D로 렌더링해 공간감을 미리 확인',
   null,
   array['3D'], './img/project-3.jpg', false, 90, true)
) as v
where not exists (select 1 from public.projects);
