import { $, $$, hhmm } from "../../core/dom.js";
import { toast } from "../../core/toast.js";
import { openDialog } from "../../core/dialog.js";

export function setupInvite(SC) {
  SC.inviteLink = inviteLink;
  SC.initials = initials;
  SC.scheduleAccept = scheduleAccept;

  /* ---------- Invitar: enlace copiable y miembros pendientes ---------- */
  function inviteLink() {
    return location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "") + "sala.html?sala=" + encodeURIComponent(SC.roomId) + "&unirse=" + SC.state.code;
  }
  function initials(name) {
    var w = name.split(/\s+/);
    var s = (w.length > 1 ? w[0][0] + w[1][0] : name.slice(0, 2)).toUpperCase();
    var taken = SC.state.members.map(function (x) { return x.ini; });
    var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", k = 0;
    while (taken.indexOf(s) !== -1 && k < 26) { s = s[0] + alphabet[k++]; }
    return s;
  }
  function addPending(raw) {
    var base = raw.split("@")[0].replace(/[._-]+/g, " ").trim();
    if (!base) return null;
    var name = base.replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); });
    if (SC.state.members.some(function (x) { return x.n.toLowerCase() === name.toLowerCase(); })) return false;
    var mem = { ini: initials(name), n: name, c: ["a", "b", "c"][SC.state.members.length % 3], on: false, role: "", pending: true };
    SC.state.members.push(mem);
    SC.save();
    SC.renderMembers();
    scheduleAccept(mem.ini);
    return mem;
  }
  function scheduleAccept(ini) {
    setTimeout(function () {
      var x = SC.member(ini);
      if (!x.pending) return;
      x.pending = false;
      x.on = true;
      SC.push({ sys: true, t: hhmm(), x: x.n + " se unió a la sala." });
      SC.renderMembers();
      toast(x.n + " aceptó la invitación y ya es miembro de la sala.");
    }, 9000);
  }
  function openInvite() {
    if (!SC.canInvite()) { toast("Solo el dueño y los administradores pueden invitar."); return; }
    var cfg = SC.state.settings, on = cfg.linkOn;
    $("#invite-link").value = on ? inviteLink() : "";
    $("#invite-link").placeholder = on ? "" : "Enlace desactivado";
    $("#copy-link").disabled = !on;
    $("#invite-note").textContent = !on
      ? (SC.canManage() ? "El enlace está desactivado. Actívalo en Ajustes → Invitaciones." : "El enlace está desactivado. Pide a un administrador que lo active.")
      : cfg.approval ? "Quien abra el enlace tendrá que esperar a que el dueño o un administrador acepte su solicitud." : "Quien abra el enlace entrará directamente a la sala.";
    openDialog("#dlg-invite");
  }
  $$('[data-action="invite"]').forEach(function (b) { b.addEventListener("click", openInvite); });
  $("#copy-link").addEventListener("click", function () {
    var field = $("#invite-link");
    function manual() { field.select(); toast("Selecciona el enlace y cópialo."); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(field.value).then(function () { toast("Enlace de invitación copiado."); }, manual);
    else manual();
  });
  $("#form-invite").addEventListener("submit", function () {
    if (!SC.canInvite()) return;
    var input = $("#invite-user");
    var raw = input.value.trim();
    input.value = "";
    if (!raw) return;
    var r = addPending(raw);
    if (r === false) toast("Esa persona ya está en la sala.");
    else if (r) toast("Invitación enviada a " + r.n + ". Será miembro cuando la acepte.");
  });
}
