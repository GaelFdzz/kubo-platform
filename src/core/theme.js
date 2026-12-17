import { $, $$ } from "../core/dom.js";
import { THEME_KEY } from "../data/storage.js";

  function paintTheme() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    $$("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", dark ? "true" : "false");
      b.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      var i = $("i", b);
      if (i) i.className = "ph ph-" + (dark ? "sun" : "moon");
    });
  }

export function initTheme() {
  $$("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignorar */ }
      paintTheme();
    });
  });
}

export { paintTheme };
