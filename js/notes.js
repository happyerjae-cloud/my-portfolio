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

  /* ---- 헤더 배경: 스크롤하면 본문과 겹치지 않게 크림색, 이미지 푸터 위에서는 투명 ---- */
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.site-footer');
  function headerBg(){
    const onFooter = footer.getBoundingClientRect().top <= header.offsetHeight;
    header.style.backgroundColor = onFooter ? 'transparent' : 'var(--cream)';
  }
  addEventListener('scroll', headerBg, {passive:true});
  addEventListener('resize', headerBg);
  headerBg();

  /* ---- 목록 ---- */
  const STEP = 6; // 처음 6개, 이후 6개씩
  const STORE = 'notes-list-state';
  const $ = id => document.getElementById(id);
  const list = $('note-list'), filterEl = $('filter'), empty = $('empty');
  const moreWrap = $('load-more'), moreBtn = $('more-btn');
  const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // 상세에서 돌아왔을 때 필터·수량·스크롤 복원
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(STORE)); sessionStorage.removeItem(STORE); } catch(e){}

  let notes = [];
  let cat = (saved && saved.cat) || 'ALL';
  let shown = (saved && saved.shown) || STEP;

  const items = () => cat === 'ALL' ? notes : notes.filter(n => n.category === cat);

  function item(n){
    return `<li class="note"><a href="./note.html?id=${esc(n.id)}">
      <span class="note-date">${esc(n.published_at.replaceAll('-', '.'))}</span>
      <div><span class="note-cat">${esc(n.category)}</span><h2>${esc(n.title)}</h2>${n.excerpt ? `<p>${esc(n.excerpt)}</p>` : ''}</div>
    </a></li>`;
  }

  function render(){
    filterEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    const rows = items();
    list.innerHTML = rows.slice(0, shown).map(item).join('');
    empty.textContent = '아직 작성된 글이 없습니다.';
    empty.hidden = rows.length > 0;
    const rest = rows.length - shown;
    moreWrap.hidden = rest <= 0;
    if(rest > 0) moreBtn.innerHTML = `글 더 보기 <span aria-hidden="true">+${Math.min(rest, STEP)}</span>`;
    $('list-status').textContent = `${Math.min(shown, rows.length)}개 / 전체 ${rows.length}개 표시 중`;
  }

  // 필터 버튼: 글에 있는 분류로 자동 생성
  function buildFilter(){
    ['ALL', ...new Set(notes.map(n => n.category))].forEach(c=>{
      const count = c === 'ALL' ? notes.length : notes.filter(n => n.category === c).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.cat = c;
      b.innerHTML = `${c === 'ALL' ? '전체' : esc(c)}<span class="n">${count}</span>`;
      b.addEventListener('click', ()=>{
        if(cat === c) return;
        cat = c; shown = STEP;
        render();
      });
      filterEl.appendChild(b);
    });
  }

  moreBtn.addEventListener('click', ()=>{
    const first = shown;
    shown += STEP;
    render();
    const next = list.children[first];
    if(next) next.querySelector('a').focus({preventScroll:true});
  });

  // 상세 페이지로 이동할 때 현재 상태 저장
  list.addEventListener('click', e=>{
    if(!e.target.closest('a')) return;
    try { sessionStorage.setItem(STORE, JSON.stringify({ cat, shown, y: scrollY })); } catch(err){}
  });

  async function loadNotes(){
    try{
      notes = await fetchNotes({
        select: 'id,title,category,excerpt,published_at',
        order: 'published_at.desc,id.desc'
      });
      $('total').textContent = notes.length;
      if(cat !== 'ALL' && !notes.some(n => n.category === cat)) cat = 'ALL';
      buildFilter();
      render();
      headerBg();
      if(saved && typeof saved.y === 'number') requestAnimationFrame(()=> scrollTo(0, saved.y));
    }catch(err){
      console.error('Notes 불러오기 실패:', err);
      empty.textContent = '글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    }
  }
  $('admin').hidden = !hasLogin();
  loadNotes();
})();
