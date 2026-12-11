(function(){
  const root = document.documentElement;
  // 섹션 제목 연출(.motion): 움직임을 허용하면 모든 화면 (모바일·아이패드 세로는 한 줄 배치 + 위쪽에 제목 고정)
  const motionMQ = matchMedia('(prefers-reduced-motion: no-preference)');
  // 멈춤·화면 전환 연출(.stacks): PC·태블릿 가로만 (모바일·아이패드 세로처럼 좁은 화면은 없음)
  const wideMQ = matchMedia('(min-width:768px)');
  const tabletPortraitMQ = matchMedia('(min-width:768px) and (max-width:1023px) and (orientation:portrait)');

  /* ---- 인트로 글자 나누기 ---- */
  const h1 = document.querySelector('.intro-title h1');
  h1.innerHTML = [...h1.textContent].map((c,i)=>`<span class="ch" aria-hidden="true" style="--i:${i}">${c}</span>`).join('');

  /* ---- 선언 문구: 영어가 나타났다가, 스크롤하면 같은 자리에서 한글로 바뀜 ---- */
  const statement = document.querySelector('.statement');
  if(statement && 'IntersectionObserver' in window){ // 동작 줄이기 설정이면 CSS에서 움직임 없이 바로 바뀜
    root.classList.add('swap');
    new IntersectionObserver((entries, io)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ statement.classList.add('is-in'); io.disconnect(); } });
    }, {threshold:.2}).observe(statement);
    let swapTick = false;
    const swapUpdate = ()=>{
      swapTick = false;
      const r = statement.getBoundingClientRect();
      const p = -r.top / Math.max(1, r.height - innerHeight); // 0: 섹션 시작 ~ 1: 섹션 끝
      statement.classList.toggle('is-ko', p > .4);
    };
    addEventListener('scroll', ()=>{ if(!swapTick){ swapTick = true; requestAnimationFrame(swapUpdate); } }, {passive:true});
    swapUpdate();
  }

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

  /* ---- 섹션 제목: 크게 → 작아지며 고정 ---- */
  const pins = [...document.querySelectorAll('.pin')];
  let metrics = [];

  function measure(){
    const vh = innerHeight;
    const pinTop = parseFloat(getComputedStyle(root).getPropertyValue('--pin-top'));
    // 잠시 멈춤 위치: 기본은 제목과 같은 높이, 내용이 화면보다 길면 아랫부분까지 다 보이는 위치
    document.querySelectorAll('.hold-inner').forEach(el=>{
      el.style.setProperty('--hold-top', Math.min(pinTop, vh - el.offsetHeight) + 'px');
    });
    const big = Math.min(160, Math.max(80, innerWidth * 0.11));
    root.style.setProperty('--title-big', big + 'px'); // 제목은 큰 크기로 그리고 scale()로 줄임 → 흐림 없음
    metrics = pins.map(sec=>{
      const title = sec.querySelector('.pin-title');
      const small = parseFloat(getComputedStyle(title).getPropertyValue('--title-sm')) || 60; // @property를 모르는 브라우저는 60px
      const h = title.offsetHeight; // 큰 크기 기준 높이
      return { sec, title, h,
        follow: [...sec.querySelectorAll('.pin-follow')], // 우측 콘텐츠와 함께 올라오다 멈추는 요소 (Who am I 프로필 사진)
        firstBlock: sec.querySelector('.pin-body .block'), // 기준: 우측 첫 번째 콘텐츠 블록
        S: small / big, // 다 줄어들었을 때의 배율 (1보다 작음)
        hold: vh * parseFloat(getComputedStyle(root).getPropertyValue('--hold')) / 100, // CSS --hold(vh)만큼 제목이 크게 머문 뒤 작아짐 (모바일은 더 짧게)
        dist: vh - pinTop - 40,
        startY: vh/2 - pinTop - h/2 };
    });
  }

  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; // 천천히 시작 → 천천히 멈춤
  function update(){
    if(!root.classList.contains('motion')) return;
    metrics.forEach(m=>{
      const top = m.sec.getBoundingClientRect().top;
      const p = ease(Math.min(1, Math.max(0, (-top - m.hold) / m.dist)));
      const s = 1 + (m.S - 1) * p;
      const ty = m.startY * (1 - p);
      m.title.style.transform = `translateY(${ty}px) scale(${s})`;
      // 처음엔 화면 아래에 숨어 있다가, 우측 첫 블록과 같은 높이로 함께 올라오고 제자리에 닿으면 멈춤
      if(m.firstBlock) m.follow.forEach(el=>{
        const prev = parseFloat(el.dataset.fy || 0);
        const base = el.getBoundingClientRect().top - prev; // 이동 전 원래 위치
        const fy = Math.max(0, m.firstBlock.getBoundingClientRect().top - base);
        el.dataset.fy = fy;
        el.style.transform = `translateY(${fy}px)`;
      });
      m.sec.style.setProperty('--p', p.toFixed(3));
      // 아래에서 올라오는 동안 0 → 1: 섹션 윗변이 화면 맨 아래일 때 0, 맨 위(제목이 중앙에 자리 잡음)일 때 1
      const q = Math.min(1, Math.max(0, 1 - top / innerHeight));
      m.sec.style.setProperty('--q', q.toFixed(3));
    });
    // 화면 전환: 다음 화면이 올라오는 만큼 앞 화면이 흐려지며 살짝 작아짐 (Who am I: About → Skill, Works: 작업물 → 다음 작업물, Notes: 목록 한 화면)
    if(root.classList.contains('stacks')) document.querySelectorAll('.stack').forEach(st=>{
      const screens = [...st.children].filter(el=>el.classList.contains('hold-inner'));
      screens.slice(0, -1).forEach((front, i)=>{
        const next = screens[i + 1];
        const stop = parseFloat(next.style.getPropertyValue('--hold-top')) || 0;
        const k = Math.min(1, Math.max(0, (next.getBoundingClientRect().top - stop) / (innerHeight - stop))); // 1: 아직 아래, 0: 다 덮음
        front.style.opacity = (0.15 + 0.85 * k).toFixed(3);
        front.style.transform = `scale(${(0.95 + 0.05 * k).toFixed(4)})`;
      });
    });
  }

  function applyMode(){
    root.classList.toggle('motion', motionMQ.matches);
    root.classList.toggle('stacks', motionMQ.matches && wideMQ.matches && !tabletPortraitMQ.matches);
    if(!root.classList.contains('stacks')) document.querySelectorAll('.hold-inner').forEach(el=>{ el.style.removeProperty('--hold-top'); el.style.opacity=''; el.style.transform=''; });
    if(motionMQ.matches){ measure(); update(); }
    else pins.forEach(sec=>{
      sec.querySelector('.pin-title').style.transform='';
      sec.querySelectorAll('.pin-follow').forEach(el=>{ el.style.transform=''; delete el.dataset.fy; });
      sec.style.removeProperty('--p');
      sec.style.removeProperty('--q');
      sec.querySelectorAll('.hold-inner').forEach(el=>{ el.style.removeProperty('--hold-top'); el.style.opacity=''; el.style.transform=''; });
    });
  }

  /* ---- 헤더 배경: 바로 아래 섹션의 배경색을 따라감 (이미지 푸터 위에서는 투명) ---- */
  const header = document.querySelector('.site-header');
  const bgAreas = [...document.querySelectorAll('main > section, .site-footer')];
  const pageBg = getComputedStyle(document.body).backgroundColor;
  function headerBg(){
    const y = header.offsetHeight;
    const area = bgAreas.find(el=>{ const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    let bg = 'transparent';
    // 인트로·푸터 위에서는 투명 유지 (인트로 배경 움직임이 헤더에 가려지지 않도록)
    if(area && !area.classList.contains('site-footer') && !area.classList.contains('intro')){
      const c = getComputedStyle(area).backgroundColor;
      bg = (c === 'rgba(0, 0, 0, 0)' || c === 'transparent') ? pageBg : c;
    }
    header.style.backgroundColor = bg;
  }
  headerBg();

  let ticking = false;
  addEventListener('scroll', ()=>{
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(()=>{ update(); headerBg(); ticking = false; });
  }, {passive:true});
  addEventListener('resize', ()=>{ if(root.classList.contains('motion')){ measure(); update(); } headerBg(); });
  motionMQ.addEventListener('change', applyMode);
  tabletPortraitMQ.addEventListener('change', applyMode);
  wideMQ.addEventListener('change', applyMode);
  document.fonts && document.fonts.ready.then(()=>{ if(root.classList.contains('motion')){ measure(); update(); } });
  applyMode();

  /* ---- Notes 게시판 (Supabase notes 테이블) ----
     글은 Supabase Table Editor에서 추가합니다. is_published를 true로 해야 보입니다.
     연결 정보는 js/supabase.js에 있습니다. */
  const MAX_NOTES = 5; // 메인에 보여줄 최대 글 수
  const escHTML = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function renderNotes(list){
    const ul = document.getElementById('note-list');
    ul.innerHTML = list.slice(0, MAX_NOTES).map(n => `
      <li class="note"><a href="${escHTML(n.url || '#notes')}">
        <div class="note-side"><span class="note-date">${escHTML(n.date)}</span><span class="note-cat">${escHTML(n.cat)}</span></div>
        <div><h3>${escHTML(n.title)}</h3>${n.excerpt ? `<p>${escHTML(n.excerpt)}</p>` : ''}</div>
      </a></li>`).join('');
    document.getElementById('notes-empty').hidden = list.length > 0;
    if(root.classList.contains('motion')){ measure(); update(); }
  }
  async function loadNotes(){
    try{
      const rows = await fetchNotes({
        select: 'id,title,category,excerpt,published_at',
        order: 'published_at.desc,id.desc',
        limit: MAX_NOTES
      });
      renderNotes(rows.map(r => ({
        date: r.published_at.replaceAll('-', '.'),
        cat: r.category,
        title: r.title,
        excerpt: r.excerpt,
        url: `./note.html?id=${r.id}`
      })));
    }catch(err){
      console.error('Notes 불러오기 실패:', err);
      document.getElementById('notes-empty').textContent = '글을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
      renderNotes([]);
    }
  }
  loadNotes();

  /* ---- Works 대표 작업 (Supabase projects 테이블) ----
     is_published와 is_featured를 모두 true로 해야 보입니다. */
  const MAX_PROJECTS = 4; // 메인에 보여줄 최대 작업 수
  function projectHTML(p, i){
    const img = `<img src="${escHTML(p.image_url)}" alt="${escHTML(p.title)} 대표 이미지">`;
    const url = `./work.html?id=${escHTML(p.id)}`;
    const desc = p.description || p.summary;
    return `
      <article class="project hold-inner">
        <h3><span class="no">${String(i + 1).padStart(2, '0')}</span>${escHTML(p.title)}</h3>
        <a href="${url}" class="p-img" aria-label="${escHTML(p.title)} 자세히 보기">${img}</a>
        ${desc ? `<p>${escHTML(desc)}</p>` : ''}
        <div class="p-foot">
          <ul class="tags">${p.tags.map(t => `<li>${escHTML(t)}</li>`).join('')}</ul>
          <a href="${url}" class="more-link">자세히 보기</a>
        </div>
      </article>`;
  }
  async function loadProjects(){
    const empty = document.getElementById('works-empty');
    try{
      const rows = await fetchProjects({
        select: 'id,title,summary,description,tags,image_url',
        is_featured: 'eq.true',
        limit: MAX_PROJECTS
      });
      document.getElementById('project-list').innerHTML = rows.map(projectHTML).join('');
      empty.textContent = '작업물을 준비하고 있습니다.';
      empty.hidden = rows.length > 0;
      // 지난 프로젝트 더보기를 마지막 작업물 화면 안으로 → 마지막 작업물이 멈춰 있는 동안 함께 보임
      const last = document.querySelector('#project-list .project:last-child');
      if(last) last.appendChild(document.querySelector('.works-more'));
    }catch(err){
      console.error('Works 불러오기 실패:', err);
      empty.textContent = '작업물을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    }
    if(root.classList.contains('motion')){ measure(); update(); }
    headerBg();
  }
  loadProjects();

  /* ---- Skill & Tool 카드: 호버(모바일은 누름)해도 박스 크기 그대로 ----
     내용이 바뀌면 제목 줄이 합쳐져 짧아지므로, 평소 상태의 높이를 재서 최소 높이로 고정
     (호버 중에 재면 이미 줄어든 높이가 잡히므로, 잴 때는 호버 모양을 잠시 끔) */
  const skillCards = [...document.querySelectorAll('.skill')];
  function lockSkillHeights(){
    const skills = document.querySelector('.skills');
    if(!skills) return;
    skills.classList.add('measuring');
    skillCards.forEach(c=>{ c.style.minHeight = ''; });
    const hs = skillCards.map(c=>c.offsetHeight);
    skillCards.forEach((c, i)=>{ c.style.minHeight = hs[i] + 'px'; });
    skills.classList.remove('measuring');
  }
  lockSkillHeights();

  /* ---- Skills & Tools 카드 자동 순환: 01 → 02 → 03 → 04 차례로 호버한 모양(.is-active)을 보여줌 ----
     섹션이 화면에 보일 때만 돌고, 카드에 마우스를 올리거나 누르면(포커스) 멈췄다가 벗어나면 이어서 돎
     '동작 줄이기' 설정이면 돌지 않음 */
  const skillsList = document.querySelector('.skills');
  if(skillsList && motionMQ.matches){
    const SKILL_INTERVAL = 2500; // 카드 하나를 보여주는 시간(ms)
    let skillIdx = -1, skillTimer = null, skillInView = false, skillPaused = false;
    const setActive = i => skillCards.forEach((c, k)=>c.classList.toggle('is-active', k === i));
    const step = ()=>{ skillIdx = (skillIdx + 1) % skillCards.length; setActive(skillIdx); };
    const start = ()=>{ if(skillTimer || !skillInView || skillPaused) return; step(); skillTimer = setInterval(step, SKILL_INTERVAL); };
    const stop = ()=>{ clearInterval(skillTimer); skillTimer = null; setActive(-1); };
    // 돌기 시작하는 때: PC·태블릿 가로(.stacks)는 Skills & Tools 화면이 다 올라와 제자리에 고정된 뒤 1초 후,
    // 모바일·아이패드 세로는 카드 목록이 화면 가운데 40% 구간에 들어오고 1초 후. 벗어나면 바로 멈춤
    const SKILL_DELAY = 1000;
    const skillScreen = document.querySelector('.skill-screen');
    let skillDelay = null;
    const skillReady = ()=>{
      if(root.classList.contains('stacks') && skillScreen){
        const stop = parseFloat(skillScreen.style.getPropertyValue('--hold-top'));
        return !isNaN(stop) && Math.abs(skillScreen.getBoundingClientRect().top - stop) < 2; // 고정 위치에 멈춰 있음
      }
      const r = skillsList.getBoundingClientRect();
      return r.top < innerHeight * .7 && r.bottom > innerHeight * .3;
    };
    const checkSkills = ()=>{
      const ready = skillReady();
      if(ready && !skillInView && !skillDelay){
        skillDelay = setTimeout(()=>{ skillDelay = null; skillInView = true; start(); }, SKILL_DELAY);
      }else if(!ready){
        clearTimeout(skillDelay); skillDelay = null;
        if(skillInView){ skillInView = false; stop(); }
      }
    };
    addEventListener('scroll', ()=>requestAnimationFrame(checkSkills), {passive:true});
    addEventListener('resize', checkSkills);
    checkSkills();
    const pause = ()=>{ skillPaused = true; stop(); };
    const resume = ()=>{ if(skillsList.matches(':hover') || skillsList.contains(document.activeElement)) return; skillPaused = false; start(); };
    skillsList.addEventListener('pointerenter', e=>{ if(e.pointerType === 'mouse') pause(); });
    skillsList.addEventListener('pointerleave', e=>{ if(e.pointerType === 'mouse') requestAnimationFrame(resume); });
    skillsList.addEventListener('focusin', pause);
    skillsList.addEventListener('focusout', ()=>requestAnimationFrame(resume));
  }
  addEventListener('resize', lockSkillHeights);
  document.fonts && document.fonts.ready.then(lockSkillHeights);

  /* ---- 문의 폼 ---- */
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const f = id => document.getElementById(id);
  function setErr(input, errId, msg){
    f(errId).textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  const WEB3FORMS_KEY = '12c2e6ce-28d4-4c8c-93e5-bc0044169137';
  const MSG_MAX = 1000;
  const submitBtn = form.querySelector('button[type="submit"]');
  const msgCount = f('msg-count');
  function showStatus(text, isError){
    status.textContent = text;
    status.classList.toggle('is-error', !!isError);
  }
  function updateCount(){
    const msg = f('f-msg');
    if(msg.value.length > MSG_MAX) msg.value = msg.value.slice(0, MSG_MAX);
    msgCount.textContent = `${msg.value.length} / ${MSG_MAX}자`;
  }
  f('f-msg').addEventListener('input', updateCount);
  updateCount();

  let sending = false;
  form.addEventListener('submit', async e=>{
    e.preventDefault();
    if(sending) return;
    // 자동 전송 프로그램이 숨은 체크박스를 체크했으면 보내지 않음
    if(form.elements.botcheck.checked) return;

    const name = f('f-name'), email = f('f-email'), msg = f('f-msg'), agree = f('f-agree');
    const checks = [
      setErr(name, 'e-name', name.value.trim() ? '' : '성함을 입력해주세요.'),
      setErr(email, 'e-email', !email.value.trim() ? '답변 받으실 이메일을 입력해주세요.'
        : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : '이메일 형식을 확인해주세요.'),
      setErr(msg, 'e-msg', msg.value.trim() ? '' : '문의내용을 입력해주세요.'),
      setErr(agree, 'e-agree', agree.checked ? '' : '개인정보 수집에 동의해주세요.')
    ];
    if(!checks.every(Boolean)){
      const reasons = ['e-name','e-email','e-msg','e-agree'].map(id=>f(id).textContent).filter(Boolean);
      showStatus(`보내지 못했습니다: ${reasons.join(' ')}`, true);
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    sending = true;
    const btnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = '보내는 중...';
    showStatus('', false);
    try{
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `포트폴리오 문의 — ${name.value.trim()}`,
          name: name.value.trim(),
          email: email.value.trim(),
          message: msg.value.trim()
        })
      });
      const result = await res.json();
      if(result.success === true){
        form.reset();
        updateCount();
        showStatus('메시지를 보냈습니다. 확인 후 답장드릴게요', false);
      }else{
        showStatus(`보내지 못했습니다: ${result.message || '알 수 없는 오류가 발생했습니다.'}`, true);
      }
    }catch(err){
      showStatus('보내지 못했습니다: 네트워크 연결을 확인한 뒤 다시 시도해주세요.', true);
    }finally{
      sending = false;
      submitBtn.disabled = false;
      submitBtn.textContent = btnText;
    }
  });
})();
