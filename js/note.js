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

  /* ---- 글 불러오기: note.html?id=글번호 ---- */
  const $ = id => document.getElementById(id);
  const status = $('note-status');

  async function loadNote(){
    const id = new URLSearchParams(location.search).get('id');
    if(!/^\d+$/.test(id || '')){
      status.textContent = '글을 찾을 수 없습니다.';
      return;
    }
    try{
      const [note] = await fetchNotes({
        select: 'title,category,excerpt,content,published_at',
        id: `eq.${id}`
      });
      if(!note){
        status.textContent = '글을 찾을 수 없습니다.';
        return;
      }
      // 본문 외에는 textContent만 사용, 본문 서식은 rich.js에서 허용한 태그만 표시
      document.title = `${note.title} — 정재은 Portfolio`;
      $('note-cat').textContent = note.category;
      $('note-date').textContent = note.published_at.replaceAll('-', '.');
      $('note-date').dateTime = note.published_at;
      $('note-title').textContent = note.title;
      $('note-excerpt').textContent = note.excerpt || '';
      $('note-excerpt').hidden = !note.excerpt;
      const body = $('note-body');
      const hasContent = renderContent(body, note.content);
      if(!hasContent) body.textContent = '본문을 준비하고 있습니다.';
      body.classList.toggle('is-empty', !hasContent);
      status.hidden = true;
      $('edit-link').href = `./write.html?id=${id}`;
      $('admin').hidden = !hasLogin();
      $('note-view').hidden = false;
      headerBg();
    }catch(err){
      console.error('Note 불러오기 실패:', err);
      status.textContent = '글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    }
  }
  loadNote();
})();
