  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function icon(name) {
    var i = el("i", "ph ph-" + name);
    i.setAttribute("aria-hidden", "true");
    return i;
  }
  function hhmm() {
    return new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  }
  function scrollEnd(node) { node.scrollTop = node.scrollHeight; }
  function isPdf(name) { return name.toLowerCase().slice(-4) === ".pdf"; }
  function fileIcon(name) { return isPdf(name) ? "file-pdf" : "file-text"; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  /* La demo de la portada es una simulación pedida a propósito: se reproduce aunque el sistema pida menos movimiento. */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches && !/[?&]demo(=|&|$)/.test(location.search);

export { $, $$, el, icon, hhmm, scrollEnd, isPdf, fileIcon, plural, reduceMotion };
