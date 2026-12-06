(function () {
  'use strict';

  /* ---------- 페이지별 설정 ---------- */
  // <title> 값으로 현재 페이지를 구분하고, 페이지 분위기에 맞는 포인트 색을 정한다.
  var THEMES = {
    'GangNeung': '#027c20',            // 메인: 소나무 초록
    'GangNeung_tour_spot': '#8a7a00',  // 관광지: 노란 배경에 어울리는 진한 올리브
    'GangNeung_restaurant': '#8f521d', // 맛집: 갈색
    'GangNeung_attraction': '#2f6fcf'  // 놀거리: 파란색
  };
  var accent = THEMES[document.title] || '#027c20';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 추천 장소 목록 (사이트에 실린 내용 기준) ---------- */
  var SPOTS = [
    { name: '정동진', kind: '관광지', page: 'zgangneung_tour_spot.html',
      line: '바다와 가장 가까운 기차역에서 일출을 만나 보세요.' },
    { name: '오죽헌', kind: '관광지', page: 'zgangneung_tour_spot.html',
      line: '검은 대나무 사이를 걸으며 신사임당과 율곡 이이의 흔적을 느껴 보세요.' },
    { name: '테라로사', kind: '맛집', page: 'zgangneung_restaurant.html',
      line: '붉은 벽돌 건물에서 직접 볶은 원두로 내린 커피를 즐겨 보세요.' },
    { name: '배꼽시계', kind: '맛집', page: 'zgangneung_restaurant.html',
      line: '출출할 때 뜨끈한 라면 한 그릇이면 충분합니다.' },
    { name: '인솔트 베이커리', kind: '맛집', page: 'zgangneung_restaurant.html',
      line: '겉은 바삭하고 속은 촉촉한 소금빵을 먹어 보세요.' },
    { name: '오죽헌 전통뱃놀이', kind: '놀거리', page: 'zgangneung_attraction.html',
      line: '커피잔 모양 보트를 타고 물 위에서 풍경을 즐겨 보세요.' },
    { name: '안목해변 커피거리', kind: '놀거리', page: 'zgangneung_attraction.html',
      line: '커피 한 잔을 들고 바다를 보며 해변을 걸어 보세요.' },
    { name: '월화거리', kind: '놀거리', page: 'zgangneung_attraction.html',
      line: '옛 철길 위를 걸으며 중앙시장 골목까지 구경해 보세요.' }
  ];

  /* ---------- 공통 스타일 주입 ---------- */
  function injectStyles() {
    var css = [
      ':root{--gn-accent:' + accent + ';}',

      /* 카드 등장 효과 */
      '.gn-reveal{opacity:0;transform:translateY(24px);transition:opacity .7s ease,transform .7s ease;}',
      '.gn-reveal.gn-show{opacity:1;transform:none;}',

      /* 사진 */
      '.introduction img{cursor:zoom-in;transition:transform .25s ease,box-shadow .25s ease;}',
      '.introduction img:hover{transform:scale(1.04);box-shadow:0 6px 16px rgba(0,0,0,.35);}',

      /* 추천 장소 강조 */
      '@keyframes gnFlash{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,0);}' +
        '50%{box-shadow:0 0 0 10px var(--gn-accent);}}',
      '.gn-flash{animation:gnFlash 1.2s ease 2;border-radius:10px;}',

      /* 사진 크게 보기 */
      '.gn-lightbox{position:fixed;inset:0;z-index:10000;display:none;flex-direction:column;' +
        'align-items:center;justify-content:center;background:rgba(0,0,0,.82);padding:20px;cursor:zoom-out;}',
      '.gn-lightbox.gn-open{display:flex;}',
      '.gn-lightbox img{max-width:92vw;max-height:80vh;border:3px solid #fff;border-radius:10px;' +
        'box-shadow:0 10px 40px rgba(0,0,0,.6);}',
      '.gn-lightbox p{color:#fff;margin:14px 0 0;font-size:20px;font-family:"Jua",sans-serif;}',

      /* 떠 있는 버튼들 */
      '.gn-fab{position:fixed;z-index:9000;border:none;color:#fff;background:var(--gn-accent);' +
        'font-family:"Jua",sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.3);' +
        'transition:transform .2s ease,opacity .3s ease;}',
      '.gn-fab:hover{transform:translateY(-3px);}',
      '.gn-fab:focus-visible,.gn-card a:focus-visible,.gn-card button:focus-visible{outline:3px solid #fff;outline-offset:2px;}',
      '#gn-pick-btn{left:18px;bottom:18px;padding:12px 18px;border-radius:999px;font-size:16px;}',
      '#gn-top-btn{right:18px;bottom:18px;width:46px;height:46px;border-radius:50%;font-size:20px;' +
        'opacity:0;pointer-events:none;}',
      '#gn-top-btn.gn-visible{opacity:1;pointer-events:auto;}',

      /* 추천 카드 */
      '.gn-card{position:fixed;z-index:9001;left:18px;bottom:76px;width:min(300px,calc(100vw - 36px));' +
        'display:none;box-sizing:border-box;padding:16px;border-radius:14px;background:#fff;color:#222;' +
        'border:2px solid var(--gn-accent);box-shadow:0 8px 24px rgba(0,0,0,.3);' +
        'font-family:"Jua",sans-serif;text-align:left;}',
      '.gn-card.gn-open{display:block;}',
      '.gn-card small{display:block;color:#666;margin-bottom:6px;}',
      '.gn-card .gn-badge{display:inline-block;padding:2px 10px;border-radius:999px;color:#fff;' +
        'background:var(--gn-accent);font-size:13px;margin-bottom:6px;}',
      '.gn-card h3{margin:0 0 6px;font-size:24px;text-align:left;font-family:"Jua",sans-serif;color:#222;}',
      '.gn-card p{margin:0 0 12px;font-size:15px;line-height:1.5;text-align:left;font-family:"Jua",sans-serif;}',
      '.gn-card .gn-row{display:flex;gap:8px;}',
      '.gn-card a,.gn-card button{flex:1;padding:9px 0;border-radius:8px;font-size:15px;text-align:center;' +
        'text-decoration:none;font-family:"Jua",sans-serif;cursor:pointer;box-sizing:border-box;}',
      '.gn-card a{background:var(--gn-accent);color:#fff;border:1px solid var(--gn-accent);}',
      '.gn-card button{background:#fff;color:var(--gn-accent);border:1px solid var(--gn-accent);}',

      '@media (prefers-reduced-motion: reduce){' +
        '.gn-reveal{opacity:1;transform:none;transition:none;}' +
        '.introduction img,.gn-fab{transition:none;}.gn-flash{animation:none;}}'
    ].join('\n');

    var style = document.createElement('style');
    style.id = 'gn-style';
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ---------- 1. 스크롤 등장 효과 ---------- */
  function setupReveal() {
    // main 안의 li만 대상 (nav의 li는 제외)
    var items = document.querySelectorAll('main li');
    if (!items.length || reduceMotion || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('gn-show');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    items.forEach(function (li) {
      li.classList.add('gn-reveal');
      observer.observe(li);
    });
  }

  /* ---------- 2. 사진 크게 보기 ---------- */
  function setupLightbox() {
    var photos = document.querySelectorAll('.introduction img');
    if (!photos.length) return;

    var box = document.createElement('div');
    box.className = 'gn-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '사진 크게 보기');

    var big = document.createElement('img');
    var caption = document.createElement('p');
    box.appendChild(big);
    box.appendChild(caption);
    document.body.appendChild(box);

    function open(img) {
      var li = img.closest('li');
      var heading = li ? li.querySelector('h2') : null;
      big.src = img.currentSrc || img.src;
      big.alt = img.alt || '';
      caption.textContent = heading ? heading.textContent.trim() : (img.alt || '');
      box.classList.add('gn-open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      box.classList.remove('gn-open');
      document.body.style.overflow = '';
    }

    photos.forEach(function (img) {
      img.addEventListener('click', function () { open(img); });
    });
    box.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box.classList.contains('gn-open')) close();
    });
  }

  /* ---------- 3. 오늘 뭐 할까? (무작위 추천) ---------- */
  function greeting() {
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return '좋은 아침이에요!';
    if (h >= 11 && h < 17) return '여행하기 좋은 낮이에요!';
    if (h >= 17 && h < 21) return '노을 보기 좋은 저녁이에요!';
    return '늦은 시간이네요, 내일 갈 곳을 골라 볼까요?';
  }

  function setupPicker() {
    var btn = document.createElement('button');
    btn.id = 'gn-pick-btn';
    btn.className = 'gn-fab';
    btn.type = 'button';
    btn.textContent = '🎲 오늘 뭐 할까?';
    btn.setAttribute('aria-expanded', 'false');

    var card = document.createElement('div');
    card.className = 'gn-card';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-live', 'polite');

    document.body.appendChild(card);
    document.body.appendChild(btn);

    var last = -1;

    function pick() {
      var i;
      do { i = Math.floor(Math.random() * SPOTS.length); }
      while (i === last && SPOTS.length > 1);
      last = i;
      var s = SPOTS[i];

      card.textContent = '';

      var hello = document.createElement('small');
      hello.textContent = greeting();

      var badge = document.createElement('span');
      badge.className = 'gn-badge';
      badge.textContent = s.kind;

      var title = document.createElement('h3');
      title.textContent = s.name;

      var line = document.createElement('p');
      line.textContent = s.line;

      var row = document.createElement('div');
      row.className = 'gn-row';

      var go = document.createElement('a');
      go.href = s.page + '?spot=' + encodeURIComponent(s.name);
      go.textContent = '보러 가기';

      var again = document.createElement('button');
      again.type = 'button';
      again.textContent = '다시 뽑기';
      again.addEventListener('click', pick);

      row.appendChild(go);
      row.appendChild(again);
      [hello, badge, title, line, row].forEach(function (el) { card.appendChild(el); });
    }

    btn.addEventListener('click', function () {
      var opening = !card.classList.contains('gn-open');
      if (opening) pick();
      card.classList.toggle('gn-open', opening);
      btn.setAttribute('aria-expanded', String(opening));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && card.classList.contains('gn-open')) {
        card.classList.remove('gn-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 4. 맨 위로 가기 ---------- */
  function setupTopButton() {
    var top = document.createElement('button');
    top.id = 'gn-top-btn';
    top.className = 'gn-fab';
    top.type = 'button';
    top.textContent = '↑';
    top.setAttribute('aria-label', '맨 위로 가기');
    document.body.appendChild(top);

    function update() {
      top.classList.toggle('gn-visible', window.scrollY > 400);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();

    top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 5. 추천 링크로 들어왔을 때 해당 카드 강조 ---------- */
  function highlightRequestedSpot() {
    var spot;
    try {
      spot = new URLSearchParams(window.location.search).get('spot');
    } catch (e) {
      return;
    }
    if (!spot) return;

    var headings = document.querySelectorAll('main h2');
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].textContent.trim() === spot) {
        var li = headings[i].closest('li');
        if (!li) return;
        li.classList.add('gn-show'); // 등장 효과를 기다리지 않고 바로 보이게
        li.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        li.classList.add('gn-flash');
        setTimeout(function () { li.classList.remove('gn-flash'); }, 2600);
        return;
      }
    }
  }

  /* ---------- 시작 ---------- */
  function init() {
    injectStyles();
    setupReveal();
    setupLightbox();
    setupPicker();
    setupTopButton();
    highlightRequestedSpot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
