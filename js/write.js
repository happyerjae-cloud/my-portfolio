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

  document.querySelector('.site-header').style.backgroundColor = 'var(--cream)';

  const $ = id => document.getElementById(id);
  const BUCKET = 'note-images';
  const MAX_SIDE = 1600; // 올리기 전에 긴 변을 이 크기로 줄임
  const area = $('area');

  if(!window.supabase){
    $('boot').textContent = '로그인 도구를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.';
    return;
  }
  const db = window.supabase.createClient(SUPABASE_URL, PUBLISHABLE_KEY);

  let editingId = null;
  let dirty = false;
  let busy = 0; // 업로드 중인 사진 수
  let range = null; // 본문에서 마지막으로 커서가 있던 위치

  function show(name){
    ['boot','login','manage','editor'].forEach(id => $(id).hidden = id !== name);
    scrollTo(0, 0);
  }

  /* ---- 로그인 ---- */
  $('login').addEventListener('submit', async e=>{
    e.preventDefault();
    $('login-msg').textContent = '로그인 중입니다.';
    const { error } = await db.auth.signInWithPassword({ email: $('l-email').value.trim(), password: $('l-pw').value });
    if(error){ $('login-msg').textContent = '로그인하지 못했습니다. 이메일과 비밀번호를 확인해 주세요.'; return; }
    $('l-pw').value = '';
    $('login-msg').textContent = '';
    openManage();
  });
  $('logout').addEventListener('click', async ()=>{ await db.auth.signOut(); show('login'); });

  /* ---- 글 관리 목록 ---- */
  async function openManage(message){
    dirty = false;
    show('manage');
    $('manage-msg').textContent = '글을 불러오는 중입니다.';
    const { data, error } = await db.from('notes')
      .select('id,title,category,published_at,is_published')
      .order('published_at', { ascending:false }).order('id', { ascending:false });
    if(error){ $('manage-msg').textContent = `글을 불러오지 못했습니다: ${error.message}`; return; }
    $('manage-msg').textContent = message || (data.length ? '' : '아직 작성된 글이 없습니다.');

    $('rows').replaceChildren(...data.map(n=>{
      const li = document.createElement('li');
      const info = document.createElement('div');
      const meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = `${n.published_at.replaceAll('-', '.')} · ${n.category} · ${n.is_published ? '공개' : '임시저장'}`;
      const title = document.createElement('h3');
      title.textContent = n.title;
      info.append(meta, title);
      const actions = document.createElement('div');
      actions.className = 'bar-actions';
      [['수정', ()=> openEditor(n.id)], ['삭제', ()=> removeNote(n)]].forEach(([label, fn])=>{
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn-sub'; b.textContent = label;
        b.setAttribute('aria-label', `${n.title} ${label}`);
        b.addEventListener('click', fn);
        actions.append(b);
      });
      li.append(info, actions);
      return li;
    }));

    $('cats').replaceChildren(...[...new Set(['회고','정리','작업기', ...data.map(n => n.category)])].map(c => new Option(c)));
  }

  async function removeNote(n){
    if(!confirm(`'${n.title}' 글을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    const { data, error } = await db.from('notes').delete().eq('id', n.id).select('content');
    // 권한이 없으면 오류 없이 0건이 반환됨
    if(error || !data.length){ $('manage-msg').textContent = '삭제하지 못했습니다. 쓰기 권한 설정을 확인해 주세요.'; return; }

    // 글에 있던 사진도 저장소에서 삭제
    const prefix = db.storage.from(BUCKET).getPublicUrl('').data.publicUrl;
    const files = [...parseRich(data[0].content || '').querySelectorAll('img')]
      .map(img => img.getAttribute('src'))
      .filter(src => src.startsWith(prefix))
      .map(src => src.slice(prefix.length));
    if(files.length) await db.storage.from(BUCKET).remove(files);
    openManage('삭제했습니다.');
  }

  /* ---- 편집 화면 ---- */
  function today(){
    const d = new Date();
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function paragraph(){
    const p = document.createElement('p');
    p.append(document.createElement('br'));
    return p;
  }

  async function openEditor(id){
    let note = { title:'', category:'', excerpt:'', content:'', published_at: today(), is_published:false };
    if(id){
      const { data, error } = await db.from('notes').select('*').eq('id', id).single();
      if(error){ $('manage-msg').textContent = `글을 불러오지 못했습니다: ${error.message}`; return; }
      note = data;
    }
    editingId = id || null;
    $('editor-title').textContent = id ? '글 수정' : '새 글';
    $('w-title').value = note.title;
    $('w-cat').value = note.category;
    $('w-date').value = note.published_at;
    $('w-excerpt').value = note.excerpt || '';
    $('w-public').checked = note.is_published;
    $('editor-msg').textContent = '';

    const content = (note.content || '').trim();
    if(content.startsWith(RICH_MARK)) area.replaceChildren(parseRich(content.slice(RICH_MARK.length)));
    else area.replaceChildren(...(content ? content.split(/\r?\n/) : ['']).map(line=>{
      const p = paragraph();
      if(line) p.textContent = line;
      return p;
    }));
    range = null;
    pick(null);
    openPanel(false);
    dirty = false;
    show('editor');
  }

  $('new').addEventListener('click', ()=> openEditor());
  $('cancel').addEventListener('click', ()=>{
    if(dirty && !confirm('저장하지 않은 내용이 있습니다. 목록으로 나갈까요?')) return;
    openManage();
  });
  $('editor').addEventListener('input', ()=> dirty = true);
  addEventListener('beforeunload', e=>{ if(dirty) e.preventDefault(); });

  /* ---- 서식 ---- */
  document.execCommand('defaultParagraphSeparator', false, 'p');
  document.addEventListener('selectionchange', ()=>{
    const sel = getSelection();
    if(sel.rangeCount && area.contains(sel.anchorNode)) range = sel.getRangeAt(0).cloneRange();
  });
  document.querySelector('.toolbar').addEventListener('mousedown', e=>{
    if(e.target.type !== 'range') e.preventDefault(); // 선택 영역 유지 (크기 막대는 끌 수 있어야 함)
  });
  document.querySelectorAll('.toolbar [data-block], .toolbar [data-cmd]').forEach(b=>{
    b.addEventListener('click', ()=>{
      area.focus();
      if(range){ const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); }
      if(b.dataset.block) document.execCommand('formatBlock', false, b.dataset.block);
      else document.execCommand(b.dataset.cmd);
      dirty = true;
    });
  });

  /* ---- 사진 크기 조절·삭제: 본문의 사진을 누르면 도구가 나타남 ---- */
  let picked = null;
  function pick(img){
    if(picked) picked.classList.remove('picked');
    picked = img;
    $('img-tools').hidden = !img;
    if(!img) return;
    img.classList.add('picked');
    showSize(parseInt(img.style.width, 10) || 100);
    showLayout();
  }
  // 정렬·자르기 버튼의 선택 상태와 위치 막대 표시
  function showLayout(){
    const { align = '', crop = '' } = picked.dataset;
    document.querySelectorAll('[data-set-align]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setAlign === align));
    document.querySelectorAll('[data-set-crop]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setCrop === crop));
    $('img-pos-row').hidden = !crop;
    const pos = parseInt(picked.style.objectPosition, 10);
    $('img-pos').value = Number.isNaN(pos) ? 50 : pos;
  }
  function setData(name, value){
    if(!picked) return;
    if(value) picked.dataset[name] = value;
    else delete picked.dataset[name];
    if(name === 'crop' && !value) picked.style.objectPosition = '';
    showLayout();
    dirty = true;
  }
  function showSize(size){
    $('img-size').value = size;
    $('img-size-out').textContent = `${size}%`;
  }
  function resize(size){
    if(!picked) return;
    picked.style.width = size < 100 ? `${size}%` : '';
    showSize(size);
    dirty = true;
  }
  // 사진 도구는 접힌 상태가 기본, 필요할 때만 펼침
  function openPanel(open){
    $('img-panel').hidden = !open;
    $('img-toggle').setAttribute('aria-expanded', open);
    $('img-toggle').textContent = open ? '사진 도구 접기 ▴' : '사진 도구 펼치기 ▾';
  }
  $('img-toggle').addEventListener('click', ()=> openPanel($('img-panel').hidden));
  area.addEventListener('click', e=> pick(e.target.tagName === 'IMG' ? e.target : null));
  area.addEventListener('input', ()=>{ if(picked) pick(null); });
  $('img-size').addEventListener('input', e=> resize(Number(e.target.value)));
  document.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', ()=> resize(Number(b.dataset.size))));
  document.querySelectorAll('[data-set-align]').forEach(b => b.addEventListener('click', ()=> setData('align', b.dataset.setAlign)));
  document.querySelectorAll('[data-set-crop]').forEach(b => b.addEventListener('click', ()=> setData('crop', b.dataset.setCrop)));
  $('img-pos').addEventListener('input', e=>{
    if(!picked) return;
    picked.style.objectPosition = `${e.target.value}% ${e.target.value}%`;
    dirty = true;
  });
  $('img-remove').addEventListener('click', ()=>{
    const holder = picked.parentNode;
    picked.remove();
    if(holder !== area && !holder.textContent.trim() && !holder.querySelector('img')) holder.replaceWith(paragraph());
    range = null;
    pick(null);
    dirty = true;
  });

  /* ---- 사진 ---- */
  async function shrink(file){
    if(file.type === 'image/gif') return file; // 움직이는 이미지는 그대로
    const bmp = await createImageBitmap(file);
    const ratio = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * ratio);
    canvas.height = Math.round(bmp.height * ratio);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return new Promise((ok, fail)=> canvas.toBlob(b => b ? ok(b) : fail(new Error('이미지 변환 실패')), 'image/webp', .85));
  }

  async function upload(file){
    const blob = await shrink(file);
    const ext = blob.type.split('/')[1].replace('jpeg', 'jpg');
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await db.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl:'31536000' });
    if(error) throw error;
    return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  // 커서가 있는 문단(본문 바로 아래 요소) 찾기
  function currentBlock(){
    if(!range || !area.contains(range.startContainer)) return null;
    let node = range.startContainer;
    if(node === area) return area.childNodes[range.startOffset - 1] || area.firstChild;
    while(node.parentNode !== area) node = node.parentNode;
    return node;
  }

  function insertImage(url){
    const holder = document.createElement('p');
    const img = document.createElement('img');
    img.src = url; img.alt = '';
    holder.append(img);
    const block = currentBlock();
    if(!block) area.append(holder);
    else {
      block.after(holder);
      if(!block.textContent.trim() && !(block.querySelector && block.querySelector('img'))) block.remove();
    }
    // 사진 아래 빈 줄로 커서 이동 → 이어서 글 쓰기
    let next = holder.nextSibling;
    if(!next || next.textContent.trim() || (next.querySelector && next.querySelector('img'))){
      next = paragraph();
      holder.after(next);
    }
    range = document.createRange();
    range.setStart(next, 0);
    range.collapse(true);
    const sel = getSelection();
    area.focus({ preventScroll:true });
    sel.removeAllRanges();
    sel.addRange(range);
    dirty = true;
  }

  async function addImages(files){
    const images = [...files].filter(f => f.type.startsWith('image/'));
    if(!images.length) return;
    busy += images.length;
    $('save').disabled = true;
    let failed = '';
    for(const file of images){
      $('editor-msg').textContent = `사진을 올리는 중입니다. (남은 사진 ${busy}장)`;
      try{ insertImage(await upload(file)); }
      catch(err){ console.error('사진 업로드 실패:', err); failed = `${file.name}: ${err.message}`; }
      busy--;
    }
    $('save').disabled = busy > 0;
    $('editor-msg').textContent = failed ? `올리지 못한 사진이 있습니다. ${failed}` : '';
  }

  $('photo').addEventListener('click', ()=> $('file').click());
  $('file').addEventListener('change', e=>{ addImages(e.target.files); e.target.value = ''; });
  area.addEventListener('paste', e=>{
    e.preventDefault();
    if(e.clipboardData.files.length) addImages(e.clipboardData.files);
    else document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); // 서식 없이 붙여넣기
  });
  area.addEventListener('dragover', e=> e.preventDefault());
  area.addEventListener('drop', e=>{
    e.preventDefault();
    const at = document.caretRangeFromPoint && document.caretRangeFromPoint(e.clientX, e.clientY);
    if(at && area.contains(at.startContainer)) range = at;
    addImages(e.dataTransfer.files);
  });

  /* ---- 저장 ---- */
  $('editor').addEventListener('submit', async e=>{
    e.preventDefault();
    if(busy) return;
    const title = $('w-title').value.trim();
    const category = $('w-cat').value.trim();
    const published_at = $('w-date').value;
    if(!title || !category || !published_at){ $('editor-msg').textContent = '제목, 분류, 날짜를 입력해 주세요.'; return; }

    const box = document.createElement('div');
    box.append(cleanNodes(area));
    const empty = !box.textContent.trim() && !box.querySelector('img');
    const row = {
      title, category, published_at,
      excerpt: $('w-excerpt').value.trim() || null,
      content: empty ? null : RICH_MARK + box.innerHTML,
      is_published: $('w-public').checked
    };

    $('save').disabled = true;
    $('editor-msg').textContent = '저장 중입니다.';
    const query = editingId ? db.from('notes').update(row).eq('id', editingId) : db.from('notes').insert(row);
    const { data, error } = await query.select('id');
    $('save').disabled = false;
    if(error || !data.length){
      $('editor-msg').textContent = `저장하지 못했습니다. ${error ? error.message : '쓰기 권한 설정을 확인해 주세요.'}`;
      return;
    }
    openManage(row.is_published ? '저장하고 공개했습니다.' : '임시저장했습니다.');
  });

  db.auth.getSession().then(async ({ data })=>{
    if(!data.session){ show('login'); return; }
    await openManage();
    const id = new URLSearchParams(location.search).get('id');
    if(/^\d+$/.test(id || '')) openEditor(Number(id));
  });
})();
