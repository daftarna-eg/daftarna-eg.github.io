/* دفترنا — calculators */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function n(id) { var v = parseFloat(($(id) || {}).value); return isFinite(v) && v > 0 ? v : 0; }
  function arn(v) { return String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function money(v) { return new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round(v)) + ' جنيه'; }
  function show(el, html) { el.innerHTML = html; el.classList.add('show'); }

  /* ---------- 1. household expenses ---------- */
  var ex = $('ex-go');
  if (ex) {
    ex.addEventListener('click', function () {
      var items = [
        ['إيجار / قسط سكن', n('ex-rent')], ['كهرباء ومياه وغاز', n('ex-bills')],
        ['إنترنت وتليفون', n('ex-net')], ['سوق وأكل', n('ex-food')],
        ['مواصلات', n('ex-trans')], ['مدرسة ودروس', n('ex-school')],
        ['صحة ودوا', n('ex-health')], ['مصاريف تانية', n('ex-other')]
      ];
      var total = items.reduce(function (s, i) { return s + i[1]; }, 0);
      var out = $('ex-out');
      if (!total) { show(out, 'اكتبي بنود المصروف الأول.'); return; }
      var income = n('ex-income');
      var html = '<span class="big">إجمالي المصروف: ' + money(total) + '</span>';
      if (income) {
        var left = income - total;
        html += '<div class="rowline"><span>الدخل</span><b>' + money(income) + '</b></div>';
        html += '<div class="rowline"><span>' + (left >= 0 ? 'الباقي' : 'الزيادة على الدخل') + '</span><b>' + money(Math.abs(left)) + '</b></div>';
      }
      html += '<ul>';
      items.filter(function (i) { return i[1] > 0; })
        .sort(function (a, b) { return b[1] - a[1]; })
        .forEach(function (i) {
          var pct = arn(Math.round(i[1] / total * 100));
          html += '<li>' + i[0] + ': ' + money(i[1]) + ' (' + pct + '%)</li>';
        });
      html += '</ul>';
      show(out, html);
    });
    $('ex-reset').addEventListener('click', function () {
      ['ex-rent','ex-bills','ex-net','ex-food','ex-trans','ex-school','ex-health','ex-other','ex-income']
        .forEach(function (id) { $(id).value = ''; });
      $('ex-out').classList.remove('show');
      $('ex-out').innerHTML = '';
    });
  }

  /* ---------- 2. monthly budget 50/30/20 ---------- */
  var bg = $('bg-go');
  if (bg) {
    bg.addEventListener('click', function () {
      var income = n('bg-income');
      var out = $('bg-out');
      if (!income) { show(out, 'اكتبي دخل الشهر الأول.'); return; }
      var save = n('bg-save');
      var needs = income * 0.5, wants = income * 0.3, savings = income * 0.2;
      var html = '<span class="big">تقسيم ' + money(income) + '</span><ul>';
      html += '<li>احتياجات (إيجار، أكل، مواصلات، مدرسة، دوا): ' + money(needs) + '</li>';
      html += '<li>رغبات (خروجات، هدايا، حاجات زيادة): ' + money(wants) + '</li>';
      html += '<li>توفير وسداد ديون: ' + money(savings) + '</li></ul>';
      if (save > 0) {
        html += '<div class="rowline"><span>اللي عايزة تحوشيه</span><b>' + money(save) + '</b></div>';
        if (save > savings) {
          html += '<p style="margin:8px 0 0">اللي عايزة تحوشيه أكبر من نسبة الـ٢٠٪. الفرق (' + money(save - savings) + ') لازم يخرج من الرغبات الأول، وبعد كده من الاحتياجات.</p>';
        } else {
          html += '<p style="margin:8px 0 0">ينفع، وفاضل من بند التوفير ' + money(savings - save) + ' ممكن يبقى طوارئ.</p>';
        }
      }
      show(out, html);
    });
  }

  /* ---------- 3. food quantity ---------- */
  var MEALS = {
    rice:    { name: 'رز',    per: 90,  unit: 'جم رز خام للفرد',  note: 'الكيلو رز بيكفي حوالي ١١ فرد بالكمية دي.' },
    pasta:   { name: 'مكرونة', per: 100, unit: 'جم مكرونة خام',   note: 'الكيس ٤٠٠ جم يكفي ٤ أفراد.' },
    meat:    { name: 'لحمة',  per: 175, unit: 'جم لحمة للفرد',    note: 'لو اللحمة في صنية بالبطاطس، ١٢٥ جم للفرد تكفي.' },
    chicken: { name: 'فراخ',  per: 275, unit: 'جم فراخ بالعظم',   note: 'الفرخة الكاملة حوالي ١.٢–١.٤ كجم، يعني ٤–٥ أفراد.' },
    fish:    { name: 'سمك',   per: 225, unit: 'جم سمك للفرد',     note: 'الحجم بيتحسب بالوزن قبل التنظيف.' },
    soup:    { name: 'شوربة', per: 250, unit: 'مل شوربة للفرد',   note: 'كوباية كبيرة لكل فرد.' },
    salad:   { name: 'سلطة',  per: 150, unit: 'جم سلطة للفرد',    note: 'خيار وطماطم وجزر مع بعض.' }
  };
  var fd = $('fd-go');
  if (fd) {
    fd.addEventListener('click', function () {
      var p = Math.max(1, Math.min(50, Math.round(n('fd-people') || 4)));
      var m = MEALS[$('fd-meal').value] || MEALS.rice;
      var total = p * m.per;
      var out = $('fd-out');
      var html = '<span class="big">' + m.name + ' لـ' + arn(p) + ' أفراد: ' + new Intl.NumberFormat('ar-EG').format(total) + ' ' + m.unit.replace('للفرد', '') + '</span>';
      html += '<ul><li>للفرد الواحد: ' + arn(m.per) + ' ' + m.unit + '</li><li>' + m.note + '</li>';
      if (total >= 1000 && /جم/.test(m.unit)) html += '<li>يعني حوالي ' + arn((total / 1000).toFixed(1)) + ' كجم إجمالي.</li>';
      html += '</ul>';
      show(out, html);
    });
  }

  /* ---------- 4. sizes ---------- */
  var KID = [
    { max: 2,  size: '٢ سنين', h: '٩٢–٩٨ سم' },
    { max: 3,  size: '٣ سنين', h: '٩٨–١٠٤ سم' },
    { max: 4,  size: '٤ سنين', h: '١٠٤–١١٠ سم' },
    { max: 5,  size: '٦ سنين', h: '١١٠–١١٦ سم' },
    { max: 6,  size: '٦ سنين (٦X)', h: '١١٦–١٢٢ سم' },
    { max: 7,  size: '٨ سنين', h: '١٢٢–١٢٨ سم' },
    { max: 8,  size: '١٠ سنين', h: '١٢٨–١٣٤ سم' },
    { max: 10, size: '١٢ سنين', h: '١٣٤–١٤٠ سم' },
    { max: 99, size: '١٤ سنين', h: '١٤٠–١٤٦ سم' }
  ];
  var sz = $('sz-go');
  if (sz) {
    $('sz-kind').addEventListener('change', function () {
      $('sz-lbl').textContent = this.value === 'kid' ? 'سن الطفل (سنين)' : 'محيط الصدر بالسنتيمتر';
    });
    sz.addEventListener('click', function () {
      var kind = $('sz-kind').value;
      var out = $('sz-out');
      if (kind === 'kid') {
        var age = Math.max(1, Math.min(14, Math.round(n('sz-age') || 7)));
        var row = KID.find(function (k) { return age <= k.max; }) || KID[KID.length - 1];
        show(out, '<span class="big">مقاس الطفل حوالي: ' + row.size + '</span><ul><li>الطول المتوقع: ' + row.h + '</li><li>الأفضل تقيسي طول الطفل بالسنتيمتر وتقارني بالجدول على الهدوم.</li></ul>');
      } else {
        var bust = n('sz-age');
        if (!bust) { show(out, 'اكتبي محيط الصدر بالسنتيمتر (مثلاً ٩٠).'); return; }
        var W = [
          { max: 86, size: 'S — ٣٨', waist: '٦٤–٦٨', hip: '٨٨–٩٢' },
          { max: 92, size: 'M — ٤٠', waist: '٦٩–٧٤', hip: '٩٣–٩٨' },
          { max: 98, size: 'L — ٤٢', waist: '٧٥–٨٠', hip: '٩٩–١٠٤' },
          { max: 104, size: 'XL — ٤٤', waist: '٨١–٨٦', hip: '١٠٥–١١٠' },
          { max: 999, size: 'XXL — ٤٦ وأكبر', waist: '٨٧+', hip: '١١١+' }
        ];
        var w = W.find(function (x) { return bust <= x.max; }) || W[W.length - 1];
        show(out, '<span class="big">المقاس التقريبي: ' + w.size + '</span><ul><li>الوسط المتوقع: ' + w.waist + ' سم</li><li>الأرداف: ' + w.hip + ' سم</li><li>المقاسات بتختلف من ماركة للتانية، فخدي المقاس اللي على الهدوم نفسها كمرجع.</li></ul>');
      }
    });
  }

  /* ---------- 5. unit converter ---------- */
  var UNITS = {
    kg:    { label: 'كيلوجرام',  g: 1000 },
    g:     { label: 'جرام',      g: 1 },
    lb:    { label: 'رطل (باوند)', g: 453.59237 },
    oz:    { label: 'أونصة',     g: 28.3495 },
    l:     { label: 'لتر',       ml: 1000 },
    ml:    { label: 'مليلتر',    ml: 1 },
    cup:   { label: 'كوب',       ml: 240 },
    tbsp:  { label: 'معلقة كبيرة', ml: 15 },
    tsp:   { label: 'معلقة صغيرة', ml: 5 }
  };
  var un = $('un-go');
  if (un) {
    var from = $('un-from'), to = $('un-to');
    Object.keys(UNITS).forEach(function (k) {
      from.insertAdjacentHTML('beforeend', '<option value="' + k + '">' + UNITS[k].label + '</option>');
      to.insertAdjacentHTML('beforeend', '<option value="' + k + '">' + UNITS[k].label + '</option>');
    });
    from.value = 'kg'; to.value = 'lb';
    un.addEventListener('click', function () {
      var v = parseFloat($('un-val').value);
      var out = $('un-out');
      if (!isFinite(v)) { show(out, 'اكتبي رقم الأول.'); return; }
      var f = UNITS[from.value], t = UNITS[to.value];
      if (f.g && t.g) {
        var r = v * f.g / t.g;
        show(out, '<span class="big">' + arn(v) + ' ' + f.label + ' = ' + arn(Math.round(r * 1000) / 1000) + ' ' + t.label + '</span>');
      } else if (f.ml && t.ml) {
        var r2 = v * f.ml / t.ml;
        show(out, '<span class="big">' + arn(v) + ' ' + f.label + ' = ' + arn(Math.round(r2 * 1000) / 1000) + ' ' + t.label + '</span>');
      } else {
        show(out, 'الوزن بيتحول لوزن، والسوائل لسوائل. اختاري من نفس النوع.');
      }
    });
  }
})();
