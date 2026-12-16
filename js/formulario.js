/* Formulario de una pregunta en una.
   Envía las respuestas al mismo Google Form de siempre. */
(function () {
  'use strict';

  var GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScPDcBPy6eWNCfNzg5ULOK2Vnc9HXD4N4T0GnnoUcHpI4vebQ/formResponse';

  var form     = document.getElementById('qf');
  if (!form) return;
  var intro    = form.querySelector('[data-step="intro"]');
  var done     = form.querySelector('[data-step="done"]');
  var steps    = Array.prototype.slice.call(form.querySelectorAll('[data-q]'));
  var controls = document.getElementById('qfControls');
  var nextBtn  = document.getElementById('qfNext');
  var backBtn  = document.getElementById('qfBack');
  var errorEl  = document.getElementById('qfError');
  var tip      = document.getElementById('qfTip');
  var head     = document.getElementById('qfHead');
  var label    = document.getElementById('qfLabel');
  var thanks   = document.getElementById('qfThanks');
  var bar      = document.getElementById('qfBar');
  var current  = -1; // -1 = pantalla de inicio

  function inputOf(step) { return step.querySelector('.qf-input'); }

  // Las cajas de texto crecen a medida que escribes
  function grow(el) {
    if (el.tagName !== 'TEXTAREA') return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  function show(section) {
    form.querySelectorAll('.qf-step').forEach(function (s) { s.classList.remove('is-active'); });
    section.classList.add('is-active');
  }

  function go(i) {
    current = i;
    errorEl.textContent = '';
    var step = steps[i];
    show(step);
    controls.hidden = false;
    head.hidden = false;
    var last = step.hasAttribute('data-last');
    nextBtn.innerHTML = last ? 'Enviar' : 'Siguiente <span class="qf-arrow">→</span>';
    backBtn.hidden = false;
    var input = inputOf(step);
    tip.innerHTML = input.tagName === 'TEXTAREA'
      ? 'o pulsa <kbd>Ctrl</kbd> + <kbd>Enter</kbd>'
      : 'o pulsa <kbd>Enter</kbd>';
    label.textContent = 'Pregunta ' + (i + 1) + ' de ' + steps.length;
    bar.style.width = (i / steps.length * 100) + '%';
    setTimeout(function () { input.focus(); grow(input); }, 60);
  }

  function valid(input) {
    var v = input.value.trim();
    if (!v) return 'Responde antes de continuar.';
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Escribe un email válido.';
    return '';
  }

  function next() {
    var input = inputOf(steps[current]);
    var msg = valid(input);
    if (msg) {
      errorEl.textContent = msg;
      input.classList.add('is-error');
      input.focus();
      return;
    }
    input.classList.remove('is-error');
    if (current < steps.length - 1) go(current + 1);
    else send();
  }

  function send() {
    nextBtn.disabled = true;
    nextBtn.textContent = 'Enviando…';
    var data = new URLSearchParams();
    steps.forEach(function (s) {
      var input = inputOf(s);
      data.append(input.name, input.value.trim());
    });
    fetch(GOOGLE_FORM_URL, { method: 'POST', mode: 'no-cors', body: data })
      .then(function () {
        controls.hidden = true;
        head.hidden = true;
        bar.style.width = '100%';
        var nombre = inputOf(steps[steps.length - 2]).value.trim().split(/\s+/)[0];
        if (nombre) thanks.textContent = 'Gracias, ' + nombre + '.';
        show(done);
      })
      .catch(function () {
        nextBtn.disabled = false;
        nextBtn.textContent = 'Enviar';
        errorEl.textContent = 'No se ha podido enviar. Revisa tu conexión e inténtalo de nuevo.';
      });
  }

  intro.querySelector('[data-next]').addEventListener('click', function () { go(0); });
  nextBtn.addEventListener('click', next);
  backBtn.addEventListener('click', function () {
    if (current > 0) { go(current - 1); return; }
    controls.hidden = true; head.hidden = true; current = -1; bar.style.width = '0'; show(intro);
  });

  steps.forEach(function (s) {
    var input = inputOf(s);
    input.addEventListener('input', function () {
      grow(input);
      if (input.classList.contains('is-error') && !valid(input)) {
        input.classList.remove('is-error');
        errorEl.textContent = '';
      }
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      // En respuestas largas, Enter hace salto de línea; Ctrl/Cmd + Enter avanza
      if (input.tagName === 'TEXTAREA' && !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      next();
    });
  });

  form.addEventListener('submit', function (e) { e.preventDefault(); });
})();
