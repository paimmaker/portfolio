/* PAIM. — Gerador de proposta (/orcamento/criar/) */
(function () {
  'use strict';
  var O = window.ORC;
  var SITE = 'https://paimmaker.com.br';
  var DRAFT_KEY = 'paim-orc-rascunho';
  var DEFAULT_MSG = 'Preparei esta proposta pensando exatamente no que você precisa. A ideia é entregar um filme com cara de cinema, que faça as pessoas pararem o scroll e lembrarem de você.';

  var $ = function (id) { return document.getElementById(id); };
  var form = $('f');
  var currentLink = '';
  var lastSuggestion = '';
  var prevTimer = null;

  // ---------- montar campos ----------
  Object.keys(O.CATS).forEach(function (k) {
    var opt = document.createElement('option');
    opt.value = k; opt.textContent = O.CATS[k].label;
    $('k').appendChild(opt);
  });

  function addDays(iso, n) {
    var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function newNumber() {
    var t = O.todayISO().replace(/-/g, '').slice(2);
    return 'ORC-' + t + '-' + String(Math.floor(Math.random() * 900) + 100);
  }
  function suggestion(k) { return O.CATS[k].deliv.join('\n'); }

  // ---------- ler / preencher ----------
  function read() {
    return {
      v: 1,
      n: $('n').value, c: $('c').value, p: $('p').value, k: $('k').value,
      m: $('m').value,
      e: $('e').value.split('\n'),
      l: $('l').value, d: $('d').value, z: $('z').value,
      o: $('o').value, val: $('val').value, t: $('t').value
    };
  }

  function fill(d) {
    ['n', 'c', 'p', 'm', 'l', 'd', 'z', 'o', 'val', 't'].forEach(function (k) { $(k).value = d[k] || ''; });
    $('k').value = O.CATS[d.k] ? d.k : 'carros';
    $('e').value = (d.e || []).join('\n');
    lastSuggestion = suggestion($('k').value);
  }

  function blank() {
    var today = O.todayISO();
    fill({ n: newNumber(), k: 'carros', m: DEFAULT_MSG, e: O.CATS.carros.deliv, val: addDays(today, 15), t: today });
  }

  // ---------- link ----------
  function update() {
    var data = O.sanitize(read());
    var linkEl = $('link');
    if (!data) {
      currentLink = '';
      linkEl.textContent = 'Preencha cliente e projeto';
      ['enviar', 'abrir'].forEach(function (id) { $(id).removeAttribute('href'); $(id).setAttribute('aria-disabled', 'true'); });
    } else {
      var hash = '#p=' + O.encode(data);
      currentLink = SITE + '/orcamento/' + hash;
      linkEl.textContent = currentLink;
      $('abrir').href = '/orcamento/' + hash;
      $('enviar').href = O.waLink('Olá, ' + data.c + '! Segue a proposta do projeto ' + data.p + ': ' + currentLink);
      ['enviar', 'abrir'].forEach(function (id) { $(id).removeAttribute('aria-disabled'); });
      clearTimeout(prevTimer);
      prevTimer = setTimeout(function () {
        var fr = $('prev');
        try { fr.contentWindow.location.replace('/orcamento/' + hash); } catch (e) { fr.src = '/orcamento/' + hash; }
      }, 350);
    }
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(read())); } catch (e) {}
  }

  function say(text, isErr) {
    var m = $('msg'); m.textContent = text; m.classList.toggle('is-err', !!isErr);
    clearTimeout(say.t); say.t = setTimeout(function () { m.textContent = ''; }, 3500);
  }

  // ---------- eventos ----------
  form.addEventListener('input', update);
  form.addEventListener('change', update);

  $('k').addEventListener('change', function () {
    var cur = $('e').value.trim();
    var next = suggestion($('k').value);
    if (!cur || cur === lastSuggestion.trim()) $('e').value = next;
    lastSuggestion = next;
    update();
  });

  $('sugerir').addEventListener('click', function () {
    $('e').value = suggestion($('k').value); lastSuggestion = $('e').value; update();
  });

  $('copiar').addEventListener('click', function () {
    if (!currentLink) { say('Preencha cliente e projeto', true); return; }
    var done = function () { say('Link copiado'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(currentLink).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = currentLink; document.body.appendChild(ta);
      ta.select(); try { document.execCommand('copy'); done(); } catch (e) { say('Não consegui copiar', true); }
      ta.remove();
    }
  });

  ['enviar', 'abrir'].forEach(function (id) {
    $(id).addEventListener('click', function (ev) {
      if (!currentLink) { ev.preventDefault(); say('Preencha cliente e projeto', true); }
    });
  });

  $('nova').addEventListener('click', function () {
    if (!confirm('Começar uma proposta nova? O rascunho atual será apagado.')) return;
    blank(); update(); say('Nova proposta');
  });

  $('carregar').addEventListener('click', function () {
    var d = O.fromHash(($('imp').value.split('#')[1] ? '#' + $('imp').value.split('#')[1] : ''));
    if (!d) { say('Link inválido', true); return; }
    fill(d); $('imp').value = ''; update(); say('Proposta carregada');
  });

  // ---------- início ----------
  var draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) {}
  if (draft && typeof draft === 'object') {
    fill(draft);
    if (!$('n').value) $('n').value = newNumber();
  } else {
    blank();
  }
  update();
})();
