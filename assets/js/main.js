/* دفترنا — shared behaviour */
(function () {
  'use strict';

  /* ---------- mobile nav ---------- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- prayer times (offline solar calculation) ---------- */
  var CITIES = {
    cairo:     { name: 'القاهرة',     lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
    alex:      { name: 'الإسكندرية',  lat: 31.2001, lon: 29.9187, tz: 'Africa/Cairo' },
    giza:      { name: 'الجيزة',      lat: 30.0131, lon: 31.2089, tz: 'Africa/Cairo' },
    mansoura:  { name: 'المنصورة',    lat: 31.0409, lon: 31.3785, tz: 'Africa/Cairo' },
    aswan:     { name: 'أسوان',       lat: 24.0889, lon: 32.8998, tz: 'Africa/Cairo' },
    hurghada:  { name: 'الغردقة',     lat: 27.2579, lon: 33.8116, tz: 'Africa/Cairo' }
  };

  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fix(357.529 + 0.98560028 * D, 360);
    var q = fix(280.459 + 0.98564736 * D, 360);
    var L = fix(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)), 360);
    var e = 23.439 - 0.00000036 * D;
    var RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
    var decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
    var eqt = q / 15 - RA;
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    return { decl: decl, eqt: eqt };
  }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  /* angle-based time (degrees below horizon) */
  function timeForAngle(angle, lat, decl) {
    var c = (-Math.sin(rad(angle)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
            (Math.cos(rad(lat)) * Math.cos(rad(decl)));
    if (c > 1 || c < -1) return null;
    return deg(Math.acos(c)) / 15;
  }

  function prayerTimes(city, date) {
    var jd = julian(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()) + 0.5;
    var sp = sunPosition(jd);
    var noon = 12 - city.lon / 15 - sp.eqt;          // UTC hours of solar noon
    var fajrA = 19.5, ishaA = 17.5;                   // Egyptian General Authority of Survey
    var tSun = timeForAngle(0.833, city.lat, sp.decl);
    var tFajr = timeForAngle(fajrA, city.lat, sp.decl);
    var tIsha = timeForAngle(ishaA, city.lat, sp.decl);
    var asrAngle = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(city.lat - sp.decl))))));
    var tAsr = timeForAngle(asrAngle, city.lat, sp.decl);
    var base = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    function at(h) { return h == null ? null : new Date(base + h * 3600000); }
    return [
      { key: 'fajr',    label: 'الفجر',  t: at(noon - tFajr) },
      { key: 'sunrise', label: 'الشروق', t: at(noon - tSun) },
      { key: 'dhuhr',   label: 'الظهر',  t: at(noon) },
      { key: 'asr',     label: 'العصر',  t: at(noon + tAsr) },
      { key: 'maghrib', label: 'المغرب', t: at(noon + tSun) },
      { key: 'isha',    label: 'العشاء', t: at(noon + tIsha) }
    ];
  }

  function fmt(date, tz) {
    if (!date) return '—';
    return new Intl.DateTimeFormat('ar-EG', {
      hour: '2-digit', minute: '2-digit', hour12: true, timeZone: tz
    }).format(date);
  }

  function renderPrayerList(list, city, date) {
    var times = prayerTimes(city, date);
    var now = new Date();
    var nowStr = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: city.tz }).format(now);
    var nowMin = parseInt(nowStr.split(':')[0], 10) * 60 + parseInt(nowStr.split(':')[1], 10);
    var nextIdx = -1;
    list.innerHTML = times.map(function (p, i) {
      var local = p.t ? new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: city.tz }).format(p.t) : '';
      var mins = local ? parseInt(local.split(':')[0], 10) * 60 + parseInt(local.split(':')[1], 10) : -1;
      if (nextIdx < 0 && mins > nowMin) nextIdx = i;
      return '<li><span>' + p.label + '</span><b>' + fmt(p.t, city.tz) + '</b></li>';
    }).join('');
    var items = list.querySelectorAll('li');
    if (nextIdx > -1 && items[nextIdx]) items[nextIdx].classList.add('now');
  }

  document.querySelectorAll('[data-prayer]').forEach(function (el) {
    var key = el.getAttribute('data-prayer') || 'cairo';
    var city = CITIES[key] || CITIES.cairo;
    var label = document.getElementById('pt-city-label');
    if (label) label.textContent = city.name;
    renderPrayerList(el, city, new Date());
  });

  window.DaftarnaPrayer = { CITIES: CITIES, prayerTimes: prayerTimes, fmt: fmt, renderPrayerList: renderPrayerList };

  /* ---------- highlight today's weekday if needed ---------- */
  document.querySelectorAll('[data-today]').forEach(function (el) {
    el.textContent = new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  });
})();
