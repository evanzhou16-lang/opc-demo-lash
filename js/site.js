(function () {
  var name = window.OPC_STUDIO_NAME;
  if (name) document.querySelectorAll('[data-studio-name]').forEach(function (el) { el.textContent = name; });
  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
  var today = new Date().getDay();
  var row = document.querySelector('[data-day="' + today + '"]');
  if (row) { row.setAttribute('aria-current', 'date'); row.classList.add('is-today'); }
  var form = document.getElementById('enquiry-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var ok = document.getElementById('enquiry-ok'); form.hidden = true; ok.hidden = false; ok.focus();
  });
  var menu = document.getElementById('menu');
  if (menu && window.matchMedia) { var mq = window.matchMedia('(min-width: 960px)'); var sync = function () { if (mq.matches) menu.setAttribute('open', ''); else menu.removeAttribute('open'); }; sync(); (mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync)); }
  if (menu) menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') menu.removeAttribute('open'); });
})();
