/* Front-end-only booking widget mock.
   In production this block is replaced by the client's Fresha / Treatwell / Setmore embed.
   Nothing is sent or stored. */
(function () {
  var root = document.getElementById('booking-widget');
  var cfgEl = document.getElementById('booking-config');
  if (!root || !cfgEl) return;
  var cfg = JSON.parse(cfgEl.textContent);
  var state = { s: null, date: null, time: null };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dur(m) { return m >= 60 ? Math.floor(m / 60) + ' hr' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; }
  function money(p) { return '£' + p; }
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }

  var days = [];
  var d = new Date(); d.setHours(0, 0, 0, 0);
  for (var i = 0; days.length < 10 && i < 30; i++) {
    var x = new Date(d.getTime() + i * 864e5);
    if (cfg.hours[x.getDay()]) days.push(x);
  }

  var svc = cfg.services.map(function (s, i) {
    return '<label class="bw-opt"><input type="radio" name="bw-service" value="' + i + '">' +
      '<span class="bw-opt-body"><span class="bw-opt-name">' + s.name + '</span>' +
      '<span class="bw-opt-meta">' + dur(s.mins) + (s.note ? ' · ' + s.note : '') + '</span></span>' +
      '<span class="bw-opt-price">' + (s.from ? 'from ' : '') + money(s.price) + '</span></label>';
  }).join('');
  var dayHtml = days.map(function (x) {
    return '<label class="bw-chip"><input type="radio" name="bw-date" value="' + iso(x) + '">' +
      '<span><b>' + DAYS[x.getDay()] + '</b>' + x.getDate() + ' ' + MONTHS[x.getMonth()] + '</span></label>';
  }).join('');

  root.innerHTML =
    '<div class="bw-chrome" aria-hidden="true"><i></i><i></i><i></i><span>' + cfg.provider + ' booking widget · preview</span></div>' +
    '<div class="bw-body"><form class="bw-form" novalidate>' +
    '<fieldset class="bw-step"><legend><span class="bw-n">1</span>Choose a treatment</legend><div class="bw-list">' + svc + '</div></fieldset>' +
    '<fieldset class="bw-step bw-locked" id="bw-s2" disabled><legend><span class="bw-n">2</span>Pick a day and time</legend>' +
    '<div class="bw-days" role="radiogroup" aria-label="Day">' + dayHtml + '</div>' +
    '<div class="bw-times" id="bw-times" aria-live="polite"><p class="bw-hint">Choose a day to see available times.</p></div></fieldset>' +
    '<fieldset class="bw-step bw-locked" id="bw-s3" disabled><legend><span class="bw-n">3</span>Your details</legend>' +
    '<div class="bw-fields"><label>Full name<input name="name" autocomplete="name" required></label>' +
    '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
    '<label class="bw-wide"><span>Anything we should know? <em class="bw-opt-txt">(optional)</em></span><input name="note" placeholder="' + cfg.notePlaceholder + '"></label></div></fieldset>' +
    '</form>' +
    '<aside class="bw-summary" aria-live="polite"><h3>Your booking</h3><dl>' +
    '<div><dt>Treatment</dt><dd id="bw-sum-s">Not chosen yet</dd></div>' +
    '<div><dt>When</dt><dd id="bw-sum-w">Not chosen yet</dd></div>' +
    '<div><dt>' + cfg.priceLabel + '</dt><dd id="bw-sum-p">–</dd></div></dl>' +
    '<p class="bw-fine">' + cfg.fine + '</p>' +
    '<button type="button" class="btn btn-primary bw-confirm" id="bw-confirm" disabled>' + cfg.cta + '</button>' +
    '<p class="bw-demo">Demo only: nothing is sent, charged or stored.</p></aside></div>' +
    '<div class="bw-done" id="bw-done" hidden tabindex="-1"><h3>Thanks, this is how it would look.</h3><p id="bw-done-t"></p>' +
    '<p>In production this widget is replaced with the studio\'s live ' + cfg.provider + ' booking page, so real availability, reminders and payments are handled there.</p>' +
    '<button type="button" class="btn btn-ghost" id="bw-reset">Start again</button></div>';

  var form = root.querySelector('form');
  var s2 = root.querySelector('#bw-s2'), s3 = root.querySelector('#bw-s3');
  var timesEl = root.querySelector('#bw-times');
  var btn = root.querySelector('#bw-confirm');

  function summary() {
    var s = state.s !== null ? cfg.services[state.s] : null;
    root.querySelector('#bw-sum-s').textContent = s ? s.name : 'Not chosen yet';
    var w = 'Not chosen yet';
    if (state.date && state.time) {
      var p = state.date.split('-'); var dt = new Date(+p[0], +p[1] - 1, +p[2]);
      w = DAYS[dt.getDay()] + ' ' + dt.getDate() + ' ' + MONTHS[dt.getMonth()] + ', ' + state.time;
    }
    root.querySelector('#bw-sum-w').textContent = w;
    root.querySelector('#bw-sum-p').textContent = s ? ((s.from ? 'from ' : '') + money(s.price) + (s.consult ? ' (at consultation)' : '')) : '–';
    if (s && s.consult) root.querySelector('#bw-sum-p').textContent = money(s.price);
    btn.disabled = !(state.s !== null && state.date && state.time);
  }
  function times() {
    if (state.s === null || !state.date) return;
    var s = cfg.services[state.s];
    var p = state.date.split('-'); var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    var h = cfg.hours[dt.getDay()]; var out = '';
    for (var m = h[0] * 60; m + s.mins <= h[1] * 60; m += 30) {
      var t = hm(m); var taken = hash(state.date + t + state.s) % 100 < 38;
      out += '<label class="bw-slot' + (taken ? ' is-taken' : '') + '"><input type="radio" name="bw-time" value="' + t + '"' + (taken ? ' disabled' : '') + '><span>' + t + '</span></label>';
    }
    timesEl.innerHTML = out || '<p class="bw-hint">No times left on this day.</p>';
    state.time = null; summary();
  }
  form.addEventListener('change', function (e) {
    var n = e.target.name;
    if (n === 'bw-service') {
      state.s = +e.target.value; s2.disabled = false; s2.classList.remove('bw-locked');
      var sv = cfg.services[state.s];
      var note = root.querySelector('.bw-consult'); if (note) note.remove();
      if (sv.consult) { var p = document.createElement('p'); p.className = 'bw-consult'; p.textContent = sv.consult; s2.insertBefore(p, s2.children[1]); }
      times(); summary();
    } else if (n === 'bw-date') {
      state.date = e.target.value; state.time = null; times();
    } else if (n === 'bw-time') {
      state.time = e.target.value; s3.disabled = false; s3.classList.remove('bw-locked'); summary();
    }
  });
  btn.addEventListener('click', function () {
    var name = form.elements.name, email = form.elements.email;
    if (!name.value.trim()) { name.focus(); name.setCustomValidity('Please add your name'); name.reportValidity(); name.setCustomValidity(''); return; }
    if (!email.checkValidity() || !email.value) { email.focus(); email.setCustomValidity('Please add a valid email'); email.reportValidity(); email.setCustomValidity(''); return; }
    var s = cfg.services[state.s];
    root.querySelector('#bw-done-t').textContent = s.name + ' · ' + root.querySelector('#bw-sum-w').textContent + ' · for ' + name.value.trim() + '.';
    root.querySelector('.bw-body').hidden = true;
    var done = root.querySelector('#bw-done'); done.hidden = false; done.focus();
  });
  root.querySelector('#bw-reset').addEventListener('click', function () {
    form.reset(); state = { s: null, date: null, time: null };
    s2.disabled = true; s3.disabled = true; s2.classList.add('bw-locked'); s3.classList.add('bw-locked');
    timesEl.innerHTML = '<p class="bw-hint">Choose a day to see available times.</p>';
    var note = root.querySelector('.bw-consult'); if (note) note.remove();
    root.querySelector('.bw-body').hidden = false; root.querySelector('#bw-done').hidden = true; summary();
  });
  summary();
})();
