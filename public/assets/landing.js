/* KUBO · landing: la sala real de la portada se muestra a escala y corre sola (sala.html?demo). */
(function () {
  "use strict";
  /* Enlaces del pie que todavía no tienen página: avisan en vez de saltar al inicio. */
  document.querySelectorAll("[data-soon]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var t = document.createElement("div");
      t.className = "toast"; t.setAttribute("role", "status"); t.textContent = a.getAttribute("data-soon");
      document.body.appendChild(t);
      setTimeout(function () { t.remove(); }, 2600);
    });
  });
  var box = document.querySelector(".preview--live");
  if (!box) return;
  /* Con poco ancho se usa la sala en su versión móvil, para que el texto siga legible. */
  var WIDE = { w: 1024, h: 768 };
  function fit() {
    var avail = box.clientWidth;
    if (!avail) return;
    var f = avail >= 520 ? WIDE : { w: Math.max(avail, 320), h: 720 };
    box.style.setProperty("--fw", f.w + "px");
    box.style.setProperty("--fh", f.h + "px");
    box.style.setProperty("--s", String(avail / f.w));
  }
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(box);
  else addEventListener("resize", fit);
})();
