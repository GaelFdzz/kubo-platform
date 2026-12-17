import { $ } from "../../core/dom.js";
import { openDialog } from "../../core/dialog.js";

export function setupConfirm(SC) {
  SC.askConfirm = askConfirm;

  /* ---------- Confirmaciones ---------- */
  var confirmCb = null, confirmWord = "";
  function askConfirm(o) {
    $("#confirm-title").textContent = o.title;
    $("#confirm-text").textContent = o.text;
    var okb = $("#confirm-ok"), inp = $("#confirm-input");
    okb.textContent = o.ok || "Confirmar";
    $("#confirm-typed").hidden = !o.typed;
    inp.value = "";
    if (o.typed) $("#confirm-label").textContent = "Escribe «" + o.typed + "» para confirmar";
    okb.disabled = !!o.typed;
    confirmCb = o.onOk;
    confirmWord = o.typed || "";
    openDialog("#dlg-confirm");
  }
  $("#confirm-input").addEventListener("input", function () { $("#confirm-ok").disabled = SC.norm(this.value) !== SC.norm(confirmWord); });
  $("#confirm-input").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("#confirm-ok").click(); } });
  $("#confirm-ok").addEventListener("click", function () {
    if (this.disabled) return;
    $("#dlg-confirm").close();
    var cb = confirmCb;
    confirmCb = null;
    if (cb) cb();
  });
}
