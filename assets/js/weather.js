/* دفترنا — weather (Open-Meteo, no key) */
(function () {
  'use strict';
  var app = document.getElementById('weather-app');
  if (!app) return;

  var CITIES = window.__CITIES__ || [];
  var sel = document.getElementById('w-city');
  var statusEl = document.getElementById('w-status');
  var nowBody = document.getElementById('w-now-body');
  var daysEl = document.getElementById('w-days');

  var WMO = {
    0: ['صافي', 'sun'], 1: ['صافي غالبًا', 'sun'], 2: ['غيوم متفرقة', 'partly'],
    3: ['غائم', 'cloud'], 45: ['شبورة', 'fog'], 48: ['شبورة متجمدة', 'fog'],
    51: ['رذاذ خفيف', 'rain'], 53: ['رذاذ', 'rain'], 55: ['رذاذ تقيل', 'rain'],
    61: ['مطر خفيف', 'rain'], 63: ['مطر', 'rain'], 65: ['مطر غزير', 'rain'],
    66: ['مطر متجمد', 'rain'], 67: ['مطر متجمد غزير', 'rain'],
    71: ['ثلج خفيف', 'snow'], 73: ['ثلج', 'snow'], 75: ['ثلج غزير', 'snow'], 77: ['حبيبات ثلج', 'snow'],
    80: ['زخات مطر خفيفة', 'rain'], 81: ['زخات مطر', 'rain'], 82: ['زخات مطر غزيرة', 'rain'],
    85: ['زخات ثلج', 'snow'], 86: ['زخات ثلج غزيرة', 'snow'],
    95: ['رعد وبرق', 'storm'], 96: ['رعد مع برد', 'storm'], 99: ['رعد مع برد غزير', 'storm']
  };

  var ICONS = {
    sun: '<circle cx="12" cy="12" r="4.2" fill="#F2B233"/><g stroke="#F2B233" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></g>',
    partly: '<circle cx="9" cy="9" r="3.4" fill="#F2B233"/><path d="M7 18h9a3.2 3.2 0 0 0 .3-6.4A4.6 4.6 0 0 0 8 11.6 3.2 3.2 0 0 0 7 18z" fill="#CBD8E8"/>',
    cloud: '<path d="M6 18h11a3.6 3.6 0 0 0 .3-7.2A5.2 5.2 0 0 0 7.2 10 3.6 3.6 0 0 0 6 18z" fill="#B9C7D8"/>',
    rain: '<path d="M6 14h11a3.4 3.4 0 0 0 .3-6.8A5 5 0 0 0 7.3 6.4 3.4 3.4 0 0 0 6 14z" fill="#B9C7D8"/><g stroke="#5E93C9" stroke-width="1.8" stroke-linecap="round"><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/></g>',
    snow: '<path d="M6 14h11a3.4 3.4 0 0 0 .3-6.8A5 5 0 0 0 7.3 6.4 3.4 3.4 0 0 0 6 14z" fill="#CBD8E8"/><g fill="#8FB6D9"><circle cx="8" cy="18" r="1.1"/><circle cx="12" cy="19" r="1.1"/><circle cx="16" cy="18" r="1.1"/></g>',
    fog: '<g stroke="#B9C7D8" stroke-width="2" stroke-linecap="round"><path d="M5 9h14M4 13h16M6 17h12"/></g>',
    storm: '<path d="M6 13h11a3.4 3.4 0 0 0 .3-6.8A5 5 0 0 0 7.3 5.4 3.4 3.4 0 0 0 6 13z" fill="#9AA9BC"/><path d="M12 15l-2.5 4h3l-1.5 3.5 4-5h-3z" fill="#F2B233"/>'
  };

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function info(code) { return WMO[code] || ['حالة غير معروفة', 'cloud']; }
  function icon(kind) {
    return '<svg viewBox="0 0 24 24" width="46" height="46" aria-hidden="true">' + (ICONS[kind] || ICONS.cloud) + '</svg>';
  }
  function city() {
    var k = sel.value;
    return CITIES.filter(function (c) { return c.k === k; })[0] || CITIES[0];
  }

  function load() {
    var c = city();
    statusEl.textContent = 'بنحمّل حالة الجو…';
    nowBody.innerHTML = '';
    daysEl.innerHTML = '';
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + c.la + '&longitude=' + c.lo +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
      '&timezone=Africa%2FCairo&forecast_days=7';
    fetch(url).then(function (r) { return r.json(); }).then(render).catch(function () {
      statusEl.innerHTML = 'مفيش اتصال بالنت دلوقتي، فمش قادرين نجيب حالة الجو. ' +
        'جرّبي تاني لما النت يرجع. باقي الموقع شغال عادي من غير نت.';
    });
  }

  function render(d) {
    var cur = d.current || {};
    var i = info(cur.weather_code);
    statusEl.textContent = '';
    nowBody.innerHTML =
      '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
      '<div style="flex:none">' + icon(i[1]) + '</div>' +
      '<div><b style="font-size:2.1rem;line-height:1.1">' + arNum(Math.round(cur.temperature_2m)) + '°</b>' +
      '<div style="font-weight:700;color:var(--ink-soft)">' + i[0] + '</div>' +
      '<div style="font-size:.8rem;color:var(--muted)">' + city().n + ' · بيحس كأنه ' + arNum(Math.round(cur.apparent_temperature)) + '°</div></div></div>' +
      '<div class="rowline"><span>الرطوبة</span><b>' + arNum(Math.round(cur.relative_humidity_2m)) + '٪</b></div>' +
      '<div class="rowline"><span>سرعة الريح</span><b>' + arNum(Math.round(cur.wind_speed_10m)) + ' كم/س</b></div>';

    var days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    var dl = d.daily || {};
    var out = '';
    (dl.time || []).forEach(function (t, k) {
      var dt = new Date(t + 'T12:00:00');
      var dd = info(dl.weather_code[k]);
      out += '<div class="rowline" style="align-items:center">' +
        '<span style="display:flex;align-items:center;gap:8px">' +
        '<span style="width:26px;display:inline-block">' + icon(dd[1]).replace('width="46" height="46"', 'width="24" height="24"') + '</span>' +
        (k === 0 ? 'النهاردة' : days[dt.getDay()]) + '</span>' +
        '<b>' + arNum(Math.round(dl.temperature_2m_max[k])) + '° / ' + arNum(Math.round(dl.temperature_2m_min[k])) + '°</b></div>';
    });
    daysEl.innerHTML = out;
  }

  sel.addEventListener('change', load);
  load();
})();
