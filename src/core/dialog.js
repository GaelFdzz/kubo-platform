import { $, $$ } from "../core/dom.js";

  /* ---------- Diálogos nativos ---------- */
export function initDialogs() {
  $$("dialog.dialog").forEach(function (dlg) {
    $$("[data-close]", dlg).forEach(function (b) { b.addEventListener("click", function () { dlg.close(); }); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  });
}
  function openDialog(id) {
    var dlg = $(id);
    if (!dlg) return;
    dlg.showModal();
    var first = $("input:not([readonly])", dlg);
    if (first) first.focus();
  }

export { openDialog };
