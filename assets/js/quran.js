/* دفترنا — Quran reader (works from a server or from an inlined bundle) */
(function () {
  'use strict';
  var root = document.getElementById('quran-app');
  if (!root) return;

  var listEl = document.getElementById('q-list');
  var searchEl = document.getElementById('q-search');
  var readEl = document.getElementById('q-read');
  var statusEl = document.getElementById('q-status');
  var titleEl = document.getElementById('q-title');
  var surahs = (window.__QURAN_INDEX__ || null);
  var cache = window.__QURAN__ || {};

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  function basePath() {
    var s = document.querySelector('script[data-qbase]');
    return s ? s.getAttribute('data-qbase') : 'assets/data/quran/';
  }

  function loadIndex() {
    if (surahs) { renderList(surahs); return; }
    fetch(basePath() + 'index.json')
      .then(function (r) { return r.json(); })
      .then(function (d) { surahs = d; renderList(d); })
      .catch(function () { statusEl.textContent = 'مش عارفين نحمّل فهرس السور. جرّبي تحديث الصفحة.'; });
  }

  function renderList(list) {
    if (statusEl) statusEl.textContent = list.length + ' سورة';
    listEl.innerHTML = list.map(function (s) {
      return '<button type="button" data-n="' + s.n + '"><span>' + s.name.replace(/^سُورَةُ\s*/, '') +
        '</span><small>' + arNum(s.n) + ' · ' + arNum(s.count) + '</small></button>';
    }).join('');
  }

  function showSurah(n) {
    var meta = surahs && surahs.filter(function (s) { return s.n === n; })[0];
    statusEl.textContent = 'بنحمّل السورة…';
    var done = function (data) { render(data, meta); };
    if (cache[n]) { done(cache[n]); return; }
    fetch(basePath() + 's' + ('00' + n).slice(-3) + '.json')
      .then(function (r) { return r.json(); })
      .then(done)
      .catch(function () { statusEl.textContent = 'مش عارفين نحمّل السورة. جرّبي تاني.'; });
  }

  function render(data, meta) {
    var name = meta ? meta.name : '';
    titleEl.textContent = name;
    var html = '';
    if (data.bism) html += '<p class="q-bism">' + data.bism + '</p>';
    html += '<div class="q-read">';
    data.ayahs.forEach(function (t, i) {
      html += '<span class="ayah">' + t + ' <span class="num">' + arNum(i + 1) + '</span> </span>';
    });
    html += '</div>';
    readEl.innerHTML = html;
    statusEl.textContent = '';
    readEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  listEl.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-n]');
    if (b) showSurah(parseInt(b.getAttribute('data-n'), 10));
  });

  searchEl.addEventListener('input', function () {
    if (!surahs) return;
    var q = this.value.trim();
    var list = !q ? surahs : surahs.filter(function (s) {
      return s.name.indexOf(q) > -1 || String(s.n) === q || s.en.toLowerCase().indexOf(q.toLowerCase()) > -1;
    });
    renderList(list);
  });

  loadIndex();
})();
