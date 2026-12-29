/* nix27_perfumes: efectos cinematográficos (humo, polvo dorado, frases, aparecer al hacer scroll,
   estante de destacados y ficha inmersiva). Es independiente: si lo quitas, la tienda sigue funcionando. */
(function () {
  'use strict';
  var doc = document, reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return doc.getElementById(id); };

  /* ---------- Polvo dorado de fondo (toda la página) ---------- */
  function polvo() {
    if (reducir) return;
    var c = doc.createElement('canvas'); c.id = 'polvo'; c.setAttribute('aria-hidden', 'true');
    doc.body.insertBefore(c, doc.body.firstChild);
    var x = c.getContext('2d'), W, H, ps = [], N = window.innerWidth < 700 ? 22 : 42;
    function medir() { W = c.width = innerWidth; H = c.height = innerHeight; }
    medir(); addEventListener('resize', medir);
    for (var i = 0; i < N; i++) ps.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4, v: Math.random() * .25 + .08, a: Math.random() * .6 + .2, o: Math.random() * 6 });
    var t = 0;
    (function paso() {
      if (!doc.hidden) {
        t += .01; x.clearRect(0, 0, W, H);
        ps.forEach(function (p) {
          p.y -= p.v; p.x += Math.sin(t + p.o) * .25;
          if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
          x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283);
          x.fillStyle = 'rgba(240,214,138,' + (p.a * (.55 + .45 * Math.sin(t * 3 + p.o))) + ')'; x.fill();
        });
      }
      requestAnimationFrame(paso);
    })();
  }

  /* ---------- Humo en la portada ---------- */
  function humoEn(c, cols) {
    if (!c || reducir) return;
    var x = c.getContext('2d'), W, H, bl = [], mx = 0, my = 0;
    function medir() { var r = c.parentNode.getBoundingClientRect(); W = c.width = Math.round(r.width / 2); H = c.height = Math.round(r.height / 2); }
    medir(); addEventListener('resize', medir);
    cols = cols || ['205,154,51', '240,214,138', '70,120,210', '255,255,255'];
    for (var i = 0; i < 12; i++) bl.push({ x: Math.random(), y: Math.random(), r: .18 + Math.random() * .26, vx: (Math.random() - .5) * .00018, vy: -.00012 - Math.random() * .00022, c: cols[i % 4], a: .05 + Math.random() * .08, o: Math.random() * 6 });
    c.parentNode.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; });
    var t = 0, vis = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(c);
    (function paso() {
      if (vis && !doc.hidden) {
        t += 1; x.clearRect(0, 0, W, H);
        bl.forEach(function (b) {
          b.x += b.vx * 16 + Math.sin(t * .004 + b.o) * .0004; b.y += b.vy * 16;
          if (b.y < -.3) { b.y = 1.3; b.x = Math.random(); }
          var px = (b.x + mx * .06) * W, py = (b.y + my * .06) * H, r = b.r * Math.max(W, H);
          var g = x.createRadialGradient(px, py, 0, px, py, r);
          g.addColorStop(0, 'rgba(' + b.c + ',' + b.a + ')'); g.addColorStop(1, 'rgba(' + b.c + ',0)');
          x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
        });
      }
      requestAnimationFrame(paso);
    })();
  }

  function humo() { humoEn($('humo')); }

  /* ---------- Frases que rotan ---------- */
  function frases() {
    var fs = doc.querySelectorAll('.frases .frase'); if (fs.length < 2) return;
    var i = 0; fs[0].classList.add('activa');
    if (reducir) return;
    setInterval(function () { fs[i].classList.remove('activa'); i = (i + 1) % fs.length; fs[i].classList.add('activa'); }, 4600);
  }

  /* ---------- Aparecer al hacer scroll ---------- */
  var io = null;
  function revelar() {
    if (!('IntersectionObserver' in window) || reducir) return;
    io = io || new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    doc.querySelectorAll('.fila__cab, .vitrina__cab, .carril > *, .categorias__grid > *, .pedir .contenedor, .confianza .contenedor, .faq .contenedor, .decant, .pieza, .vuelve .contenedor, .cerca__cab, .grid > *').forEach(function (el) {
      if (el.classList.contains('rev')) return;
      el.classList.add('rev'); io.observe(el);
    });
    doc.querySelectorAll('.detalle').forEach(function (el) { if (!el.dataset.o) { el.dataset.o = 1; io.observe(el); } });
  }
  var pendiente = 0;
  function programar() { clearTimeout(pendiente); pendiente = setTimeout(function () { revelar(); aplicarRecortes(); }, 120); }


  /* ---------- Pasarela: los perfumes cambian al bajar ---------- */
  function pasarela(D) {
    var sec = $('pasarela'); if (!sec) return;
    fetch('data/pasarela.json').then(function (r) { return r.json(); }).then(function (d) {
      var L = (d.perfumes || []).map(function (x) { return { x: x, p: D.porId[x.catalogoId] }; }).filter(function (o) { return o.p; });
      if (L.length < 2) return;
      sec.hidden = false;
      var esc = $('pasarela-escena'), inf = $('pasarela-info'), pts = $('pasarela-puntos'), mar = sec.querySelector('.pasarela__marca'), fon = sec.querySelector('.pasarela__fondo'), pista = sec.querySelector('.pasarela__pista');
      var E = D.esc;
      esc.innerHTML = L.map(function (o) { return '<div class="pasarela__f" style="--g:' + o.x.glow + '"><img src="assets/pasarela/' + o.x.recorte + '" alt="' + E(o.p.marca + ' ' + o.p.nombre) + '"></div>'; }).join('');
      inf.innerHTML = L.map(function (o) { return '<div class="pasarela__t"><small>' + E(o.p.marca) + '</small><strong>' + E(o.p.nombre) + '</strong><a class="btn btn--oro" href="' + D.enlace(o.p) + '">Ver este perfume</a></div>'; }).join('');
      var FR = ['La estela <em>se queda</em> cuando vos te vas.', 'Un aroma que <em>se nota</em> al entrar.', 'Elegí el que <em>te represente.</em>', 'Fresco, <em>intenso</em>, inolvidable.', 'Para que <em>te recuerden.</em>', 'Una nota que <em>no se olvida.</em>', 'Tu firma, <em>sin decir nada.</em>', 'Que hable <em>por vos.</em>', 'Un aroma, <em>mil recuerdos.</em>', 'Lo que dejás <em>al pasar.</em>'];
      mar.innerHTML = L.map(function (o, i) { return '<span>' + FR[i % FR.length] + '</span>'; }).join('');
      pts.innerHTML = L.map(function () { return '<i></i>'; }).join('');
      var fs = esc.children, ts = inf.children, ms = mar.children, ds = pts.children, n = L.length, last = -1;
      /* humo de polvo entre perfumes */
      var c = $('pasarela-polvo'), x = c.getContext('2d'), W, H, vis = false, puf = [], fase = 0, col = '201,162,74';
      function med() { W = c.width = Math.round(c.clientWidth / 2); H = c.height = Math.round(c.clientHeight / 2); }
      med(); addEventListener('resize', med);
      for (var i = 0; i < 26; i++) puf.push({ x: Math.random(), y: .25 + Math.random() * .6, r: .18 + Math.random() * .3, v: .5 + Math.random(), o: Math.random() * 6 });
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(sec);
      var prog = 0, burstT = -1, burstK = 0, wt = [];
      var cort = doc.createElement('div'); cort.className = 'pasarela__cortina'; c.parentNode.insertBefore(cort, c);
      var rayos = []; for (var q = 0; q < 90; q++) rayos.push({ a: (q / 89 - .5) * 2.5 + (Math.random() - .5) * .08, l: .45 + Math.random() * .55, w: 1 + Math.random() * 7, d: Math.random() * .25 });
      (function paso() {
        requestAnimationFrame(paso); if (!vis) return;
        x.clearRect(0, 0, W, H);
        return;
        if (fase < .01) return;
        var bt = Math.max(0, burstT), g0 = 1 - Math.pow(1 - bt, 2.4), ox = W * .58, oy = H * .78;
        x.globalCompositeOperation = 'lighter';
        var gl = x.createRadialGradient(ox, oy, 0, ox, oy, H * .7 * g0 + 10);
        gl.addColorStop(0, 'rgba(255,255,255,' + (.55 * fase) + ')'); gl.addColorStop(.5, 'rgba(255,255,255,' + (.16 * fase) + ')'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = gl; x.fillRect(0, 0, W, H);
        for (var f = 0; f < 52; f++) {
          var fa = (f / 51 - .5) * 2.2 + Math.sin(f * 12.9) * .12, fl = (.12 + (Math.abs(Math.sin(f * 7.3)) * .5)) * H * (.4 + g0 * 1.1), fx = ox + Math.sin(fa) * fl * (.6 + g0), fy = oy - Math.cos(fa) * fl * .9 + Math.sin(f) * 8, fr = (.14 + Math.abs(Math.sin(f * 3.7)) * .2) * H * (.5 + g0);
          var gp = x.createRadialGradient(fx, fy, 0, fx, fy, fr); gp.addColorStop(0, 'rgba(255,255,255,' + (.5 * fase) + ')'); gp.addColorStop(.6, 'rgba(240,244,255,' + (.16 * fase) + ')'); gp.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = gp; x.fillRect(fx - fr, fy - fr, fr * 2, fr * 2);
        }
        rayos.forEach(function (r) {
          var gg = Math.max(0, Math.min(1, (g0 - r.d) / (1 - r.d))), L2 = r.l * H * 1.05 * gg; if (L2 < 2) return;
          var ex = ox + Math.sin(r.a) * L2, ey = oy - Math.cos(r.a) * L2, mx = ox + Math.sin(r.a) * L2 * .35, my = oy - Math.cos(r.a) * L2 * .35;
          var gr = x.createLinearGradient(mx, my, ex, ey); gr.addColorStop(0, 'rgba(255,255,255,' + (.8 * fase) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          x.strokeStyle = gr; x.lineWidth = r.w * (1 - gg * .4); x.lineCap = 'round'; x.beginPath(); x.moveTo(mx, my); x.lineTo(ex, ey); x.stroke();
        });
        x.globalCompositeOperation = 'source-over';
      })();
      /* ingredientes que caen alrededor del frasco, atados al scroll */
      var capaA = doc.createElement('div'), capaF = doc.createElement('div'); capaA.className = 'pasarela__ing'; capaF.className = 'pasarela__ing pasarela__ing--f';
      esc.parentNode.insertBefore(capaA, esc); esc.parentNode.insertBefore(capaF, esc.nextSibling);
      var par = [], movil = innerWidth < 700, NP = movil ? 6 : 9;
      function sem(i) { var v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
      L.forEach(function (o, k) {
        var im = o.x.ing || []; if (!im.length) return;
        for (var i = 0; i < NP; i++) {
          var fr = i % 3 === 0, lado = fr ? 1 : (i % 2 ? 1 : -1), el = doc.createElement('img');
          el.src = 'assets/pasarela/ing/' + im[i % im.length] + '.webp'; el.alt = ''; el.decoding = 'async';
          var h = fr ? 15 + sem(k * 31 + i) * 8 : 8 + sem(k * 31 + i) * 9;
          el.style.height = (movil ? h * .7 : h) + 'vh'; if (!fr) el.style.filter = 'blur(1.6px) drop-shadow(0 10px 8px rgba(30,30,40,.18))';
          (fr ? capaF : capaA).appendChild(el);
          par.push({ el: el, k: k, x: lado * (14 + sem(k * 17 + i * 5) * 30) + (fr ? lado * 4 : 0), ph: sem(k * 13 + i * 7), sp: .55 + sem(k * 3 + i) * .7, r0: sem(k + i * 9) * 360, rs: (sem(k * 5 + i) - .5) * 3, sw: 1 + sem(i + k) * 2.5 });
        }
      });
      var bur = [], onda = doc.createElement('div'); onda.className = 'pasarela__onda'; capaF.appendChild(onda);
      for (var b = 0; b < n; b++) {
        var ids = (L[b].x.ing || []).concat(L[(b + 1) % n].x.ing || []); if (!ids.length) continue;
        for (var i = 0; i < (movil ? 10 : 16); i++) {
          var el = doc.createElement('img'); el.src = 'assets/pasarela/ing/' + ids[i % ids.length] + '.webp'; el.alt = '';
          el.style.height = ((movil ? 6 : 9) + sem(b * 19 + i) * (movil ? 7 : 11)) + 'vh'; capaF.appendChild(el);
          bur.push({ el: el, b: b, an: (i / 16) * 6.283 + sem(b + i * 3) * .6, v: .55 + sem(b * 7 + i) * .7, r0: sem(i + b) * 360, rs: (sem(i * 5 + b) - .5) * 700 });
        }
      }
      var mx = 0, my = 0;
      sec.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
      L.forEach(function (o, k) {
        var im = o.x.ing || []; if (!im.length) return;
        for (var j = 0; j < (movil ? 2 : 4); j++) {
          var el = doc.createElement('img'); el.src = 'assets/pasarela/ing/' + im[(j + 1) % im.length] + '.webp'; el.alt = '';
          el.style.height = ((movil ? 22 : 36) + sem(k * 11 + j * 3) * (movil ? 12 : 26)) + 'vh'; el.style.filter = 'blur(' + (3 + sem(j + k) * 4).toFixed(1) + 'px)'; capaF.appendChild(el);
          par.push({ el: el, k: k, big: 1, x: (j % 2 ? 1 : -1) * (26 + sem(k * 5 + j) * 18), ph: sem(k * 7 + j * 2), sp: .5 + sem(k + j * 4) * .6, r0: sem(j * 9 + k) * 360, rs: (sem(j * 2 + k) - .5) * 2, sw: 2 + sem(j) * 3 });
        }
      });
      (function caer() {
        requestAnimationFrame(caer); if (!vis) return;
        var t = performance.now() / 1000;
        for (var i = 0; i < par.length; i++) {
          var p = par[i], al = wt[p.k] || 0;
          if (al < .01) { if (p.o !== 0) { p.el.style.opacity = 0; p.o = 0; } continue; }
          var yv, xv, rot;
          if (p.big) { yv = 48 + Math.sin(t * .17 * p.sp + p.ph * 9) * 30 - my * 6; xv = p.x + Math.sin(t * .13 * p.sp + p.ph * 5) * p.sw + mx * 7; rot = p.r0 + t * 5 * p.rs; }
          else { yv = ((p.ph * 130 + p.k * 37 + t * p.sp * 9) % 130) - 18; xv = p.x + Math.sin(t * .5 * p.sp + p.ph * 9) * p.sw + mx * 2.5; rot = p.r0 + yv * p.rs * 3 + t * 8 * p.rs; }
          p.el.style.opacity = (ease(al) * (p.big ? .9 : .96)).toFixed(3); p.o = 1;
          p.el.style.transform = 'translate3d(' + xv.toFixed(2) + 'vw,' + yv.toFixed(2) + 'vh,0) rotate(' + rot.toFixed(1) + 'deg)';
        }
        var bt = burstT;
        for (var j = 0; j < bur.length; j++) {
          var u = bur[j];
          if (bt < 0 || u.b !== burstK) { if (u.o !== 0) { u.el.style.opacity = 0; u.o = 0; } continue; }
          var d2 = (1 - Math.pow(1 - bt, 2.2)) * (movil ? 38 : 52) * u.v, al2 = Math.sin(bt * Math.PI);
          u.el.style.opacity = Math.min(1, al2 * 1.3).toFixed(3); u.o = 1;
          u.el.style.transform = 'translate3d(' + (Math.cos(u.an) * d2 * (movil ? .9 : 1)).toFixed(2) + 'vw,' + (50 + Math.sin(u.an) * d2 * .75 - 8).toFixed(2) + 'vh,0) rotate(' + (u.r0 + u.rs * bt).toFixed(0) + 'deg) scale(' + (.35 + bt * .9).toFixed(2) + ')';
        }
        if (bt >= 0) { onda.style.opacity = (1 - bt).toFixed(2); onda.style.transform = 'translate(-50%,-50%) scale(' + (.15 + bt * 3.2).toFixed(2) + ')'; } else onda.style.opacity = 0;
      })();
      function hex3(h) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h); return m ? parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) : '201,162,74'; }
      function ease(t) { return t * t * (3 - 2 * t); }
      var fons = doc.createElement('div'); fons.className = 'pasarela__fondos'; fon.parentNode.insertBefore(fons, fon);
      fons.innerHTML = L.map(function (o) { var g = o.x.glow; return '<div style="background:radial-gradient(ellipse 70% 80% at 58% 58%,color-mix(in srgb,' + g + ' 78%,#fff) 0%,color-mix(in srgb,' + g + ' 38%,#fff) 52%,#fff 100%)"></div>'; }).join('');
      var fo = fons.children;
      var POS = [{ x: 48, y: 62, l: 1 }, { x: 69, y: 40, l: 0 }, { x: 69, y: 70, l: 0 }];
      var etqs = doc.createElement('div'); etqs.className = 'pasarela__etqs'; esc.parentNode.insertBefore(etqs, esc.nextSibling);
      etqs.innerHTML = L.map(function (o) { return '<div class="g">' + (o.x.etq || []).map(function (t, i) { var q = POS[i % 3]; return '<span class="etq' + (q.l ? '' : ' etq--r') + '" style="' + (q.l ? 'right:' + (100 - q.x) : 'left:' + q.x) + 'vw;top:' + q.y + 'vh;--d:' + (i * .22 + .2) + 's"><b>' + E(t) + '</b><i></i></span>'; }).join('') + '</div>'; }).join('');
      var gs = etqs.children;
      var cur = 0, tgt = 0, trans = false, tIni = performance.now(), HOLD = 4600, TR = 2000;
      function ir(j) { if (trans || j === cur) return; tgt = j; trans = true; tIni = performance.now(); burstK = cur; }
      Array.prototype.forEach.call(ds, function (d, j) { d.addEventListener('click', function () { ir(j); }); });
      function pintar(e, trn) {
        for (var q = 0; q < n; q++) gs[q].className = (!trn && q === cur) ? 'g on' : 'g';
        for (var k = 0; k < n; k++) {
          var dd = trn ? (k === cur ? e : k === tgt ? -(1 - e) : 3) : (k === cur ? 0 : 3);
          var a = Math.max(0, 1 - Math.abs(dd) * 1.7), ee = ease(a);
          wt[k] = Math.max(0, 1 - Math.abs(dd) * 1.5); fo[k].style.opacity = ease(Math.max(0, 1 - Math.abs(dd) * 1.15));
          var sc = .55 + .45 * ee + (dd > 0 ? dd * .5 : 0);
          fs[k].style.opacity = ee;
          fs[k].style.transform = 'translate3d(' + (dd * 28).toFixed(1) + 'vw,' + (dd * -30).toFixed(1) + 'vh,0) rotateY(' + (dd * -55).toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
          var at = Math.max(0, 1 - Math.abs(dd) * 2.6);
          ts[k].style.opacity = at; ts[k].style.transform = 'translateY(' + (dd * -40).toFixed(1) + 'px)'; ts[k].style.pointerEvents = at > .6 ? 'auto' : 'none';
          ms[k].style.opacity = Math.max(0, 1 - Math.abs(dd) * 2.4);
          ms[k].style.transform = 'translateX(' + (dd * -38).toFixed(1) + 'vw) scale(' + (1 + Math.abs(dd) * .15).toFixed(3) + ')';
        }
      }
      function marcar(idx) {
        if (idx === last) return; last = idx; col = hex3(L[idx].x.glow); sec.style.setProperty('--pg', L[idx].x.glow);
        for (var j = 0; j < n; j++) ds[j].className = j === idx ? 'on' : '';
      }
      marcar(0); pintar(0, false);
      (function reloj() {
        requestAnimationFrame(reloj); if (!vis) { tIni = performance.now() - (trans ? 0 : 0); return; }
        var ahora = performance.now();
        if (!trans) { burstT = -1; fase = 0; if (ahora - tIni > HOLD) ir((cur + 1) % n); else return; }
        var u = Math.min(1, (ahora - tIni) / TR), e = ease(u);
        burstT = u; fase = Math.sin(u * Math.PI); pintar(e, true); marcar(u > .5 ? tgt : cur);
        if (u >= 1) { cur = tgt; trans = false; tIni = ahora; burstT = -1; fase = 0; pintar(0, false); }
      })();
    }).catch(function () {});
  }


  /* ---------- Extras de la página: contadores, títulos, palabra gigante, pasos ---------- */
  function extras() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; var el = e.target; io.unobserve(el);
        if (el.matches('.nosotros__datos b')) {
          var m = /^(\D*)(\d+)(\D*)$/.exec(el.textContent.trim()); if (!m || reducir) return;
          var meta = +m[2], t0 = performance.now();
          (function paso(t) { var u = Math.min(1, (t - t0) / 1600), v = Math.round(meta * (1 - Math.pow(1 - u, 3))); el.textContent = m[1] + v + m[3]; if (u < 1) requestAnimationFrame(paso); })(t0);
        } else if (el.classList.contains('pasos')) { el.classList.add('vis'); }
        else { el.classList.add('h2v'); }
      });
    }, { threshold: .35 });
    doc.querySelectorAll('.nosotros__datos b').forEach(function (b) { io.observe(b); });
    doc.querySelectorAll('.fila__cab h2,.destacados__cab h2,.pedir__intro h2,.confianza__cab h2,.cta-final h2,.nosotros__texto h2,.resenas__cab h2').forEach(function (h) {
      if (h.children.length || h.dataset.pw) return; h.dataset.pw = '1';
      h.innerHTML = h.textContent.trim().split(/\s+/).map(function (w, i) { return '<span class="pw" style="--w:' + i + '">' + w + '</span>'; }).join(' ');
      io.observe(h);
    });
    var pl = $('pasos-lista'); if (pl) io.observe(pl);
    var g = $('gigante-txt');
    if (g) {
      var ajustar = function () { g.style.fontSize = '100px'; var w = g.scrollWidth || 1; g.style.fontSize = (100 * (g.parentNode.clientWidth * .96) / w).toFixed(1) + 'px'; };
      ajustar(); addEventListener('resize', ajustar); if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
      io.observe(g); 
    }
    var cta = $('cta-final'); if (cta) { var h2 = cta.querySelector('h2'); }
  }


  /* ---------- NIX27 formado con frascos ---------- */
  function nixFrascos() {
    var host = $('nix-frascos'); if (!host) return;
    Promise.all([fetch('data/destacados.json').then(function (r) { return r.json(); }), fetch('data/pasarela.json').then(function (r) { return r.json(); })]).then(function (r) {
      var imgs = (r[0].perfumes || []).map(function (x) { return 'assets/destacados/' + x.recorte; })
        .concat((r[1].perfumes || []).map(function (x) { return 'assets/pasarela/' + x.recorte; }));
      var vis = false, ult = 0;
      function armar() {
        var W = host.clientWidth; if (!W) return;
        var sx = Math.max(W / 80, 8), sy = sx * 1.9, bh = sy * 1.12;
        var cols = Math.floor(W / sx), F = '900 100px Arial Black, Arial, sans-serif';
        var m = document.createElement('canvas').getContext('2d'); m.font = F;
        var fs = 100 * cols * .98 / m.measureText('NIX27').width, rows = Math.ceil(fs * .74) + 2;
        var cv = document.createElement('canvas'); cv.width = cols; cv.height = rows;
        var cx = cv.getContext('2d'); cx.fillStyle = '#000'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
        cx.font = '900 ' + fs + 'px Arial Black, Arial, sans-serif';
        cx.fillText('NIX27', cols / 2, rows - 1);
        var d = cx.getImageData(0, 0, cols, rows).data, html = '', n = 0;
        for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
          if (d[(y * cols + x) * 4 + 3] < 140) continue;
          var px = (x + .5) * sx + (W - cols * sx) / 2, py = (y + 1) * sy;
          var dx = (Math.random() - .5) * W * .5, dy = -(120 + Math.random() * 260), rot = (Math.random() - .5) * 140;
          html += '<img class="nb" alt="" src="' + imgs[(n * 7 + y * 3 + x) % imgs.length] + '" style="left:' + px.toFixed(1) + 'px;top:' + (py - bh).toFixed(1) + 'px;height:' + bh.toFixed(1) + 'px;--dx:' + dx.toFixed(0) + 'px;--dy:' + dy.toFixed(0) + 'px;--r:' + rot.toFixed(0) + 'deg;--d:' + (x * 22 + Math.random() * 300).toFixed(0) + 'ms">';
          n++;
        }
        host.style.height = (rows * sy + 8) + 'px'; host.innerHTML = html; host.classList.remove('vis');
        if (vis) requestAnimationFrame(function () { requestAnimationFrame(function () { host.classList.add('vis'); }); });
      }
      armar();
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !vis) { vis = true; host.classList.add('vis'); } }); }, { threshold: .25 });
      io.observe(host);
      addEventListener('resize', function () { clearTimeout(ult); ult = setTimeout(armar, 250); });
    });
  }

  /* ---------- Portada: frascos recortados ---------- */
  function heroFrascos(D) {
    var host = $('hero-vitrinas'); if (!host) return;
    fetch('data/portada.json').then(function (r) { return r.json(); }).then(function (d) {
      var E = D.esc;
      var html = (d.perfumes || []).map(function (x, i) {
        var p = x.catalogoId ? D.porId[x.catalogoId] : null, href = p ? D.enlace(p) : '#catalogo', nom = p ? p.marca + ' ' + p.nombre : (x.nombre || '');
        return '<a class="frasco frasco--c" data-cine="1" href="' + href + '" style="--i:' + i + '" aria-label="Ver ' + E(nom) + '"><img src="assets/portada/' + x.recorte + '" alt="' + E(nom) + '"></a>';
      }).join('');
      if (!html) return;
      var obs = new MutationObserver(poner);
      function poner() { if (host.firstElementChild && host.firstElementChild.dataset.cine) return; obs.disconnect(); host.innerHTML = html; obs.observe(host, { childList: true }); }
      poner();
    }).catch(function () {});
  }

  /* ---------- Árabes destacados y Frascos de cerca ---------- */
  function destacados(D) {
    var host = $('destacados-estante'); if (!host) return;
    fetch('data/destacados.json').then(function (r) { return r.json(); }).then(function (d) {
      var lista = (d.perfumes || []).map(function (x) { return { x: x, p: D.porId[x.catalogoId] }; }).filter(function (o) { return o.p; });
      if (!lista.length) return;
      $('destacados').hidden = false;
      host.innerHTML = lista.map(function (o) {
        var p = o.p, E = D.esc;
        var nt = D.notas ? D.notas(p) : null, sal = nt && nt.salida && nt.salida.length ? 'Salida: ' + nt.salida.slice(0, 3).join(', ') + '.' : '';
        var tx = (p.descripcion || '').trim();
        return '<article class="pieza" tabindex="0" role="button" aria-pressed="false" aria-label="Girar ' + E(p.marca + ' ' + p.nombre) + '" style="--glow:' + o.x.glow + '"><div class="pieza__giro">' +
          '<div class="pieza__cara"><div class="pieza__escena"><img src="assets/destacados/' + o.x.recorte + '" alt="' + E(p.marca + ' ' + p.nombre) + '" loading="lazy"></div>' +
          '<div class="pieza__info"><span class="pieza__marca">' + E(p.marca) + '</span><h3 class="pieza__nombre">' + E(p.nombre) + '</h3>' +
          '<div class="pieza__pie">' + D.precio(p) + '<button class="btn-agregar" type="button" data-agregar="' + p.id + '" aria-label="Agregar ' + E(p.marca + ' ' + p.nombre) + ' a mi pedido">Agregar</button></div></div></div>' +
          '<div class="pieza__cara pieza__dorso"><span class="pieza__marca">' + E(p.marca) + '</span><h3 class="pieza__nombre">' + E(p.nombre) + '</h3>' +
          (tx ? '<p class="pieza__desc">' + E(tx) + '</p>' : '') + (sal ? '<p class="pieza__notas">' + E(sal) + '</p>' : '') +
          '<div class="pieza__pie pieza__pie--d"><a class="pieza__ver" href="' + D.enlace(p) + '">Ver perfume ›</a><button class="btn-agregar" type="button" data-agregar="' + p.id + '" aria-label="Agregar ' + E(p.marca + ' ' + p.nombre) + ' a mi pedido">Agregar</button></div></div></div></article>';
      }).join('');
      if (!host.dataset.giro) {
        host.dataset.giro = '1';
        host.addEventListener('click', function (e) { if (e.target.closest('a,button')) return; var a = e.target.closest('.pieza'); if (a) { var on = a.classList.toggle('girada'); a.setAttribute('aria-pressed', on); } });
        host.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('pieza')) { e.preventDefault(); e.target.click(); } });
      }
      var cer = $('cerca-fila');
      if (cer) {
        $('cerca').hidden = false;
        cer.innerHTML = lista.filter(function (o) { return o.x.cerca; }).map(function (o) {
          var p = o.p, E = D.esc;
          return '<a class="detalle" href="' + D.enlace(p) + '" style="--glow:' + o.x.glow + ';--foco:' + o.x.foco + '"><img src="assets/destacados/' + o.x.recorte + '" alt="Detalle de ' + E(p.marca + ' ' + p.nombre) + '" loading="lazy"><span>' + E(p.nombre) + '</span></a>';
        }).join('');
      }
      programar();
    }).catch(function () { /* sin destacados.json la sección simplemente no sale */ });
  }

  /* ---------- Ficha inmersiva: el resplandor toma el color del frasco ---------- */
  function resplandor() {
    var pag = $('pagina-perfume'); if (!pag) return;
    var img = pag.querySelector('.producto__foto img'); if (!img) return;
    function leer() {
      try {
        var c = doc.createElement('canvas'); c.width = c.height = 40; var x = c.getContext('2d');
        x.drawImage(img, 0, 0, 40, 40); var d = x.getImageData(0, 0, 40, 40).data, r = 0, g = 0, b = 0, n = 0;
        for (var i = 0; i < d.length; i += 4) {
          var mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
          var s = mx ? (mx - mn) / mx : 0, v = mx / 255;
          if (s > .28 && v > .3 && v < .95) { var w = s * s; r += d[i] * w; g += d[i + 1] * w; b += d[i + 2] * w; n += w; }
        }
        if (n) pag.style.setProperty('--glow', 'rgb(' + Math.round(r / n) + ',' + Math.round(g / n) + ',' + Math.round(b / n) + ')');
      } catch (e) { /* si el navegador no deja leer la foto, queda el dorado */ }
    }
    if (img.complete && img.naturalWidth) leer(); else img.addEventListener('load', leer, { once: true });
  }


  /* ---------- Ficha inmersiva: escena con nombre gigante, frasco y notas flotando ---------- */
  var POS = [[2, 14, 104], [86, 8, 88], [-2, 56, 86], [90, 50, 104], [12, 86, 90], [80, 88, 78], [44, -2, 70], [56, 96, 72]];
  var GRUPO = { salida: 'Salida', corazon: 'Corazón', fondo: 'Fondo' };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function rgbDe(col) { var m = /(\d+)\D+(\d+)\D+(\d+)/.exec(col); return m ? m[1] + ',' + m[2] + ',' + m[3] : '205,154,51'; }
  var videos = null;
  function escena(D, destacadosMap) {
    var pag = $('pagina-perfume'), p = D.actual; if (!pag || !p || pag.querySelector('.escena')) return;
    var cont = pag.querySelector('.contenedor'); if (!cont) return;
    var E = D.esc, n = D.notas(p), meds = [];
    if (n) ['salida', 'corazon', 'fondo'].forEach(function (g) {
      (n[g] || []).forEach(function (nombre) { var f = D.fotoNota(nombre); if (f) meds.push({ g: g, nombre: nombre, f: f }); });
    });
    // reparte: primero una de cada grupo, luego el resto, hasta 8
    var elegidas = [], usadas = {};
    ['salida', 'corazon', 'fondo'].forEach(function (g) { var m = meds.filter(function (x) { return x.g === g; })[0]; if (m) { elegidas.push(m); usadas[m.f] = 1; } });
    meds.forEach(function (m) { if (elegidas.length < 8 && !usadas[m.f]) { elegidas.push(m); usadas[m.f] = 1; } });
    var rec = destacadosMap[p.id];
    var imgSrc = rec ? 'assets/destacados/' + rec : (cont.querySelector('.producto__foto img') || {}).src;
    var bot = imgSrc ? '<img class="escena__frasco' + (rec ? ' escena__frasco--recorte' : '') + '" src="' + imgSrc + '" alt="' + E(p.marca + ' ' + p.nombre) + '">' : '';
    var partes = p.nombre.split(' '), mitad = partes.length > 2 ? Math.ceil(partes.length / 2) : 1;
    var nombre = partes.length > 1 ? E(partes.slice(0, mitad).join(' ')) + '<br>' + E(partes.slice(mitad).join(' ')) : E(p.nombre);
    var med = elegidas.map(function (m, i) {
      var q = POS[i];
      return '<div class="med" style="--x:' + q[0] + '%;--y:' + q[1] + '%;--s:' + q[2] + 'px;--i:' + i + ';--pr:' + (.4 + (i % 4) * .25) + '"><div class="med__in"><img src="assets/notas/' + m.f + '.jpg" alt=""><span class="med__t"><small>' + GRUPO[m.g] + '</small>' + E(cap(m.nombre)) + '</span></div></div>';
    }).join('');
    var tam = p.ml && p.tipo !== 'Set' ? '<span class="escena__ml">' + p.ml + ' ml</span>' : '';
    var el = doc.createElement('section'); el.className = 'escena';
    var vid = videos && videos[p.id] ? '<video class="escena__video" src="assets/video/' + videos[p.id] + '.mp4" poster="assets/video/' + videos[p.id] + '.jpg" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video><span class="escena__velo" aria-hidden="true"></span>' : '';
    if (vid) el.className += ' escena--video';
    el.innerHTML = vid + '<canvas class="escena__humo" aria-hidden="true"></canvas>' +
      '<div class="escena__texto"><p class="escena__marca">' + E(p.marca) + '</p><h2 class="escena__nombre">' + nombre + '</h2>' +
      '<div class="escena__compra"><div class="escena__precio">' + D.precio(p) + tam + '</div>' +
      '<button class="btn btn--oro escena__btn" type="button" data-agregar="' + p.id + '">Agregar a mi pedido</button></div>' +
      (elegidas.length ? '<p class="escena__ayuda">Las notas que vas a sentir, en orden: salida, corazón y fondo.</p>' : '') + '</div>' +
      '<div class="escena__centro">' + bot + med + '</div>';
    cont.insertBefore(el, cont.querySelector('.migas') ? cont.querySelector('.migas').nextSibling : cont.firstChild);
    pag.classList.add('tiene-escena');
    var cs = getComputedStyle(pag).getPropertyValue('--glow') || '#CD9A33';
    humoEn(el.querySelector('.escena__humo'), [rgbDe(cs), '240,214,138', '255,255,255', '70,120,210']);
    requestAnimationFrame(function () { setTimeout(function () { el.classList.add('lista'); }, 120); });
    if (!reducir) {
      var ticking = false;
      addEventListener('scroll', function () { if (ticking) return; ticking = true; requestAnimationFrame(function () { el.style.setProperty('--sy', Math.min(scrollY, 900)); ticking = false; }); }, { passive: true });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); el.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
    }
  }
  function iniciarEscena(D) {
    if (!D.actual) return;
    fetch('data/destacados.json').then(function (r) { return r.json(); }).catch(function () { return { perfumes: [] }; }).then(function (d) {
      var m = {}; (d.perfumes || []).forEach(function (x) { m[x.catalogoId] = x.recorte; });
      fetch('data/videos.json').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (v) { videos = v; escena(D, m); programar(); });
    });
  }


  /* ---------- Catálogo: perfumes recortados (sin fondo) sobre azul marino ----------
     Cualquier perfume que esté en data/destacados.json (con su recorte) se ve recortado en todas las tarjetas. */
  var recortes = null;
  function aplicarRecortes() {
    if (!recortes) return;
    doc.querySelectorAll('.tarjeta:not([data-rec])').forEach(function (t) {
      var b = t.querySelector('[data-agregar]'); if (!b) return;
      var f = recortes[b.getAttribute('data-agregar')], foto = t.querySelector('.foto'), img = foto && foto.querySelector('img');
      t.setAttribute('data-rec', '1');
      if (!f || !img) return;
      img.src = 'assets/' + f; img.removeAttribute('srcset'); foto.classList.add('foto--recorte');
    });
  }
  function cargarRecortes() {
    recortes = {};
    var a = fetch('data/destacados.json').then(function (r) { return r.json(); }).then(function (d) {
      (d.perfumes || []).forEach(function (x) { recortes[x.catalogoId] = 'destacados/' + x.recorte; });
    }).catch(function () {});
    var b = fetch('data/recortes.json').then(function (r) { return r.json(); }).then(function (d) {
      Object.keys(d).forEach(function (k) { recortes[k] = 'recortes/' + d[k]; });
    }).catch(function () {});
    Promise.all([a, b]).then(aplicarRecortes);
  }

  function listo() {
    var D = window.NIX_DATA; if (!D) return;
    cargarRecortes(); extras(); heroFrascos(D); nixFrascos(); pasarela(D); destacados(D); resplandor(); iniciarEscena(D); programar();
  }

  polvo(); humo(); frases(); programar();
  doc.addEventListener('nix:listo', listo);
  if (window.NIX_DATA) listo();
  new MutationObserver(programar).observe(doc.body, { childList: true, subtree: true });
})();
