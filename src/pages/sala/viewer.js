import { $, $$, el } from "../../core/dom.js";
import { resetAll } from "../../data/rooms.js";

export function setupViewer(SC) {
  SC.openViewer = openViewer;
  SC.closeViewer = closeViewer;
  SC.setPanel = setPanel;
  SC.fitBubbles = fitBubbles;

  /* ---------- Visor de fuentes ---------- */
  function lines(n) {
    var d = el("div", "viewer__lines");
    d.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) d.appendChild(el("span", "viewer__line"));
    return d;
  }
  function paintViewer() {
    var h = SC.vState.cites[SC.vState.i];
    $("#viewer-title").textContent = h.file;
    $("#viewer-sub").textContent = "Página " + h.page;
    var body = $("#viewer-body");
    body.textContent = "";
    var page = el("article", "viewer__page");
    page.appendChild(el("p", "viewer__label", h.file + " · Página " + h.page));
    page.appendChild(lines(3));
    if (h.text) {
      var p = el("p", "viewer__text");
      p.appendChild(el("mark", "viewer__hit", h.text));
      page.appendChild(p);
    } else {
      page.appendChild(lines(4));
      page.appendChild(el("p", "viewer__note", "Esta demo no incluye el contenido de este archivo. Solo se muestran los archivos de ejemplo y los .txt o .md que subas."));
    }
    page.appendChild(lines(5));
    body.appendChild(page);
    var n = SC.vState.cites.length;
    $("#viewer-count").textContent = (SC.vState.preview ? "Página " : "Fuente ") + (SC.vState.i + 1) + " de " + n;
    $("#viewer-prev").disabled = SC.vState.i === 0;
    $("#viewer-next").disabled = SC.vState.i === n - 1;
  }
  function openViewer(cites, i, from, preview) {
    SC.vState = { cites: cites, i: i, from: from, preview: !!preview };
    paintViewer();
    SC.viewer.hidden = false;
    $("#viewer-close").focus();
  }
  function closeViewer() {
    if (SC.viewer.hidden) return;
    SC.viewer.hidden = true;
    if (SC.vState.from && document.contains(SC.vState.from)) SC.vState.from.focus();
  }
  $("#viewer-close").addEventListener("click", closeViewer);
  $("#viewer-prev").addEventListener("click", function () { if (SC.vState.i > 0) { SC.vState.i--; paintViewer(); } });
  $("#viewer-next").addEventListener("click", function () { if (SC.vState.i < SC.vState.cites.length - 1) { SC.vState.i++; paintViewer(); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeViewer(); });

  /* Paneles plegables: la barra lateral de la sala y el chat con la IA (se recuerda lo que dejaste). */
  SC.ws = $(".shell");
  var labels = {
    rail: ["Contraer la barra lateral", "Expandir la barra lateral"],
    ai: ["Cerrar el chat con la IA", "Abrir el chat con la IA"]
  };
  function setPanel(name, open) {
    SC.ws.setAttribute("data-" + name, open ? "open" : "closed");
    $$('[data-toggle="' + name + '"]').forEach(function (btn) {
      if (btn.hasAttribute("aria-expanded")) btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (btn.hasAttribute("aria-pressed")) btn.setAttribute("aria-pressed", open ? "true" : "false");
      if (!btn.classList.contains("dock__btn")) btn.setAttribute("aria-label", labels[name][open ? 0 : 1]);
    });
    SC.state.ui[name] = open ? "open" : "closed";
    SC.save();
  }
  $$("[data-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.getAttribute("data-toggle");
      setPanel(name, SC.ws.getAttribute("data-" + name) === "closed");
    });
  });
  $$("[data-open]").forEach(function (a) {
    a.addEventListener("click", function () { setPanel(a.getAttribute("data-open"), true); });
  });

  /* Burbujas de pregunta: el fondo se ajusta a la línea más larga, aunque el texto se parta en varias líneas. */
  function fitBubble(q) {
    q.style.inlineSize = "";
    var range = document.createRange();
    range.selectNodeContents(q);
    var left = Infinity, right = -Infinity;
    Array.prototype.forEach.call(range.getClientRects(), function (r) {
      if (r.width === 0) return;
      left = Math.min(left, r.left);
      right = Math.max(right, r.right);
    });
    if (right < left) return;
    var cs = getComputedStyle(q);
    var extra = cs.boxSizing === "border-box"
      ? parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth)
      : 0;
    q.style.inlineSize = Math.ceil(right - left + extra) + "px";
  }
  function fitBubbles() { $$(".qa__question").forEach(fitBubble); }
  if ("ResizeObserver" in window) new ResizeObserver(fitBubbles).observe(SC.thread);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBubbles);

  /* Menú de la sala (⋮): se cierra al elegir una opción, al pulsar fuera o con Escape. */
  var roomMenu = $(".menu");
  if (roomMenu) {
    document.addEventListener("click", function (e) { if (!roomMenu.contains(e.target)) roomMenu.removeAttribute("open"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") roomMenu.removeAttribute("open"); });
    $$(".menu__item", roomMenu).forEach(function (a) { a.addEventListener("click", function () { roomMenu.removeAttribute("open"); }); });
  }
  $$('[data-action="reset"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      resetAll();
      location.href = "salas.html";
    });
  });
}
