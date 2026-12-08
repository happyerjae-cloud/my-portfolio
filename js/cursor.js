/* 배경 얇은 선 · 마우스 포인터 (insplanet 참고, 2026-12-08)
   모든 페이지에서 공통으로 사용. 스타일은 css/cursor.css */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 배경 원 두 개
  var bg = document.createElement('div');
  bg.id = 'bg-line';
  bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = '<span class="circ circ-1"></span><span class="circ circ-2"></span>';
  document.body.appendChild(bg);
  var circ1 = bg.children[0], circ2 = bg.children[1];

  if (reduce || !fine) return; // 터치 기기·동작 줄이기: 선만 고정 표시

  // 포인터
  var cur = document.createElement('div');
  cur.id = 'cursor';
  cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<span class="cursor-label">View</span>';
  document.body.appendChild(cur);

  var VIEW = '.p-img, .card .thumb';                       // 작업물 사진 → View
  var GROW = 'a, button, input, textarea, select, label';  // 링크·버튼 → 크게
  var mx = -100, my = -100, x = -100, y = -100, mode = '';

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY;
    // 배경 원은 마우스 반대 방향으로 살짝 이동
    var dx = (mx / innerWidth - .5), dy = (my / innerHeight - .5);
    circ1.style.transform = 'translate3d(' + (dx * -30) + 'px,' + (dy * -30) + 'px,0)';
    circ2.style.transform = 'translate3d(' + (dx * 20) + 'px,' + (dy * 20) + 'px,0)';

    var t = e.target.closest ? e.target : null;
    var m = '';
    if (t && t.closest(VIEW)) m = 'view';
    else if (t && t.closest(GROW)) m = 'grow';
    if (m !== mode) {
      mode = m;
      cur.classList.toggle('is-view', m === 'view');
      cur.classList.toggle('is-grow', m === 'grow');
    }
  });
  document.addEventListener('mouseleave', function () { cur.classList.add('is-hide'); });
  document.addEventListener('mouseenter', function () { cur.classList.remove('is-hide'); });

  (function loop() {
    x += (mx - x) * .15;
    y += (my - y) * .15;
    var h = cur.offsetWidth / 2;
    cur.style.transform = 'translate3d(' + (x - h) + 'px,' + (y - h) + 'px,0)';
    requestAnimationFrame(loop);
  })();
})();
