/* PAIM. — Página da proposta (/orcamento/#p=...) */
(function () {
  'use strict';
  var O = window.ORC;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var refObserver = null;

  function setText(key, value) {
    $$('[data-f="' + key + '"]').forEach(function (el) { el.textContent = value || ''; });
  }
  function showRow(key, on) {
    $$('[data-row="' + key + '"]').forEach(function (el) { el.hidden = !on; });
  }

  function render() {
    var d = O.fromHash(location.hash);
    var main = $('#proposta'), empty = $('#vazio');
    if (!d) { main.hidden = true; empty.hidden = false; setText('n', 'Proposta'); return; }
    empty.hidden = true; main.hidden = false;

    var cat = O.CATS[d.k];
    document.title = 'Proposta · ' + d.p + ' — Thiago Paim';

    setText('n', d.n ? 'Proposta Nº ' + d.n : 'Proposta');
    setText('p', d.p);
    setText('c', d.c);
    setText('cat', cat.label);
    setText('tdate', d.t ? O.fmtDate(d.t) : '');

    ['l', 'd', 'z', 'm', 'o'].forEach(function (k) { setText(k, d[k]); showRow(k, !!d[k]); });

    setText('stepcap', (d.d || 'Data a combinar') + (d.l ? ' · ' + d.l : '') + '. Equipe e equipamento no local, sem dor de cabeça para você.');
    setText('stepent', (d.z || 'No prazo combinado') + '. Arquivos em alta, prontos para postar e anunciar.');

    // Entregáveis
    var ol = $('[data-list="e"]'); ol.textContent = '';
    d.e.forEach(function (item, i) {
      var li = document.createElement('li');
      var n = document.createElement('span'); n.className = 'mono'; n.textContent = String(i + 1).padStart(2, '0');
      var t = document.createElement('p'); t.textContent = item;
      li.appendChild(n); li.appendChild(t); ol.appendChild(li);
    });
    showRow('e', d.e.length > 0);

    // Validade
    var expired = d.val && d.val < O.todayISO();
    setText('valtxt', O.fmtDate(d.val));
    showRow('val', !!d.val);
    $('[data-expired]').hidden = !expired;
    setText('valline', d.val ? (expired ? 'Proposta vencida em ' : 'Proposta válida até ') + O.fmtDate(d.val) : '');

    // WhatsApp
    var ref = (d.n ? d.n + ' — ' : '') + d.p + ' (' + d.c + ')';
    var okText = expired
      ? 'Olá, Thiago! A proposta ' + ref + ' venceu. Pode me mandar uma atualizada?'
      : 'Olá, Thiago! Aprovo a proposta ' + ref + '. Vamos seguir!';
    setText('oklabel', expired ? 'Pedir proposta atualizada' : 'Aprovar no WhatsApp');
    $('[data-wa="ok"]').href = O.waLink(okText, O.WA_NUMBER);
    $('[data-wa="q"]').href = O.waLink('Olá, Thiago! Tenho uma dúvida sobre a proposta ' + ref + ': ', O.WA_NUMBER);

    // Vídeo do topo
    var hero = $('[data-hero]');
    var src = O.video(cat.hero);
    if (hero.getAttribute('src') !== src) {
      hero.poster = O.poster(cat.hero);
      hero.src = src;
      var p = hero.play(); if (p && p.catch) p.catch(function () {});
    }

    renderRefs(cat.refs);
  }

  function renderRefs(refs) {
    var box = $('[data-refs]'); box.textContent = '';
    if (refObserver) refObserver.disconnect();
    refObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          if (!v.getAttribute('src')) v.src = v.dataset.src;
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v.getAttribute('src')) {
          v.pause();
        }
      });
    }, { rootMargin: '200px 0px' }) : null;

    refs.forEach(function (r) {
      var fig = document.createElement('figure'); fig.className = 'oref';
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.poster = O.poster(r[0]); v.dataset.src = O.video(r[0]);
      var cap = document.createElement('figcaption'); cap.className = 'mono'; cap.textContent = r[1];
      fig.appendChild(v); fig.appendChild(cap); box.appendChild(fig);
      if (refObserver) refObserver.observe(v); else v.src = v.dataset.src;
    });
  }

  function reveals() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  render();
  reveals();
  requestAnimationFrame(function () { document.body.classList.add('is-ready'); });
  window.addEventListener('hashchange', render);
})();
