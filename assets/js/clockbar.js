/* ساعة + تاريخ ميلادي وهجري + طقس — أعلى الرئيسية */
(function () {
  var TZ = 'Africa/Cairo';
  var CITIES = [
    ['cairo', 'القاهرة', 30.0444, 31.2357],
    ['giza', 'الجيزة', 30.0131, 31.2089],
    ['alex', 'الإسكندرية', 31.2001, 29.9187],
    ['mansoura', 'المنصورة', 31.0409, 31.3785],
    ['asyut', 'أسيوط', 27.1809, 31.1837],
    ['aswan', 'أسوان', 24.0889, 32.8998]
  ];
  var CODES = {
    0: 'صافي', 1: 'صافي غالبًا', 2: 'غيوم متفرقة', 3: 'غايم',
    45: 'شبورة', 48: 'شبورة', 51: 'رش خفيف', 53: 'رش', 55: 'رش تقيل',
    56: 'رش متجمد', 57: 'رش متجمد', 61: 'مطر خفيف', 63: 'مطر', 65: 'مطر غزير',
    66: 'مطر متجمد', 67: 'مطر متجمد', 71: 'تلج خفيف', 73: 'تلج', 75: 'تلج غزير',
    77: 'حبيبات تلج', 80: 'زخات مطر', 81: 'زخات مطر', 82: 'زخات غزيرة',
    85: 'زخات تلج', 86: 'زخات تلج', 95: 'عاصفة رعدية', 96: 'رعد وبرد', 99: 'رعد وبرد'
  };
  var elT = document.getElementById('nb-time');
  var elG = document.getElementById('nb-date');
  var elH = document.getElementById('nb-hijri');
  var elW = document.getElementById('nb-weather');
  var sel = document.getElementById('nb-city');
  if (!elT || !elG) return;

  function fmt(opts) { try { return new Intl.DateTimeFormat('ar-EG', opts); } catch (e) { return null; } }
  var fTime = fmt({ hour: '2-digit', minute: '2-digit', hour12: true, timeZone: TZ });
  var fGreg = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
  var fHij = fmt({ day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ, calendar: 'islamic-umalqura' });

  function tick() {
    var now = new Date();
    try {
      elT.textContent = fTime.format(now);
      elG.textContent = fGreg.format(now);
      if (elH) {
        if (fHij) {
          var parts = fHij.formatToParts(now);
          var y = '', m = '', d = '';
          for (var i = 0; i < parts.length; i++) {
            if (parts[i].type === 'year') y = parts[i].value;
            if (parts[i].type === 'month') m = parts[i].value;
            if (parts[i].type === 'day') d = parts[i].value;
          }
          elH.textContent = y ? (d + ' ' + m + ' ' + y + ' هـ') : fHij.format(now);
        } else { elH.textContent = '—'; }
      }
    } catch (e) { elT.textContent = now.toLocaleTimeString('ar-EG'); }
  }
  tick();
  setInterval(tick, 1000);

  if (!sel || !elW) return;
  var saved = null;
  try { saved = localStorage.getItem('nb_city'); } catch (e) {}
  var city = CITIES[0];
  for (var c = 0; c < CITIES.length; c++) { if (CITIES[c][0] === saved) city = CITIES[c]; }
  sel.value = city[0];

  function paint(txt, cls) {
    elW.textContent = txt;
    elW.className = 'nb-val' + (cls ? ' ' + cls : '');
  }

  function load(c) {
    paint('بنحمّل…');
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + c[2] + '&longitude=' + c[3] +
      '&current=temperature_2m,weather_code&timezone=Africa%2FCairo';
    fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      var cur = j && j.current;
      if (!cur || typeof cur.temperature_2m !== 'number') throw new Error('bad');
      var t = Math.round(cur.temperature_2m);
      var cond = CODES[cur.weather_code] || 'الجو غايم';
      paint(t + '° · ' + cond);
      elW.setAttribute('data-ok', '1');
    }).catch(function () {
      paint('الطقس محتاج نت', 'nb-off');
    });
  }
  load(city);
  sel.addEventListener('change', function () {
    var k = sel.value;
    for (var i = 0; i < CITIES.length; i++) {
      if (CITIES[i][0] === k) {
        city = CITIES[i];
        try { localStorage.setItem('nb_city', k); } catch (e) {}
        load(city);
      }
    }
  });
  setInterval(function () { load(city); }, 1800000);
})();
