/* Wires the concrete calculator form to the shared logic and view. */
(function () {
  'use strict';
  var C = window.Concrete, V = window.ConcreteView;
  var form = document.getElementById('calc-form'), out = document.getElementById('calc-out');
  if (!form || !out || !C || !V) return;
  var KEY = 'uft.concrete.v1', dock = document.getElementById('dock');
  var state = JSON.parse(JSON.stringify(V.DEFAULT_STATE));

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Array.isArray(saved.pours) && saved.pours.length) { state = saved; form.innerHTML = V.form(state); }
  } catch (e) { /* storage unavailable: start from the defaults */ }

  function read() {
    state.pours = [].map.call(form.querySelectorAll('.pour[data-i]'), function (fs) {
      var p = {};
      [].forEach.call(fs.querySelectorAll('[data-k]'), function (el) { p[el.getAttribute('data-k')] = el.value; });
      return p;
    });
    [].forEach.call(form.querySelectorAll('[data-s]'), function (el) { state[el.getAttribute('data-s')] = el.value; });
  }
  function draw() {
    var r = C.project(state);
    out.innerHTML = V.results(r);
    if (dock) dock.innerHTML = V.dock(r);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function redrawForm(focusSel) {
    form.innerHTML = V.form(state);
    if (focusSel) { var el = form.querySelector(focusSel); if (el) el.focus(); }
    draw();
  }

  form.addEventListener('input', function () { read(); draw(); });
  form.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-k');
    if (k !== 'type' && k !== 'post') return;
    var fs = e.target.closest('.pour'), i = +fs.getAttribute('data-i');
    read();
    if (k === 'type') state.pours[i] = JSON.parse(JSON.stringify(V.DEFAULTS[e.target.value]));
    redrawForm('#' + e.target.id);
  });
  form.addEventListener('click', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-add')) {
      read(); state.pours.push(JSON.parse(JSON.stringify(V.DEFAULTS.round)));
      redrawForm('#type-' + (state.pours.length - 1));
    } else if (t.hasAttribute('data-remove')) {
      read(); state.pours.splice(+t.getAttribute('data-remove'), 1);
      redrawForm('[data-add]');
    }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  out.addEventListener('click', function (e) {
    if (!e.target.hasAttribute('data-copy')) return;
    var text = V.shoppingList(C.project(state)), btn = e.target;
    function done() { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy shopping list'; }, 1600); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
    else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (err) { /* ignore */ } document.body.removeChild(ta); }
  });
  // the dock is a shortcut to the result; hide it while the result is already on screen
  if (dock && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { dock.classList.toggle('hide', es[0].isIntersecting); }, { threshold: 0.15 }).observe(out);
  }
  read(); draw();
})();
