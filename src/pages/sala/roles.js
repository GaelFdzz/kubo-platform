import { $, $$, el, plural } from "../../core/dom.js";
import { ROOMS_KEY, writeJSON } from "../../data/storage.js";
import { getRooms } from "../../data/rooms.js";
import { dispC, dispIni, dispName, profile } from "../../core/profile.js";

export function setupRoles(SC) {
  SC.member = member;
  SC.roleOf = roleOf;
  SC.roleName = roleName;
  SC.isOwner = isOwner;
  SC.canManage = canManage;
  SC.canInvite = canInvite;
  SC.pendingRequests = pendingRequests;
  SC.syncRoom = syncRoom;
  SC.paintRole = paintRole;
  SC.who = who;
  SC.active = active;
  SC.renderMembers = renderMembers;

  /* ---------- Miembros y presencia ---------- */
  function member(ini) {
    for (var i = 0; i < SC.state.members.length; i++) if (SC.state.members[i].ini === ini) return SC.state.members[i];
    return { ini: ini, n: ini, c: "a" };
  }
  /* ---------- Roles: dueño, administrador y miembro ---------- */
  function roleOf(x) { return /^Creador/.test(x.role) ? "owner" : x.role === "Administrador" ? "admin" : "member"; }
  function roleName(x) { var r = roleOf(x); return r === "owner" ? x.role : r === "admin" ? "Administrador" : "Miembro"; }
  function myRole() { return SC.room.mine ? "owner" : roleOf(member("VR")); }
  function isOwner() { return myRole() === "owner"; }
  function canManage() { return myRole() !== "member"; }
  function canInvite() { return canManage() || SC.state.settings.who === "all"; }
  function pendingRequests() { return SC.state.requests.filter(function (q) { return !q.me; }); }
  function syncRoom(patch) {
    Object.keys(patch).forEach(function (k) { SC.room[k] = patch[k]; });
    var all = getRooms();
    all.forEach(function (r) { if (r.id === SC.roomId) Object.keys(patch).forEach(function (k) { r[k] = patch[k]; }); });
    writeJSON(ROOMS_KEY, all);
  }
  function paintRole() {
    var mgr = canManage(), n = mgr ? pendingRequests().length : 0;
    $("#settings-dot").hidden = !n;
    $(".menu > summary").setAttribute("aria-label", "Opciones de la sala" + (n ? " (" + plural(n, "solicitud pendiente", "solicitudes pendientes") + ")" : ""));
    $("#menu-settings-label").textContent = "Ajustes de la sala" + (n ? " · " + n : "");
    $$("[data-admin]").forEach(function (x) { x.hidden = !mgr; });
    $$('[data-action="invite"]').forEach(function (b) { b.hidden = !canInvite(); });
    var arch = !!SC.state.archived;
    $("#archived").hidden = !arch;
    $$("#form-chat input, #form-chat button").forEach(function (x) { x.disabled = arch; });
    $$('[data-action="upload"]').forEach(function (x) { x.disabled = arch; });
  }
  function who(ini) { return ini === "VR" ? "Tú" : member(ini).n; }
  function active() { return SC.state.members.filter(function (x) { return !x.pending; }); }
  function renderMembers() {
    var ul = $("#members");
    ul.textContent = "";
    SC.state.members.forEach(function (x) {
      var li = el("li", "row");
      li.setAttribute("data-member", x.ini);
      var wrap = el("span", "avatar-wrap");
      var av = el("span", "avatar avatar--sm avatar--" + (x.pending ? "pending" : dispC(x)), dispIni(x));
      av.setAttribute("aria-hidden", "true");
      wrap.appendChild(av);
      if (!x.pending) {
        var dot = el("i", "presence" + (x.on ? " presence--on" : ""));
        dot.setAttribute("aria-hidden", "true");
        wrap.appendChild(dot);
      }
      li.appendChild(wrap);
      li.appendChild(el("span", "row__name", x.ini === "VR" ? profile.name + " (tú)" : x.n));
      if (x.pending) li.appendChild(el("span", "row__tag row__tag--muted", "Pendiente"));
      else if (x.role) li.appendChild(el("span", "row__tag", x.role));
      else if (!x.on) {
        var off = el("span", "row__tag row__tag--muted", "Desconectado");
        off.setAttribute("aria-hidden", "true");
        li.appendChild(off);
      }
      li.appendChild(el("span", "visually-hidden", x.pending ? "Invitación pendiente" : x.on ? "En línea" : "Desconectado"));
      ul.appendChild(li);
    });
    var pend = SC.state.members.length - active().length;
    $("#members-count").textContent = String(active().length);
    $("#members-pending").textContent = pend ? " (+" + pend + ")" : "";
    $("#online-count").textContent = String(active().filter(function (x) { return x.on; }).length);
    var stack = $("#member-stack");
    stack.textContent = "";
    var shown = active().slice(0, 3);
    shown.slice().reverse().forEach(function (x) {
      var a = el("span", "avatar avatar--" + dispC(x), dispIni(x));
      a.setAttribute("aria-hidden", "true");
      stack.appendChild(a);
    });
    if (active().length > 3) {
      var more = el("span", "avatar avatar--more", "+" + (active().length - 3));
      more.setAttribute("aria-hidden", "true");
      stack.appendChild(more);
    }
    stack.setAttribute("aria-label", plural(active().length, "miembro", "miembros") + ": " + active().map(dispName).join(", "));
  }
}
