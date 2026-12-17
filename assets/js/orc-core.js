/* =========================================================
   PAIM. — Orçamento: dados compartilhados entre a proposta
   (/orcamento/) e o gerador (/orcamento/criar/).
   Os dados da proposta ficam no próprio link, depois do "#":
   essa parte nunca é enviada ao servidor.
   ========================================================= */
(function () {
  'use strict';

  var WA_NUMBER = '5535987018404';

  var EQUIP = [
    'Sony FX30 · Cinema Line',
    'Sigma 24–70mm f/2.8 Art',
    'Áudio RØDE shotgun · XLR',
    'Estabilizador DJI RS3 Mini',
    'Drone DJI · aéreo 4K'
  ];

  // Cada tipo de projeto define o vídeo de fundo, as referências e os entregáveis sugeridos.
  var CATS = {
    carros: {
      label: 'Filme automotivo', hero: 'porsche_718',
      refs: [['porsche_boxster', 'Porsche 718 Boxster'], ['mercedes_c300', 'Mercedes C300 Cabriolet'], ['bmw_malaia', 'BMW · RF Cars']],
      deliv: ['Filme principal de 60–90s em 4K', 'Versão vertical 9:16 para Reels e TikTok', '3 cortes curtos de 15s para anúncios', 'Imagens aéreas com drone', 'Color grading cinematográfico', 'Trilha licenciada e sound design', 'Seleção de fotos still tratadas']
    },
    motorsport: {
      label: 'Motorsport', hero: 'after_1000milhas',
      refs: [['lambo_box', 'Pit stop · Lamborghini'], ['paulinho_treino', 'Piloto · treino'], ['carro21', 'Carro 21 · cobertura']],
      deliv: ['Aftermovie do evento em 4K', 'Versão vertical 9:16 para Reels', 'Cortes de destaque do piloto e da equipe', 'Imagens aéreas com drone (onde permitido)', 'Fotos selecionadas e tratadas']
    },
    evento: {
      label: 'Evento', hero: 'tl_evento',
      refs: [['tl_evento', 'Shows · palco'], ['estadio', 'Estádio · POV'], ['drone_dji', 'Aéreo · drone']],
      deliv: ['Aftermovie de 1–2 min em 4K', 'Teaser de 30s para divulgação', 'Versão vertical 9:16 para Reels e Stories', 'Imagens aéreas com drone', 'Fotos selecionadas e tratadas']
    },
    casamento: {
      label: 'Casamento', hero: 'casamento',
      refs: [['casamento', 'Casamento · teaser'], ['drone_dji', 'Aéreo · drone'], ['paraquedas_rio', 'Rio · do alto']],
      deliv: ['Filme do casamento de 5–8 min', 'Trailer de 1 min para compartilhar', 'Versão vertical para Reels', 'Imagens aéreas com drone', 'Making of da preparação']
    },
    artista: {
      label: 'Artista & show', hero: 'tl_evento',
      refs: [['tl_evento', 'Shows · ao vivo'], ['estadio', 'Estádio · POV'], ['paraquedas_rio', 'Rio · paraquedismo']],
      deliv: ['Filme do show / videoclipe em 4K', 'Cortes verticais para Reels e TikTok', 'Fotos de palco e bastidores tratadas', 'Teaser de lançamento de 30s']
    },
    documentario: {
      label: 'Documentário', hero: 'drone_dji',
      refs: [['drone_obra', 'Drone · obra concluída'], ['after_1000milhas', 'Bastidores · 1000 Milhas'], ['drone_dji', 'Aéreo · drone']],
      deliv: ['Documentário / episódio em 4K', 'Entrevistas com áudio profissional', 'Imagens aéreas com drone', 'Cortes curtos para redes sociais', 'Arquivos brutos selecionados']
    },
    drone: {
      label: 'Aéreo · drone', hero: 'drone_dji',
      refs: [['drone_obra', 'Drone · obra concluída'], ['paraquedas_rio', 'Rio · do alto'], ['drone_dji', 'Interlagos · reta dos boxes']],
      deliv: ['Captação aérea em 4K', 'Vídeo editado de 60s com trilha', 'Fotos aéreas em alta resolução', 'Versão vertical para Reels']
    },
    institucional: {
      label: 'Institucional', hero: 'drone_obra',
      refs: [['drone_obra', 'Thalles Costa Engenharia'], ['tl_evento', 'TL Entretenimento'], ['porsche_718', 'Porsche 718 · RF Cars']],
      deliv: ['Filme institucional de 1–3 min em 4K', 'Versão curta de 30s para anúncios', 'Versão vertical 9:16', 'Imagens aéreas com drone', 'Fotos da equipe e da estrutura']
    }
  };

  var POSTER_EXCEPTIONS = { drone_obra: 'drone_obra.jpg' };

  function video(name) { return '/assets/video/prev/' + name + '.mp4'; }
  function poster(name) { return '/assets/ig/' + (POSTER_EXCEPTIONS[name] || name + '_f.jpg'); }

  // ---------- codificação (JSON → UTF-8 → base64url) ----------
  function encode(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decode(str) {
    try {
      var b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return sanitize(JSON.parse(new TextDecoder().decode(bytes)));
    } catch (e) {
      return null;
    }
  }

  // Aceita só os campos conhecidos, com tamanho limitado. Nada é tratado como HTML.
  function str(v, max) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
  function list(v, maxItems, maxLen) {
    if (!Array.isArray(v)) return [];
    return v.map(function (x) { return str(x, maxLen); }).filter(Boolean).slice(0, maxItems);
  }
  function isoDate(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : ''; }

  function sanitize(o) {
    if (!o || typeof o !== 'object') return null;
    var out = {
      v: 1,
      n: str(o.n, 40),
      c: str(o.c, 120),
      p: str(o.p, 140),
      k: CATS.hasOwnProperty(o.k) ? o.k : 'carros',
      m: str(o.m, 1200),
      e: list(o.e, 20, 200),
      l: str(o.l, 120),
      d: str(o.d, 120),
      z: str(o.z, 120),
      q: list(o.q, 12, 80),
      o: str(o.o, 1200),
      val: isoDate(o.val),
      t: isoDate(o.t)
    };
    if (!out.c || !out.p) return null;
    return out;
  }

  function fromHash(hash) {
    var m = /(?:^#|&)p=([A-Za-z0-9_-]+)/.exec(hash || '');
    return m ? decode(m[1]) : null;
  }

  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  function fmtDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return parseInt(p[2], 10) + ' ' + MESES[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function waLink(text, number) {
    return 'https://wa.me/' + (number || '') + '?text=' + encodeURIComponent(text);
  }

  window.ORC = {
    WA_NUMBER: WA_NUMBER, EQUIP: EQUIP, CATS: CATS,
    video: video, poster: poster,
    encode: encode, decode: decode, sanitize: sanitize, fromHash: fromHash,
    fmtDate: fmtDate, todayISO: todayISO, waLink: waLink
  };
})();
