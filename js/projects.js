/* 작업물은 Supabase projects 테이블에서 관리합니다. 연결 정보는 js/supabase.js */
const CATS = ['UI/UX','WEB','BRANDING','AI VISUAL','3D'];
const STEP = 6; // 처음 6개, 이후 6개씩
const STORE = 'projects-list-state';

(function(){
  /* ---- 햄버거 메뉴 ---- */
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  const closeBtn = menu.querySelector('.menu-close');
  function setMenu(open){
    btn.setAttribute('aria-expanded', open);
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if(open) closeBtn.focus(); else btn.focus();
  }
  btn.addEventListener('click', ()=> setMenu(true));
  closeBtn.addEventListener('click', ()=> setMenu(false));
  menu.querySelectorAll('a').forEach(a=> a.addEventListener('click', ()=> setMenu(false)));
  document.addEventListener('keydown', e=>{
    if(e.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
  });

  /* ---- 목록 ---- */
  const grid = document.getElementById('grid');
  const filterEl = document.getElementById('filter');
  const moreWrap = document.getElementById('load-more');
  const moreBtn = document.getElementById('more-btn');
  const empty = document.getElementById('empty');
  const status = document.getElementById('list-status');
  let projects = [];

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // 상세에서 돌아왔을 때 필터·수량·스크롤 복원
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(STORE)); sessionStorage.removeItem(STORE); } catch(e){}
  const urlCat = new URLSearchParams(location.search).get('cat');
  let cat = (saved && saved.cat) || (CATS.includes(urlCat) ? urlCat : 'ALL');
  let shown = (saved && saved.shown) || STEP;

  const items = () => cat === 'ALL' ? projects : projects.filter(p => p.category === cat);

  // 필터 버튼 (개수는 데이터를 불러온 뒤에 셈)
  function buildFilter(){
  ['ALL', ...CATS].forEach(c=>{
    const n = c === 'ALL' ? projects.length : projects.filter(p => p.category === c).length;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.cat = c;
    b.innerHTML = `${c === 'ALL' ? '전체' : esc(c)}<span class="n">${n}</span>`;
    b.addEventListener('click', ()=>{
      if(cat === c) return;
      cat = c; shown = STEP;
      const u = new URL(location.href);
      c === 'ALL' ? u.searchParams.delete('cat') : u.searchParams.set('cat', c);
      history.replaceState(null, '', u);
      render();
    });
    filterEl.appendChild(b);
  });
  }

  function card(p){
    const body = `
      <div class="thumb"><img src="${esc(p.image_url)}" alt="${esc(p.title)} 대표 이미지" loading="lazy"></div>
      <div class="card-meta"><span class="cat">${esc(p.category)}</span><span>${esc(p.year)}</span></div>
      <h2>${esc(p.title)}</h2>
      ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}`;
    return `<li class="card"><a href="./work.html?id=${esc(p.id)}">${body}</a></li>`;
  }

  function render(){
    filterEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    const list = items();
    grid.innerHTML = list.slice(0, shown).map(card).join('');
    empty.textContent = '이 분야의 프로젝트를 준비하고 있습니다.';
    empty.hidden = list.length > 0;
    const rest = list.length - shown;
    moreWrap.hidden = rest <= 0;
    if(rest > 0) moreBtn.innerHTML = `프로젝트 더 보기 <span aria-hidden="true">+${Math.min(rest, STEP)}</span>`;
    status.textContent = `${Math.min(shown, list.length)}개 / 전체 ${list.length}개 표시 중`;
  }

  moreBtn.addEventListener('click', ()=>{
    const first = shown;
    shown += STEP;
    render();
    const next = grid.children[first];
    if(next) next.querySelector('a').focus({preventScroll:true});
  });

  // 상세 페이지로 이동할 때 현재 상태 저장
  grid.addEventListener('click', e=>{
    if(!e.target.closest('a')) return;
    try { sessionStorage.setItem(STORE, JSON.stringify({ cat, shown, y: scrollY })); } catch(err){}
  });

  /* ---- 헤더 배경: 바로 아래 섹션의 배경색을 따라감 (이미지 푸터 위에서는 투명) ---- */
  const header = document.querySelector('.site-header');
  const bgAreas = [...document.querySelectorAll('main > section, .site-footer')];
  const pageBg = getComputedStyle(document.body).backgroundColor;
  function headerBg(){
    const y = header.offsetHeight;
    const area = bgAreas.find(el=>{ const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    let bg = 'transparent';
    if(area && !area.classList.contains('site-footer')){
      const c = getComputedStyle(area).backgroundColor;
      bg = (c === 'rgba(0, 0, 0, 0)' || c === 'transparent') ? pageBg : c;
    }
    header.style.backgroundColor = bg;
  }
  let ticking = false;
  addEventListener('scroll', ()=>{
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(()=>{ headerBg(); ticking = false; });
  }, {passive:true});
  addEventListener('resize', headerBg);

  document.getElementById('admin').hidden = !hasLogin();
  async function load(){
    try{
      projects = await fetchProjects({ select: 'id,title,category,year,summary,image_url' });
      document.getElementById('total').textContent = projects.length;
      buildFilter();
      render();
      headerBg();
      if(saved && typeof saved.y === 'number') requestAnimationFrame(()=> scrollTo(0, saved.y));
    }catch(err){
      console.error('Works 불러오기 실패:', err);
      empty.textContent = '작업물을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
      empty.hidden = false;
    }
  }
  headerBg();
  load();
})();
