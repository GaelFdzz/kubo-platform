import { $, $$, el } from "../../core/dom.js";
import { ROOMS_KEY, stateKey, writeJSON } from "../../data/storage.js";
import { getRooms } from "../../data/rooms.js";
import { dispC, dispIni, dispName, profile } from "../../core/profile.js";
import { toast } from "../../core/toast.js";
import { openDialog } from "../../core/dialog.js";

export function setupDetails(SC) {
  /* ---------- Detalles de la sala, edición y salida ---------- */
  function openDetails() {
    $("#det-name").value = SC.room.name;
    $("#det-desc").value = SC.room.desc || "";
    $("#det-name").readOnly = true;
    $("#det-desc").readOnly = true;
    $("#det-save").hidden = true;
    $("#det-note").textContent = SC.canManage() ? "Para cambiar el nombre, la descripción o los accesos abre «Ajustes de la sala»." : "Solo el dueño y los administradores pueden cambiar los ajustes de la sala.";
    var boss = SC.state.members.filter(function (x) { return /^Creador/.test(x.role); })[0];
    var facts = $("#det-facts");
    facts.textContent = "";
    [["Creada por", boss ? dispName(boss) : profile.name], ["Miembros", String(SC.active().length)], ["Archivos", String(SC.state.files.length)], ["Mensajes", String(SC.state.msgs.filter(function (x) { return !x.sys; }).length)]].forEach(function (f) {
      var d = el("div", "facts-list__row");
      d.appendChild(el("dt", null, f[0]));
      d.appendChild(el("dd", null, f[1]));
      facts.appendChild(d);
    });
    var ul = $("#det-members");
    ul.textContent = "";
    SC.state.members.forEach(function (x) {
      var li = el("li", "row");
      var av = el("span", "avatar avatar--sm avatar--" + (x.pending ? "pending" : dispC(x)), dispIni(x));
      av.setAttribute("aria-hidden", "true");
      li.appendChild(av);
      li.appendChild(el("span", "row__name", x.ini === "VR" ? profile.name + " (tú)" : x.n));
      li.appendChild(el("span", "row__tag row__tag--muted", x.pending ? "Pendiente" : SC.roleOf(x) !== "member" ? SC.roleName(x) : (x.on ? "En línea" : "Desconectado")));
      ul.appendChild(li);
    });
    openDialog("#dlg-details");
  }
  $$('[data-action="details"]').forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); openDetails(); }); });
  $("#form-details").addEventListener("submit", function () {
  });
  function askLeave() {
    if (SC.isOwner()) {
      if ($("#dlg-details").open) $("#dlg-details").close();
      toast("Eres el dueño: transfiere la sala o elimínala desde Ajustes.");
      SC.openSettings("risk");
      return;
    }
    $("#leave-name").textContent = SC.room.name;
    $("#leave-note").textContent = "Dejarás de ver el chat y los archivos. Podrás volver si te invitan de nuevo.";
    openDialog("#dlg-leave");
  }
  $$('[data-action="leave"]').forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); askLeave(); }); });
  $("#leave-room").addEventListener("click", function () { $("#dlg-details").close(); askLeave(); });
  $("#confirm-leave").addEventListener("click", function () {
    writeJSON(ROOMS_KEY, getRooms().filter(function (r) { return r.id !== SC.roomId; }));
    try { localStorage.removeItem(stateKey(SC.roomId)); } catch (e) { /* ignorar */ }
    location.href = "salas.html";
  });
}
