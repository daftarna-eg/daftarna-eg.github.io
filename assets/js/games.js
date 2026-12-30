/* دفترنا — simple kid games */
(function () {
  'use strict';

  /* ---------- letter game ---------- */
  var WORDS = {
    'أ': ['أسد', 'أرنب', 'أم'], 'ب': ['بطة', 'بيت', 'باب'], 'ت': ['تفاح', 'تمر', 'توت'],
    'ث': ['ثعلب', 'ثوم', 'ثلاجة'], 'ج': ['جمل', 'جبل', 'جزر'], 'ح': ['حصان', 'حوت', 'حقيبة'],
    'خ': ['خبز', 'خروف', 'خيار'], 'د': ['دب', 'دجاجة', 'دار'], 'ذ': ['ذئب', 'ذرة', 'ذيل'],
    'ر': ['رمان', 'ريشة', 'رجل'], 'ز': ['زرافة', 'زيتون', 'زهرة'], 'س': ['سمكة', 'ساعة', 'سلم'],
    'ش': ['شمس', 'شجرة', 'شباك'], 'ص': ['صقر', 'صابون', 'صاروخ'], 'ض': ['ضفدع', 'ضرس', 'ضوء'],
    'ط': ['طائر', 'طماطم', 'طبق'], 'ظ': ['ظرف', 'ظل', 'مظلة'], 'ع': ['عنب', 'عين', 'عصفور'],
    'غ': ['غزال', 'غيمة', 'غراب'], 'ف': ['فيل', 'فانوس', 'فراولة'], 'ق': ['قمر', 'قلم', 'قطة'],
    'ك': ['كتاب', 'كوب', 'كرسي'], 'ل': ['ليمون', 'لبن', 'لعبة'], 'م': ['موز', 'مفتاح', 'ماما'],
    'ن': ['نحلة', 'نمر', 'نظارة'], 'ه': ['هدهد', 'هلال', 'هواء'], 'و': ['وردة', 'وجه', 'ولد'],
    'ي': ['يد', 'ياسمين', 'يمامة']
  };
  var KEYS = Object.keys(WORDS);
  var letterEl = document.getElementById('lg-letter');
  var optsEl = document.getElementById('lg-options');
  var outEl = document.getElementById('lg-out');
  var scoreEl = document.getElementById('lg-score');
  var score = 0;

  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function shuffle(a) { return a.sort(function () { return Math.random() - 0.5; }); }

  function newQuestion() {
    if (!letterEl) return;
    var letter = KEYS[Math.floor(Math.random() * KEYS.length)];
    var right = WORDS[letter][Math.floor(Math.random() * 3)];
    var pool = [];
    KEYS.forEach(function (k) {
      if (k !== letter) pool.push(WORDS[k][0]);
    });
    var opts = shuffle([right].concat(shuffle(pool).slice(0, 3)));
    letterEl.textContent = letter;
    outEl.classList.remove('show');
    optsEl.innerHTML = opts.map(function (w) {
      return '<button class="btn btn-ghost" type="button" data-w="' + w + '" data-right="' + (w === right ? '1' : '0') + '">' + w + '</button>';
    }).join('');
  }

  if (optsEl) {
    optsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-w]');
      if (!b) return;
      var ok = b.getAttribute('data-right') === '1';
      if (ok) { score++; scoreEl.textContent = 'النقاط: ' + arNum(score); }
      outEl.innerHTML = ok ? 'صح! كلمة «' + b.getAttribute('data-w') + '» بتبدأ بالحرف.' : 'لأ، جرّبي تاني — دوّري على كلمة بتبدأ بالحرف اللي فوق.';
      outEl.classList.add('show');
      if (ok) setTimeout(newQuestion, 1200);
    });
    document.getElementById('lg-next').addEventListener('click', newQuestion);
    newQuestion();
  }

  /* ---------- memory game ---------- */
  var SHAPES = [
    '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#D9537A"/></svg>',
    '<svg viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="5" fill="#4E9E82"/></svg>',
    '<svg viewBox="0 0 40 40"><polygon points="20,5 36,34 4,34" fill="#EF9A72"/></svg>',
    '<svg viewBox="0 0 40 40"><polygon points="20,3 24.7,15.3 38,15.8 27.5,24.2 31.2,37 20,29.4 8.8,37 12.5,24.2 2,15.8 15.3,15.3" fill="#DEA43A"/></svg>',
    '<svg viewBox="0 0 40 40"><path d="M20 34C6 24 4 15 10 11c4-2.6 8 .4 10 4 2-3.6 6-6.6 10-4 6 4 4 13-10 23z" fill="#9A6BAE"/></svg>',
    '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="9" ry="16" fill="#6E8FCB"/><ellipse cx="20" cy="20" rx="16" ry="9" fill="#6E8FCB" opacity=".55"/></svg>'
  ];
  var grid = document.getElementById('mg-grid');
  var mgOut = document.getElementById('mg-out');
  var first = null, lock = false, found = 0;

  function newMemory() {
    if (!grid) return;
    found = 0; first = null; lock = false;
    mgOut.classList.remove('show');
    var deck = SHAPES.concat(SHAPES).map(function (s, i) { return { s: s, i: i % SHAPES.length }; });
    deck = deck.sort(function () { return Math.random() - 0.5; });
    grid.innerHTML = deck.map(function (c) {
      return '<button type="button" class="mg-card" data-k="' + c.i + '" style="aspect-ratio:1;border-radius:14px;border:1px solid var(--line);background:var(--rose-soft);display:grid;place-items:center;padding:8px;cursor:pointer">' +
        '<span class="mg-face" style="display:none;width:100%">' + c.s + '</span></button>';
    }).join('');
  }

  if (grid) {
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.mg-card');
      if (!b || lock || b.classList.contains('done') || b === first) return;
      var face = b.querySelector('.mg-face');
      face.style.display = 'block';
      b.style.background = '#fff';
      if (!first) { first = b; return; }
      if (first.getAttribute('data-k') === b.getAttribute('data-k')) {
        first.classList.add('done'); b.classList.add('done');
        first = null; found++;
        if (found === SHAPES.length) {
          mgOut.innerHTML = 'خلصتوا كل الأزواج! برافو.';
          mgOut.classList.add('show');
        }
        return;
      }
      lock = true;
      var a = first; first = null;
      setTimeout(function () {
        a.querySelector('.mg-face').style.display = 'none';
        a.style.background = 'var(--rose-soft)';
        face.style.display = 'none';
        b.style.background = 'var(--rose-soft)';
        lock = false;
      }, 800);
    });
    document.getElementById('mg-reset').addEventListener('click', newMemory);
    newMemory();
  }
})();
