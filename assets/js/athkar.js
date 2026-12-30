/* دفترنا — athkar with counters */
(function () {
  'use strict';
  var root = document.getElementById('athkar-app');
  if (!root) return;

  var tabsEl = document.getElementById('z-tabs');
  var bodyEl = document.getElementById('z-body');
  var cats = window.__ATHKAR__ || null;
  var current = 0;
  var counts = {};

  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function load() {
    if (cats) { build(); return; }
    fetch(root.getAttribute('data-src') || 'assets/data/athkar.json')
      .then(function (r) { return r.json(); })
      .then(function (d) { cats = d; build(); })
      .catch(function () { bodyEl.innerHTML = '<p>مش عارفين نحمّل الأذكار. جرّبي تحديث الصفحة.</p>'; });
  }

  function build() {
    tabsEl.innerHTML = cats.map(function (c, i) {
      return '<button type="button" data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '">' + c.title + '</button>';
    }).join('');
    render(0);
  }

  function render(i) {
    current = i;
    var c = cats[i];
    bodyEl.innerHTML = c.items.map(function (z, j) {
      var rep = parseInt(z.repeat, 10) || 1;
      var key = i + '-' + j;
      var done = counts[key] || 0;
      return '<article class="zikr">' +
        '<p>' + z.text + '</p>' +
        '<div class="zikr-foot"><span class="ref">' + (z.ref ? z.ref : '') + '</span>' +
        (rep > 1 ? '<button class="counter" type="button" data-key="' + key + '" data-max="' + rep + '">' +
          arNum(done) + ' من ' + arNum(rep) + '</button>' :
          '<button class="counter" type="button" data-key="' + key + '" data-max="1">تم</button>') +
        '</div></article>';
    }).join('');
    Array.prototype.forEach.call(tabsEl.children, function (b, k) {
      b.classList.toggle('on', k === i);
    });
  }

  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]');
    if (b) render(parseInt(b.getAttribute('data-i'), 10));
  });

  bodyEl.addEventListener('click', function (e) {
    var b = e.target.closest('.counter');
    if (!b) return;
    var key = b.getAttribute('data-key');
    var max = parseInt(b.getAttribute('data-max'), 10) || 1;
    counts[key] = Math.min(max, (counts[key] || 0) + 1);
    if (max > 1) {
      b.textContent = arNum(counts[key]) + ' من ' + arNum(max);
      if (counts[key] >= max) b.classList.add('done');
    } else {
      b.classList.add('done');
      b.textContent = 'تم ✓';
    }
  });

  load();
})();
