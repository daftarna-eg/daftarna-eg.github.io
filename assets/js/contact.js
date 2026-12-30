/* contact page: compose + copy */
(function () {
  'use strict';
  var n = document.getElementById('c-name'), m = document.getElementById('c-msg'),
      out = document.getElementById('c-out'), go = document.getElementById('c-go'),
      copy = document.getElementById('c-copy');
  if (!go) return;
  go.addEventListener('click', function () {
    var txt = (m.value || '').trim();
    if (!txt) { out.textContent = 'اكتبي الرسالة الأول.'; out.classList.add('show'); return; }
    var body = (n.value ? ('من: ' + n.value + '\n\n') : '') + txt;
    out.innerHTML = '<b>رسالتك جاهزة:</b><br><span style="font-weight:400;white-space:pre-wrap">' +
      body.replace(/</g, '&lt;') + '</span>';
    out.classList.add('show');
  });
  copy.addEventListener('click', function () {
    var txt = (n.value ? ('من: ' + n.value + '\n\n') : '') + (m.value || '');
    if (!txt.trim()) { out.textContent = 'مفيش رسالة تنسخ.'; out.classList.add('show'); return; }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(function () {
        out.textContent = 'تم النسخ. ابعتيها على البريد الرسمي.'; out.classList.add('show');
      });
    } else {
      m.select(); document.execCommand('copy');
      out.textContent = 'تم النسخ.'; out.classList.add('show');
    }
  });
})();
