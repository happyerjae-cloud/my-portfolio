/* 본문 서식 공용 (note.html · write.html)
   편집기로 쓴 글은 content 앞에 RICH_MARK가 붙은 HTML, 그 외(Table Editor에서 직접 쓴 글)는 일반 텍스트 */
const RICH_MARK = '<!--rich-->';

/* 허용한 태그만 새로 만들어 옮김. 속성은 이미지 주소(https)·설명·너비(%)·정렬·자르기만 남김 */
function cleanNodes(source){
  const ALLOWED = { P:'p', DIV:'p', H1:'h3', H2:'h3', H3:'h3', H4:'h3', BLOCKQUOTE:'blockquote', B:'strong', STRONG:'strong', I:'em', EM:'em', BR:'br', IMG:'img' };
  const out = document.createDocumentFragment();
  source.childNodes.forEach(node=>{
    if(node.nodeType === Node.TEXT_NODE){ out.append(node.textContent); return; }
    if(node.nodeType !== Node.ELEMENT_NODE || /^(SCRIPT|STYLE|IFRAME|TEMPLATE)$/i.test(node.tagName)) return;
    let tag = ALLOWED[node.tagName];
    if(tag === 'img'){
      const src = node.getAttribute('src') || '';
      if(!src.startsWith('https://')) return;
      const img = document.createElement('img');
      img.src = src;
      img.alt = node.getAttribute('alt') || '';
      const width = /^(\d{1,3})%$/.exec(node.style.width);
      if(width && +width[1] >= 10 && +width[1] < 100) img.style.width = width[0];
      if(['left','right'].includes(node.dataset.align)) img.dataset.align = node.dataset.align;
      if(['1x1','4x3','16x9','3x4'].includes(node.dataset.crop)){
        img.dataset.crop = node.dataset.crop;
        const pos = /^(\d{1,3})% \1%$/.exec(node.style.objectPosition);
        if(pos && +pos[1] <= 100) img.style.objectPosition = pos[0];
      }
      out.append(img);
      return;
    }
    const children = cleanNodes(node);
    // 문단 안에 문단이 들어가지 않도록, 블록을 품은 div는 껍데기만 벗김
    if(node.tagName === 'DIV' && children.querySelector('p,h3,blockquote')) tag = null;
    if(!tag){ out.append(children); return; }
    const el = document.createElement(tag);
    if(tag !== 'br') el.append(children);
    out.append(el);
  });
  return out;
}

/* HTML 문자열을 실행되지 않는 문서에서 읽어 정리한 조각으로 반환 */
function parseRich(html){
  return cleanNodes(new DOMParser().parseFromString(html, 'text/html').body);
}

/* content를 화면에 표시. 내용이 없으면 false */
function renderContent(target, content){
  const value = (content || '').trim();
  const rich = value.startsWith(RICH_MARK);
  target.classList.toggle('is-rich', rich);
  if(rich) target.replaceChildren(parseRich(value.slice(RICH_MARK.length)));
  else target.textContent = value;
  return !!(target.textContent.trim() || target.querySelector('img'));
}
