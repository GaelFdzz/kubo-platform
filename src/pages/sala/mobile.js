import { $, $$, scrollEnd } from "../../core/dom.js";

export function setupMobile(SC) {
  SC.applyTab = applyTab;
  SC.setTab = setTab;

  /* ---------- Móvil: pestañas Chat / Archivos / IA ---------- */
  SC.wide = window.matchMedia("(min-width: 64rem)");
  var tabbar = $("#tabbar");
  SC.tab = "chat";
  function applyTab() {
    if (SC.wide.matches) {
      SC.ws.removeAttribute("data-tab");
      tabbar.hidden = true;
      return;
    }
    SC.ws.setAttribute("data-tab", SC.tab);
    SC.ws.setAttribute("data-rail", "open");
    tabbar.hidden = false;
    $$("[data-tab-go]", tabbar).forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-tab-go") === SC.tab ? "true" : "false"); });
  }
  function setTab(t) {
    SC.tab = t;
    applyTab();
    if (t === "chat") { scrollEnd(SC.chatBody); setTimeout(SC.markRead, 1500); }
    if (t === "ai") scrollEnd(SC.threadBody);
    SC.fitBubbles();
  }
  $$("[data-tab-go]", tabbar).forEach(function (b) { b.addEventListener("click", function () { setTab(b.getAttribute("data-tab-go")); }); });
  if (SC.wide.addEventListener) SC.wide.addEventListener("change", applyTab);
}
