/* prayer page: city switcher */
(function () {
  'use strict';
  var sel = document.getElementById('city');
  var list = document.getElementById('pt-prayer-list');
  var lab = document.getElementById('pt-prayer-city');
  if (!sel || !list || !window.DaftarnaPrayer) return;
  sel.addEventListener('change', function () {
    var c = window.DaftarnaPrayer.CITIES[sel.value];
    if (!c) return;
    if (lab) lab.textContent = c.name;
    window.DaftarnaPrayer.renderPrayerList(list, c, new Date());
  });
})();
