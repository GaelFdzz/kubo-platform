import { $, $$, el, hhmm } from "../../core/dom.js";
import { ROOMS_KEY, stateKey, writeJSON } from "../../data/storage.js";
import { getRooms, roomTone } from "../../data/rooms.js";
import { dispC, dispIni, profile } from "../../core/profile.js";
import { toast } from "../../core/toast.js";
import { openDialog } from "../../core/dialog.js";

export function setupSettings(SC) {
  SC.openSettings = openSettings;

  /* ---------- Ajustes de la sala (dueño y administradores) ---------- */
  var STABS = ["general", "members", "invites", "risk"];
  var SIM_NAMES = ["Mateo Soto", "Lucía Vega", "Andrés Paz", "Noa Ibarra", "Irene Cano", "Bruno Lara"];
  function setSTab(t) {
    if (t === "risk" && !SC.isOwner()) t = "general";
    STABS.forEach(function (k) {
      var on = k === t;
      $("#stab-" + k).setAttribute("aria-selected", on ? "true" : "false");
      $("#stab-" + k).tabIndex = on ? 0 : -1;
      $("#spane-" + k).hidden = !on;
    });
  }
  function memberRow(x) {
    var r = SC.roleOf(x), own = SC.isOwner();
    var li = el("li", "row");
    var av = el("span", "avatar avatar--sm avatar--" + (x.pending ? "pending" : dispC(x)), dispIni(x));
    av.setAttribute("aria-hidden", "true");
    li.appendChild(av);
    li.appendChild(el("span", "row__name", x.ini === "VR" ? profile.name + " (tú)" : x.n));
    li.appendChild(el("span", "row__tag" + (r === "member" || x.pending ? " row__tag--muted" : ""), x.pending ? "Pendiente" : SC.roleName(x)));
    var acts = el("span", "set-acts");
    function act(label, key, cls) {
      var b = el("button", "btn " + (cls || "btn--secondary"), label);
      b.type = "button";
      b.setAttribute("data-set", key);
      b.setAttribute("data-ini", x.ini);
      b.setAttribute("aria-label", label + ": " + x.n);
      acts.appendChild(b);
    }
    if (x.ini !== "VR" && r !== "owner") {
      if (x.pending) act("Cancelar invitación", "cancel-inv");
      else {
        if (own && r === "member") act("Hacer administrador", "promote");
        if (own && r === "admin") act("Quitar administrador", "demote");
        if (own || r === "member") act("Expulsar", "kick", "btn--secondary btn--danger");
      }
    }
    if (acts.childNodes.length) li.appendChild(acts);
    return li;
  }
  function renderSettings() {
    var own = SC.isOwner(), reqs = SC.pendingRequests();
    $("#set-role").textContent = own ? "Eres el dueño: puedes cambiarlo todo y nombrar administradores." : "Eres administrador: gestionas miembros, invitaciones y solicitudes.";
    $("#stab-risk").hidden = !own;
    $("#stab-members-count").textContent = String(SC.active().length);
    $("#stab-members-dot").hidden = !reqs.length;
    /* Solicitudes */
    $("#set-requests-count").textContent = String(reqs.length);
    var ur = $("#set-requests");
    ur.textContent = "";
    if (!reqs.length) ur.appendChild(el("li", "row row--empty", "No hay solicitudes pendientes."));
    reqs.forEach(function (q) {
      var li = el("li", "row");
      var av = el("span", "avatar avatar--sm avatar--" + (q.c || "a"), q.ini);
      av.setAttribute("aria-hidden", "true");
      li.appendChild(av);
      li.appendChild(el("span", "row__name", q.n));
      li.appendChild(el("span", "row__tag row__tag--muted", "Quiere entrar"));
      var acts = el("span", "set-acts");
      var ok = el("button", "btn btn--secondary", "Aceptar");
      ok.type = "button"; ok.setAttribute("data-req", "accept"); ok.setAttribute("data-ini", q.ini);
      ok.setAttribute("aria-label", "Aceptar a " + q.n);
      var no = el("button", "btn btn--quiet", "Rechazar");
      no.type = "button"; no.setAttribute("data-req", "reject"); no.setAttribute("data-ini", q.ini);
      no.setAttribute("aria-label", "Rechazar a " + q.n);
      acts.appendChild(ok); acts.appendChild(no);
      li.appendChild(acts);
      ur.appendChild(li);
    });
    /* Miembros */
    var um = $("#set-members");
    um.textContent = "";
    var order = { owner: 0, admin: 1, member: 2 };
    SC.state.members.slice().sort(function (a, b) { return (a.pending ? 3 : order[SC.roleOf(a)]) - (b.pending ? 3 : order[SC.roleOf(b)]); }).forEach(function (x) { um.appendChild(memberRow(x)); });
    /* Invitaciones */
    var cfg = SC.state.settings;
    $("#set-link-on").checked = cfg.linkOn;
    $("#set-link").value = cfg.linkOn ? SC.inviteLink() : "";
    $("#set-link").placeholder = cfg.linkOn ? "" : "Enlace desactivado";
    $("#set-copy").disabled = !cfg.linkOn;
    $("#set-regen").disabled = !cfg.linkOn;
    $("#set-approval").checked = cfg.approval;
    $("#set-who").value = cfg.who;
    $("#set-sim").disabled = !cfg.linkOn;
    /* Zona de riesgo */
    var sel = $("#set-transfer-to");
    sel.textContent = "";
    var cands = SC.active().filter(function (x) { return x.ini !== "VR"; });
    cands.forEach(function (x) { var o = el("option", null, x.n); o.value = x.ini; sel.appendChild(o); });
    if (!cands.length) { var o = el("option", null, "Aún no hay otros miembros"); o.value = ""; sel.appendChild(o); }
    sel.disabled = !cands.length;
    $("#set-transfer").disabled = !cands.length;
    $("#risk-archive-title").textContent = SC.state.archived ? "Sala archivada" : "Archivar la sala";
    $("#risk-archive-hint").textContent = SC.state.archived ? "Está en solo lectura. Reactívala para que vuelvan a escribir y subir archivos." : "Queda en solo lectura: nadie puede escribir ni subir archivos. Puedes reactivarla cuando quieras.";
    $("#set-archive").textContent = SC.state.archived ? "Reactivar" : "Archivar";
  }
  function openSettings(tab) {
    if (!SC.canManage()) { toast("Solo el dueño y los administradores pueden cambiar los ajustes."); return; }
    $("#set-name").value = SC.room.name;
    $("#set-desc").value = SC.room.desc || "";
    $("#set-tone").value = roomTone(SC.room);
    renderSettings();
    setSTab(tab || (SC.pendingRequests().length ? "members" : "general"));
    openDialog("#dlg-settings");
  }
  $$('[data-action="settings"]').forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); openSettings(); }); });
  $$("[data-stab]").forEach(function (b, i, all) {
    b.addEventListener("click", function () { setSTab(b.getAttribute("data-stab")); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var vis = all.filter(function (x) { return !x.hidden; });
      var n = vis[(vis.indexOf(b) + d + vis.length) % vis.length];
      setSTab(n.getAttribute("data-stab"));
      n.focus();
    });
  });
  function changed(msg) { SC.save(); renderSettings(); SC.paintRole(); SC.renderMembers(); toast(msg || "Ajuste guardado."); }

  $("#spane-general").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!SC.canManage()) return;
    var n = $("#set-name").value.trim();
    if (!n) return;
    SC.syncRoom({ name: n, desc: $("#set-desc").value.trim(), tone: $("#set-tone").value });
    SC.paintHeader();
    toast("Cambios guardados.");
  });
  /* Miembros: roles, expulsión y solicitudes */
  $("#set-members").addEventListener("click", function (e) {
    var b = e.target.closest("[data-set]");
    if (!b) return;
    var x = SC.member(b.getAttribute("data-ini")), k = b.getAttribute("data-set");
    if (x.ini === "VR" || SC.roleOf(x) === "owner") return;
    if (k === "cancel-inv" && SC.canManage()) {
      SC.state.members = SC.state.members.filter(function (m2) { return m2 !== x; });
      changed("Invitación cancelada.");
    } else if (k === "promote" && SC.isOwner()) {
      x.role = "Administrador";
      SC.push({ sys: true, t: hhmm(), x: x.n + " ahora es administrador." });
      changed(x.n + " ahora es administrador.");
    } else if (k === "demote" && SC.isOwner()) {
      x.role = "";
      SC.push({ sys: true, t: hhmm(), x: x.n + " ya no es administrador." });
      changed(x.n + " ya no es administrador.");
    } else if (k === "kick" && (SC.isOwner() || SC.roleOf(x) === "member")) {
      SC.askConfirm({
        title: "¿Expulsar a " + x.n + "?",
        text: "Dejará de ver el chat y los archivos de la sala. Podrá volver solo si lo invitan de nuevo.",
        ok: "Expulsar",
        onOk: function () {
          SC.state.members = SC.state.members.filter(function (m2) { return m2 !== x; });
          SC.push({ sys: true, t: hhmm(), x: x.n + " ya no está en la sala." });
          changed(x.n + " salió de la sala.");
        }
      });
    }
  });
  $("#set-requests").addEventListener("click", function (e) {
    var b = e.target.closest("[data-req]");
    if (!b || !SC.canManage()) return;
    var q = SC.state.requests.filter(function (r2) { return r2.ini === b.getAttribute("data-ini") && !r2.me; })[0];
    if (!q) return;
    SC.state.requests = SC.state.requests.filter(function (r2) { return r2 !== q; });
    if (b.getAttribute("data-req") === "accept") {
      SC.state.members.push({ ini: q.ini, n: q.n, c: q.c || "a", on: true, role: "" });
      SC.push({ sys: true, t: hhmm(), x: q.n + " se unió a la sala." });
      changed(q.n + " ya es miembro de la sala.");
    } else changed("Rechazaste la solicitud de " + q.n + ".");
  });
  /* Invitaciones y acceso */
  $("#set-link-on").addEventListener("change", function () { SC.state.settings.linkOn = this.checked; changed(this.checked ? "Enlace activado." : "Enlace desactivado: nadie puede entrar con él."); });
  $("#set-approval").addEventListener("change", function () { SC.state.settings.approval = this.checked; changed(this.checked ? "Ahora hay que aprobar a quien entre con el enlace." : "Quien abra el enlace entrará directamente."); });
  $("#set-who").addEventListener("change", function () { SC.state.settings.who = this.value; changed(this.value === "all" ? "Todos los miembros pueden invitar." : "Solo el dueño y los administradores pueden invitar."); });
  $("#set-copy").addEventListener("click", function () {
    var f = $("#set-link");
    function manual() { f.select(); toast("Selecciona el enlace y cópialo."); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(f.value).then(function () { toast("Enlace de invitación copiado."); }, manual);
    else manual();
  });
  $("#set-regen").addEventListener("click", function () {
    SC.askConfirm({
      title: "¿Regenerar el enlace?",
      text: "El enlace actual dejará de funcionar. Tendrás que compartir el nuevo.",
      ok: "Regenerar",
      onOk: function () { SC.state.code = Math.random().toString(36).slice(2, 8); changed("Enlace regenerado."); }
    });
  });
  $("#set-sim").addEventListener("click", function () {
    var taken = SC.state.members.map(function (m2) { return m2.n; }).concat(SC.state.requests.map(function (q) { return q.n; }));
    var name = SIM_NAMES.filter(function (n) { return taken.indexOf(n) === -1; })[0];
    if (!name) { toast("Ya no quedan nombres de ejemplo."); return; }
    if (!SC.state.settings.approval) {
      SC.state.members.push({ ini: SC.initials(name), n: name, c: ["a", "b", "c"][SC.state.members.length % 3], on: true, role: "" });
      SC.push({ sys: true, t: hhmm(), x: name + " se unió a la sala." });
      changed(name + " entró con el enlace.");
      return;
    }
    SC.state.requests.push({ ini: SC.initials(name), n: name, c: ["a", "b", "c"][SC.state.requests.length % 3] });
    changed(name + " pidió entrar con el enlace.");
  });
  $("#set-preview").addEventListener("click", function (e) { e.preventDefault(); window.open(SC.inviteLink() + "&vista=1", "_blank", "noopener"); });
  /* Zona de riesgo */
  $("#set-transfer").addEventListener("click", function () {
    if (!SC.isOwner()) return;
    var x = SC.member($("#set-transfer-to").value);
    if (!x || !x.n || x.ini === "VR") return;
    SC.askConfirm({
      title: "¿Transferir la sala a " + x.n + "?",
      text: x.n + " pasará a ser el dueño de «" + SC.room.name + "» y tú quedarás como miembro: dejarás de ver los ajustes. Solo el nuevo dueño podrá devolvértela.",
      ok: "Transferir la sala",
      onOk: function () {
        x.role = "Creador";
        SC.member("VR").role = "";
        SC.syncRoom({ mine: false });
        SC.push({ sys: true, t: hhmm(), x: profile.name + " transfirió la sala a " + x.n + "." });
        SC.save();
        $("#dlg-settings").close();
        SC.renderMembers();
        SC.paintRole();
        toast("La sala ahora es de " + x.n + ".");
      }
    });
  });
  $("#set-archive").addEventListener("click", function () {
    if (!SC.isOwner()) return;
    SC.state.archived = !SC.state.archived;
    SC.syncRoom({ archived: SC.state.archived });
    changed(SC.state.archived ? "Sala archivada: ahora es de solo lectura." : "Sala reactivada.");
  });
  $("#set-delete").addEventListener("click", function () {
    if (!SC.isOwner()) return;
    SC.askConfirm({
      title: "¿Eliminar «" + SC.room.name + "»?",
      text: "Se borran el chat, los archivos y los miembros. Esta acción no se puede deshacer.",
      ok: "Eliminar la sala",
      typed: SC.room.name,
      onOk: function () {
        writeJSON(ROOMS_KEY, getRooms().filter(function (r) { return r.id !== SC.roomId; }));
        try { localStorage.removeItem(stateKey(SC.roomId)); } catch (e2) { /* ignorar */ }
        location.href = "salas.html";
      }
    });
  });
}
