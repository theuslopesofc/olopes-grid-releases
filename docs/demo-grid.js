/* OLOPES Grid — demo Grid Cut COMPARTILHADA (fonte única: vendas + download).
   Mexeu aqui, atualiza os dois. Versão única v1.0.30.

   Correção 2026-12-21 (fundo preto): a string do innerHTML tinha
   '"+BASE+"' DENTRO das aspas simples, virando texto literal no HTML —
   videoA/videoB ficavam com src="" e o background da cena A inválido,
   então só os blocos (poster da cena B, montados com concatenação certa)
   apareciam sobre o preto. Agora as URLs são montadas de verdade e há
   fallback garantido: poster da cena A sempre visível atrás do vídeo e
   poster da cena B em cada bloco até o frame do vídeo ser válido. */
(function () {
  var V = '1.0.30';
  var script = document.currentScript ||
    document.querySelector('script[src*="demo-grid.js"]');
  var src = (script && script.src) || '';
  var BASE = src ? src.replace(/demo-grid\.js.*$/, '') : '';
  var POSTER_A = BASE + 'cena-a-poster.jpg?v=' + V;
  var VIDEO_A = BASE + 'cena-a-relogio.mp4?v=' + V;
  var POSTER_B = BASE + 'cena-b-poster.jpg?v=' + V;
  var VIDEO_B = BASE + 'cena-b-paisagem.mp4?v=' + V;

  var CSS =
    '.demo{max-width:620px;margin:52px auto 0;border-radius:20px;overflow:hidden;border:1px solid #2c2c2c;background:#0a0a0a;position:relative;animation:demoPulso 3.2s ease-in-out infinite;text-align:left}' +
    '@keyframes demoPulso{0%,100%{box-shadow:0 34px 80px rgba(0,0,0,.65),0 0 0 0 rgba(255,42,0,0)}50%{box-shadow:0 34px 80px rgba(0,0,0,.65),0 0 44px 4px rgba(255,42,0,.35)}}' +
    '.demo .tela{position:relative;aspect-ratio:16/9;background:#1a0f08;overflow:hidden}' +
    '.demo .cenaA{position:absolute;inset:0;background-size:cover;background-position:center}' +
    '.demo .cenaA .posterA{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}' +
    '.demo .cenaA video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .4s}' +
    '.demo .cenaA video.tocando{opacity:1}' +
    '.demo .seloA,.demo .seloB{position:absolute;top:10px;z-index:3;color:#fff;font-weight:900;font-size:12px;letter-spacing:.12em;padding:5px 10px;border-radius:999px}' +
    '.demo .seloA{left:12px;background:rgba(0,0,0,.55)}' +
    '.demo .seloB{right:12px;background:#FF2A00;animation:cenaB 5.2s ease-in-out infinite}' +
    '@keyframes cenaB{0%,18%{opacity:0;transform:translateY(-8px)}32%,82%{opacity:1;transform:none}94%,100%{opacity:0}}' +
    '.demo .blocos{position:absolute;inset:0;z-index:2}' +
    '.demo .blocos i{position:absolute;background-repeat:no-repeat;border:1px solid rgba(0,0,0,.65);box-sizing:border-box;opacity:0;animation:entraLoop 5.2s cubic-bezier(.34,1.56,.64,1) infinite}' +
    '.demo .blocos i canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .3s}' +
    '.demo .blocos i canvas.pronto{opacity:1}' +
    '@keyframes entraLoop{0%{opacity:0}8%,84%{opacity:1}96%,100%{opacity:0}}' +
    '.demo .videoB{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;pointer-events:none}' +
    '.demo .modelos{padding:14px 16px 6px;background:#111}' +
    '.demo .modelos .rotulo{font-size:11px;font-weight:900;letter-spacing:.14em;color:#888;text-transform:uppercase;margin:0 0 8px}' +
    '.demo .pills{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}' +
    '.demo .pill{background:#1b1b1b;color:#ddd;border:1px solid #333;border-radius:12px;padding:8px 12px;font-weight:800;font-size:13px;cursor:pointer;display:inline-flex;align-items:center;gap:8px;font-family:inherit;transition:all .2s}' +
    '.demo .pill small{color:#888;font-weight:700}' +
    '.demo .pill:hover{border-color:#FF2A00;transform:translateY(-1px)}' +
    '.demo .pill.ativo{background:#FF2A00;border-color:#FF2A00;color:#fff;box-shadow:0 8px 22px rgba(255,42,0,.4)}' +
    '.demo .pill.ativo small{color:#ffd9d0}' +
    '.demo .mini{display:inline-grid;gap:1.5px;width:20px;height:14px}' +
    '.demo .mini i{background:currentColor;border-radius:1px;opacity:.85}' +
    '.demo .legenda{padding:15px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px;color:#999;font-size:14px;background:#111}' +
    '.demo .legenda b{color:#fff}' +
    '.demo .replay{background:#FF2A00;color:#fff;border:0;border-radius:10px;padding:10px 18px;font-weight:800;cursor:pointer;font-size:14px;font-family:inherit;transition:transform .2s;flex:none}' +
    '.demo .replay:active{transform:scale(.94)}';

  /* Frame válido = decodificado e não-preto. Amostra pequena; se o vídeo
     ainda não decodificou ou está num frame preto, quem aparece é o poster. */
  var amostra = document.createElement('canvas');
  amostra.width = 24; amostra.height = 14;
  var amostraCtx = amostra.getContext('2d', { willReadFrequently: true });
  function frameValido(video) {
    if (!video || video.readyState < 2 || !video.videoWidth) return false;
    try {
      amostraCtx.drawImage(video, 0, 0, amostra.width, amostra.height);
      var d = amostraCtx.getImageData(0, 0, amostra.width, amostra.height).data;
      var soma = 0, n = 0;
      for (var i = 0; i < d.length; i += 16) {
        soma += (d[i] + d[i + 1] + d[i + 2]) / 3; n++;
      }
      return n > 0 && (soma / n) > 10;
    } catch (e) {
      return false;
    }
  }

  function grade(cols, rows) {
    var a = [];
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++)
        a.push({ x: c / cols, y: r / rows, w: 1 / cols, h: 1 / rows });
    return a;
  }
  var LAYOUTS = [
    { nome: '2×2', cols: 2, rows: 2, cels: grade(2, 2) },
    { nome: '3×3', cols: 3, rows: 3, cels: grade(3, 3) },
    { nome: '3×1', cols: 3, rows: 1, cels: grade(3, 1) },
    { nome: '1×4', cols: 1, rows: 4, cels: grade(1, 4) },
    { nome: '4×2', cols: 4, rows: 2, cels: grade(4, 2) },
    { nome: '4×4', cols: 4, rows: 4, cels: grade(4, 4) },
    { nome: 'Misto', cols: 3, rows: 3, cels: [
      { x: 0, y: 0, w: .5, h: 2 / 3 }, { x: .5, y: 0, w: .5, h: 1 / 3 },
      { x: .5, y: 1 / 3, w: .25, h: 1 / 3 }, { x: .75, y: 1 / 3, w: .25, h: 1 / 3 },
      { x: 0, y: 2 / 3, w: 1 / 3, h: 1 / 3 }, { x: 1 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
      { x: 2 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 }
    ] }
  ];
  var ORDENS = ['Aleatória', 'Sequência', 'Centro → fora', 'Diagonal'];

  function initDemo(alvo) {
    if (!alvo || alvo.dataset.demoPronto) return;
    alvo.dataset.demoPronto = '1';
    if (!document.getElementById('demoGridCss')) {
      var st = document.createElement('style');
      st.id = 'demoGridCss';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    alvo.innerHTML =
      '<div class="demo"><div class="tela">' +
        '<div class="cenaA">' +
          '<img class="posterA" alt="" aria-hidden="true">' +
          '<video class="videoA" autoplay muted loop playsinline preload="auto"></video>' +
        '</div>' +
        '<span class="seloA">CENA A</span><span class="seloB">CENA B</span>' +
        '<video class="videoB" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>' +
        '<div class="blocos" aria-hidden="true"></div>' +
      '</div>' +
      '<div class="modelos">' +
        '<p class="rotulo">Troque o modelo da grade</p>' +
        '<div class="pills pillsLayout" role="group" aria-label="Modelo da grade"></div>' +
        '<p class="rotulo">Ordem dos blocos</p>' +
        '<div class="pills pillsOrdem" role="group" aria-label="Ordem dos blocos"></div>' +
      '</div>' +
      '<div class="legenda"><span><b>Grid Cut</b> · <span class="demoInfo">3×3 · 9 blocos · Aleatória</span></span>' +
      '<button type="button" class="replay">▶ Replay</button></div></div>';

    var demo = alvo.querySelector('.demo');
    var cenaA = demo.querySelector('.cenaA');
    var posterA = demo.querySelector('.posterA');
    var videoA = demo.querySelector('.videoA');
    var videoB = demo.querySelector('.videoB');
    var caixa = demo.querySelector('.blocos');
    var info = demo.querySelector('.demoInfo');

    /* Cena A visível desde o início: poster como fundo E como <img>.
       O vídeo só entra por cima quando estiver tocando com frame válido;
       se demorar/falhar, o poster continua — nunca preto. */
    cenaA.style.backgroundImage = 'url("' + POSTER_A + '")';
    posterA.src = POSTER_A;
    videoA.poster = POSTER_A;
    videoA.src = VIDEO_A;
    videoB.poster = POSTER_B;
    videoB.src = VIDEO_B;

    var layAtual = 1, ordAtual = 0, celulas = [];

    function mini(l) {
      var h = '<span class="mini" style="grid-template-columns:repeat(' + l.cols +
        ',1fr);grid-template-rows:repeat(' + l.rows + ',1fr)">';
      var n = l.nome === 'Misto' ? 7 : l.cols * l.rows;
      for (var i = 0; i < n; i++) h += '<i></i>';
      return h + '</span>';
    }
    var pillsL = demo.querySelector('.pillsLayout');
    var pillsO = demo.querySelector('.pillsOrdem');
    LAYOUTS.forEach(function (l, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill' + (i === layAtual ? ' ativo' : '');
      b.innerHTML = mini(l) + l.nome + ' <small>' + l.cels.length + ' blocos</small>';
      b.addEventListener('click', function () { layAtual = i; monta(); });
      pillsL.appendChild(b);
    });
    ORDENS.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill' + (i === ordAtual ? ' ativo' : '');
      b.textContent = o;
      b.addEventListener('click', function () { ordAtual = i; monta(); });
      pillsO.appendChild(b);
    });

    function ordemIdx(cels) {
      var idx = cels.map(function (_, i) { return i; });
      if (ordAtual === 0) {
        for (var i = idx.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = idx[i]; idx[i] = idx[j]; idx[j] = t;
        }
      } else if (ordAtual === 2) {
        idx.sort(function (a, b) {
          var ca = cels[a], cb = cels[b];
          return Math.hypot(ca.x + ca.w / 2 - .5, ca.y + ca.h / 2 - .5) -
                 Math.hypot(cb.x + cb.w / 2 - .5, cb.y + cb.h / 2 - .5);
        });
      } else if (ordAtual === 3) {
        idx.sort(function (a, b) {
          var ca = cels[a], cb = cels[b];
          return (ca.x + ca.y) - (cb.x + cb.y);
        });
      }
      return idx;
    }

    function monta() {
      var l = LAYOUTS[layAtual];
      pillsL.querySelectorAll('.pill').forEach(function (b, i) {
        b.classList.toggle('ativo', i === layAtual);
      });
      pillsO.querySelectorAll('.pill').forEach(function (b, i) {
        b.classList.toggle('ativo', i === ordAtual);
      });
      info.textContent = l.nome + ' · ' + l.cels.length + ' blocos · ' + ORDENS[ordAtual];
      caixa.innerHTML = '';
      celulas = [];
      var passo = Math.min(.16, 1.5 / l.cels.length);
      var ord = ordemIdx(l.cels), delay = {};
      ord.forEach(function (pos, i) { delay[pos] = i * passo; });
      l.cels.forEach(function (c, i) {
        var el = document.createElement('i');
        el.style.left = (c.x * 100) + '%';
        el.style.top = (c.y * 100) + '%';
        el.style.width = (c.w * 100) + '%';
        el.style.height = (c.h * 100) + '%';
        /* Poster da cena B no bloco: é o que aparece até o canvas do
           vídeo ter um frame válido — nunca um retângulo preto. */
        el.style.backgroundImage = 'url("' + POSTER_B + '")';
        el.style.backgroundSize = (100 / c.w) + '% ' + (100 / c.h) + '%';
        el.style.backgroundPosition =
          (c.w >= 1 ? 0 : c.x / (1 - c.w) * 100) + '% ' +
          (c.h >= 1 ? 0 : c.y / (1 - c.h) * 100) + '%';
        el.style.animationDelay = delay[i] + 's';
        var cv = document.createElement('canvas');
        el.appendChild(cv);
        celulas.push({ c: c, cv: cv, ctx: cv.getContext('2d'), pronto: false });
        caixa.appendChild(el);
      });
    }

    function confereVideoA() {
      if (!videoA.paused && frameValido(videoA)) {
        videoA.classList.add('tocando');
      } else if (videoA.error) {
        videoA.classList.remove('tocando');
      }
    }
    videoA.addEventListener('playing', confereVideoA);
    videoA.addEventListener('timeupdate', confereVideoA);
    videoA.addEventListener('error', function () {
      videoA.classList.remove('tocando');
    }, true);

    monta();
    demo.querySelector('.replay').addEventListener('click', monta);
    setInterval(function () {
      var r = demo.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0 && ordAtual === 0) monta();
    }, 5200);

    function desenha() {
      var r = demo.getBoundingClientRect();
      var vis = r.top < innerHeight && r.bottom > 0;
      if (vis) {
        if (videoA.paused) videoA.play().catch(function () {});
        if (videoB.paused) videoB.play().catch(function () {});
        confereVideoA();
        if (frameValido(videoB)) {
          var vw = videoB.videoWidth, vh = videoB.videoHeight;
          celulas.forEach(function (o) {
            var w = Math.max(2, Math.round(o.cv.clientWidth));
            var h = Math.max(2, Math.round(o.cv.clientHeight));
            if (o.cv.width !== w || o.cv.height !== h) {
              o.cv.width = w; o.cv.height = h; o.pronto = false;
              o.cv.classList.remove('pronto');
            }
            o.ctx.drawImage(videoB, o.c.x * vw, o.c.y * vh,
              o.c.w * vw, o.c.h * vh, 0, 0, w, h);
            if (!o.pronto) {
              o.pronto = true;
              o.cv.classList.add('pronto');
            }
          });
        }
        /* Sem frame válido do videoB: canvas continua transparente e o
           poster da cena B de cada bloco é o que se vê. */
      } else {
        if (!videoA.paused) videoA.pause();
        if (!videoB.paused) videoB.pause();
      }
      requestAnimationFrame(desenha);
    }
    requestAnimationFrame(desenha);
  }

  function initTodas() {
    document.querySelectorAll('[data-demo-grid]').forEach(initDemo);
  }
  initTodas();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTodas);
  }
})();
