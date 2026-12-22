(function () {
  'use strict';
  var displayed = false;
  function report(error, phase) {
    var message = error && error.message ? error.message : String(error || 'Unknown startup error');
    var details = { phase: phase || 'startup', message: message.slice(0, 1500), stack: String(error && error.stack || '').slice(0, 5000) };
    fetch('/api/startup-error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details) }).catch(function () {});
    return message;
  }
  function fail(error, phase) {
    var message = report(error, phase);
    if (displayed) return;
    displayed = true;
    var root = document.getElementById('root');
    root.replaceChildren();
    var box = document.createElement('main'); box.className = 'startup-screen';
    var h = document.createElement('h1'); h.textContent = 'Municipal_Accounting could not finish opening'; box.appendChild(h);
    var p = document.createElement('p'); p.textContent = 'Your council database has not been reset or replaced. The exact error is shown below.'; box.appendChild(p);
    var pre = document.createElement('pre'); pre.textContent = message; box.appendChild(pre);
    var reload = document.createElement('button'); reload.className = 'btn primary'; reload.textContent = 'Reload application'; reload.onclick = function () { window.location.reload(); }; box.appendChild(reload);
    var a = document.createElement('a'); a.className = 'btn'; a.href = '/startup-help.html'; a.textContent = 'Open startup help'; box.appendChild(a);
    root.appendChild(box);
  }
  window.addEventListener('error', function (e) { if (e.error) fail(e.error, 'javascript'); });
  window.addEventListener('unhandledrejection', function (e) { fail(e.reason, 'promise'); });
  window.addEventListener('nagar-startup-error', function (e) { fail(e.detail || Error('The interface could not render.'), 'render'); });
  window.nagarStartupReport = report;
  import('/assets/app.js?build=0.7.3').catch(function (e) { fail(e, 'module-load'); });
}());
