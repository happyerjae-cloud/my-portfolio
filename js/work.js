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

  /* ---- 헤더 배경: 스크롤하면 본문과 겹치지 않게 배경색, 이미지 푸터 위에서는 투명 ---- */
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.site-footer');
  function headerBg(){
    const onFooter = footer.getBoundingClientRect().top <= header.offsetHeight;
    header.style.backgroundColor = onFooter ? 'transparent' : 'var(--bg)';
  }
  addEventListener('scroll', headerBg, {passive:true});
  addEventListener('resize', headerBg);
  headerBg();

  /* ---- 작업물 불러오기: work.html?id=번호 ---- */
  const $ = id => document.getElementById(id);
  const status = $('work-status');

  // 유튜브·비메오 주소면 재생기 주소를 반환, 아니면 null
  function embedUrl(url){
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    const parts = url.pathname.split('/').filter(Boolean);
    if(host === 'youtu.be' || host === 'youtube.com'){
      const id = host === 'youtu.be' ? parts[0]
        : ['shorts','embed','live'].includes(parts[0]) ? parts[1] : url.searchParams.get('v');
      return /^[\w-]{11}$/.test(id || '') ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if(host === 'vimeo.com' && /^\d+$/.test(parts[0] || '')){
      const hash = /^[0-9a-f]+$/.test(parts[1] || '') ? `?h=${parts[1]}` : ''; // 일부 공개 영상
      return `https://player.vimeo.com/video/${parts[0]}${hash}`;
    }
    return null;
  }

  function video(value, title, i){
    let url;
    try{ url = new URL(value); }catch(e){ return null; }
    if(url.protocol !== 'https:') return null;
    const src = embedUrl(url);
    if(!src){
      const a = document.createElement('a');
      a.className = 'btn';
      a.href = url.href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = '영상 보기';
      return a;
    }
    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = `${title} 영상 ${i + 1}`;
    frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.loading = 'lazy';
    return frame;
  }

  async function loadWork(){
    const id = new URLSearchParams(location.search).get('id');
    if(!/^\d+$/.test(id || '')){
      status.textContent = '작업물을 찾을 수 없습니다.';
      return;
    }
    try{
      const [work] = await fetchProjects({ select: '*', id: `eq.${id}` });
      if(!work){
        status.textContent = '작업물을 찾을 수 없습니다.';
        return;
      }
      document.title = `${work.title} — 정재은 Portfolio`;
      $('work-cat').textContent = work.category;
      $('work-year').textContent = work.year;
      $('work-title').textContent = work.title;
      const desc = work.description || work.summary;
      $('work-desc').textContent = desc || '';
      $('work-desc').hidden = !desc;
      $('work-videos').replaceChildren(...(work.video_urls || []).map((v, i) => video(v, work.title, i)).filter(Boolean));
      const body = $('work-body');
      body.hidden = !renderContent(body, work.content);
      $('work-tags').replaceChildren(...(work.tags || []).map(t=>{
        const li = document.createElement('li');
        li.textContent = t;
        return li;
      }));
      if(/^https?:\/\//.test(work.url || '')){
        $('site-link').href = work.url;
        $('work-site').hidden = false;
      }
      status.hidden = true;
      $('edit-link').href = `./write.html?type=works&id=${id}`;
      $('admin').hidden = !hasLogin();
      $('work-view').hidden = false;
      headerBg();
    }catch(err){
      console.error('Work 불러오기 실패:', err);
      status.textContent = '작업물을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    }
  }
  loadWork();
})();
