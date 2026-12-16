/* Descuentos por tiempo limitado: se encienden y se apagan solos según las fechas de abajo.
   Aplica el precio rebajado a los perfumes de la lista (por id del catálogo): el precio normal sale tachado.
   No toca data/catalogo.json: al terminar, todo vuelve al precio normal y la sección desaparece sola.
   Para verlo fuera de fechas: abre la página con ?ofertas=1 */
(function () {
  var DESDE = Date.parse('2026-12-15T00:00:00-06:00');
  var HASTA = Date.parse('2026-12-17T00:00:00-06:00'); // medianoche del 16 de dic (hora de Costa Rica)
  var forzar = /[?&]ofertas=1/.test(location.search);
  var ahora = Date.now();
  var activo = forzar || (ahora >= DESDE && ahora < HASTA);
  if (!activo) { window.NIX_OFERTAS = { activo: false, aplicar: function () {} }; return; }

  // id del catálogo: precio con descuento, o [precio con descuento, precio tachado] si el tachado no es el del catálogo
  var PRECIOS = {502: 15000, 303: 26500, 254: 18500, 238: 65000, 1028: 21000, 1072: [20000, 26000], 338: 20000, 1106: [22500, 28000], 413: [60000, 68000], 421: [50500, 58000], 1012: 26000, 408: 26000, 1011: 26500, 1013: 26500, 958: 27500, 1015: 31000, 1016: 28500, 925: 26500, 965: 15500, 175: 26000, 975: 19000, 959: 16500, 321: 20500, 261: 25500, 270: 15000, 316: 18000, 353: 17000, 309: [23000, 28000], 257: 23000, 878: 62000};

  window.NIX_OFERTAS = {
    activo: true,
    hasta: HASTA,
    aplicar: function (items) {
      items.forEach(function (p) {
        var e = PRECIOS[p.id];
        if (e == null) return;
        var nuevo = Array.isArray(e) ? e[0] : e, antes = Array.isArray(e) ? e[1] : p.precio;
        p.of = true;
        if (p.precioAntes == null && antes != null && nuevo < antes) { p.precioAntes = antes; p.precio = nuevo; }
      });
    }
  };

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function listo() {
    var aviso = document.querySelector('.aviso-top p');
    if (aviso) aviso.innerHTML = '<span class="bn-franja">DESCUENTOS</span> Por tiempo limitado · hasta mañana a la medianoche. <a href="#ofertas">Ver descuentos ›</a>';
    document.querySelectorAll('.menu a[href$="#ofertas"], footer a[href$="#ofertas"]').forEach(function (a) { a.textContent = 'Descuentos'; });
    var h = document.querySelector('#ofertas h2'); if (h) h.textContent = 'Descuentos por tiempo limitado';
    var s = document.querySelector('#ofertas .fila__cab p'); if (s) s.textContent = 'Precios rebajados solo hasta el 16 de diciembre a la medianoche.';
    var b = document.querySelector('#f-especial [data-v="oferta"]'); if (b) b.textContent = 'Descuentos';
    var cab = document.querySelector('#ofertas .fila__cab > div:first-child');
    if (cab && !document.getElementById('cuenta')) {
      var c = document.createElement('div'); c.className = 'cuenta'; c.id = 'cuenta'; c.setAttribute('role', 'timer'); c.setAttribute('aria-label', 'Tiempo restante de los descuentos');
      c.innerHTML = '<div><b id="c-d">00</b><span>días</span></div><div><b id="c-h">00</b><span>horas</span></div><div><b id="c-m">00</b><span>min</span></div><div><b id="c-s">00</b><span>seg</span></div>';
      cab.appendChild(c);
      var ya = false;
      (function tic() {
        var r = HASTA - Date.now();
        if (r <= 0) { if (!forzar && !ya) { ya = true; location.reload(); } return; }
        var t = Math.floor(r / 1000);
        document.getElementById('c-d').textContent = dos(Math.floor(t / 86400));
        document.getElementById('c-h').textContent = dos(Math.floor(t % 86400 / 3600));
        document.getElementById('c-m').textContent = dos(Math.floor(t % 3600 / 60));
        document.getElementById('c-s').textContent = dos(t % 60);
        setTimeout(tic, 250);
      })();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
})();
