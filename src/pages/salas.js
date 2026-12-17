import { $, $$, el, icon, plural } from "../core/dom.js";
import { INV_KEY, ROOMS_KEY, readJSON, slug, stateKey, writeJSON } from "../data/storage.js";
import { INVITES, SEEDS, m } from "../data/seeds.js";
import { getInvites, getRooms, roomTone } from "../data/rooms.js";
import { dispC, dispIni, profile, profileHooks } from "../core/profile.js";
import { toast } from "../core/toast.js";
import { openDialog } from "../core/dialog.js";

export function initSalas() {
  var rooms = $("#rooms");
  if (!rooms) return;
    var invites = $("#invites");
    var list = getRooms();
    var pending = getInvites();
    var filter = "all";
    var query = "";

    function norm(t) { return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
    var NOISE = { de: 1, del: 1, la: 1, el: 1, los: 1, las: 1, y: 1, en: 1, para: 1, a: 1 };
    var ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
    /* Monograma de la sala: «Cálculo II» → C2, «Equipo de diseño» → ED. */
    function monogram(name) {
      var words = name.trim().split(/\s+/).filter(function (w) { return w && !NOISE[norm(w)]; });
      if (!words.length) return "?";
      if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
      var n = ROMAN[norm(words[1])];
      return (words[0].charAt(0) + (n ? String(n) : words[1].charAt(0))).toUpperCase();
    }
    function roomInfo(r) {
      var st = readJSON(stateKey(r.id));
      var seed = SEEDS[r.id];
      var members = (st && st.members) || (seed && seed.members) || [m("VR", "Valeria", "a", true)];
      var files = st && st.files ? st.files.length : (seed ? seed.files.length : 0);
      var msgs = (st && st.msgs) || (seed && seed.msgs) || [];
      var read = st ? (typeof st.read === "number" ? st.read : msgs.length) : (seed && typeof seed.read === "number" ? seed.read : msgs.length);
      var unread = msgs.slice(read).filter(function (x) { return x.a !== "VR" && !x.sys; }).length;
      var last = null;
      for (var i = msgs.length - 1; i >= 0 && !last; i--) if (!msgs[i].sys && (msgs[i].x || msgs[i].f)) last = msgs[i];
      var who = "";
      if (last) {
        var au = members.filter(function (x) { return x.ini === last.a; })[0];
        who = last.a === "VR" ? "Tú" : (au ? au.n : last.a);
      }
      var me = members.filter(function (x) { return x.ini === "VR"; })[0];
      var role = r.mine ? "owner" : me && me.role === "Administrador" ? "admin" : "member";
      return { members: members.filter(function (x) { return !x.pending; }), files: files, unread: unread, last: last, who: who, role: role };
    }
    function unreadOf(r) { return profile.notify ? roomInfo(r).unread : 0; }

    function roomCard(r) {
      var info = roomInfo(r);
      var li = el("li", "card room");
      var head = el("div", "room__head");
      head.appendChild(el("span", "mono mono--" + roomTone(r), monogram(r.name)));
      var titles = el("div", "room__titles");
      var h = el("h3", "card__title");
      var a = el("a", "room__link", r.name);
      a.href = "sala.html?sala=" + encodeURIComponent(r.id);
      h.appendChild(a);
      titles.appendChild(h);
      titles.appendChild(el("p", "room__role", r.archived ? "Archivada" : info.role === "owner" ? "Creada por ti" : info.role === "admin" ? "Administrador" : "Miembro"));
      head.appendChild(titles);
      li.appendChild(head);
      /* Círculo en la esquina con los mensajes sin leer (a partir de 100, «+99»). */
      if (unreadOf(r)) {
        var n = info.unread;
        var cnt = el("span", "room__count", n > 99 ? "+99" : String(n));
        cnt.setAttribute("role", "img");
        cnt.setAttribute("aria-label", plural(n, "mensaje sin leer", "mensajes sin leer"));
        li.classList.add("room--unread");
        li.appendChild(cnt);
      }

      /* Lo último que pasó en la sala */
      var lastP = el("p", "room__last");
      if (info.last) {
        lastP.appendChild(el("strong", null, info.who + (info.last.f && !info.last.x ? " subió " + info.last.f : ":")));
        if (info.last.x) lastP.appendChild(document.createTextNode(" " + info.last.x));
      } else {
        lastP.textContent = "Sin mensajes todavía: invita a tu grupo para empezar.";
      }
      li.appendChild(lastP);

      var foot = el("div", "room__foot");
      var people = el("p", "room__people");
      var avs = el("span", "avatars");
      avs.setAttribute("aria-hidden", "true");
      info.members.slice(0, 3).forEach(function (x) { avs.appendChild(el("span", "avatar avatar--sm avatar--" + dispC(x), dispIni(x))); });
      people.appendChild(avs);
      people.appendChild(document.createTextNode(plural(info.members.length, "miembro", "miembros")));
      foot.appendChild(people);
      var when = String(r.meta || "Recién creada").replace(/^.* subió uno /, "");
      foot.appendChild(el("p", "room__when", when.charAt(0).toUpperCase() + when.slice(1)));
      li.appendChild(foot);
      return li;
    }
    function newSlot() {
      var li = el("li", "room-new");
      var b = el("button", "room-new__btn");
      b.type = "button";
      b.setAttribute("data-action", "create");
      b.appendChild(icon("plus"));
      b.appendChild(el("span", null, "Nueva sala"));
      li.appendChild(b);
      return li;
    }
    function inviteNode(id) {
      var inv = INVITES[id];
      var li = el("li", "invite");
      li.setAttribute("data-room", id);
      var av = el("span", "avatar avatar--" + inv.c, inv.ini);
      av.setAttribute("aria-hidden", "true");
      li.appendChild(av);
      var text = el("div", "invite__text");
      text.appendChild(el("p", "invite__title", inv.name));
      text.appendChild(el("p", "invite__meta", "Te invitó " + inv.by + " · " + inv.members + " miembros"));
      li.appendChild(text);
      var actions = el("div", "actions");
      var yes = el("button", "btn btn--secondary", "Aceptar");
      yes.type = "button";
      yes.setAttribute("data-action", "accept");
      var no = el("button", "btn btn--quiet", "Rechazar");
      no.type = "button";
      no.setAttribute("data-action", "reject");
      actions.appendChild(yes);
      actions.appendChild(no);
      li.appendChild(actions);
      return li;
    }

    function setHidden(node, hide) { node.hidden = !!hide; }
    function render() {
      var q = norm(query.trim());
      var inInv = filter === "invites";
      var unreadRooms = list.filter(function (r) { return unreadOf(r) > 0; }).length;

      $("#cnt-all").textContent = String(list.length);
      $("#cnt-unread").textContent = String(unreadRooms);
      $("#cnt-invites").textContent = String(pending.length);
      setHidden($("#dot-unread"), unreadRooms === 0);
      setHidden($("#dot-invites"), pending.length === 0);
      $$(".tab").forEach(function (t) {
        var on = t.getAttribute("data-filter") === filter;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on) $("#rooms-panel").setAttribute("aria-labelledby", t.id);
      });

      /* Invitaciones: franja con las 2 primeras arriba de la grilla, o la lista completa en su pestaña. */
      var inv = pending.filter(function (id) { return !q || norm(INVITES[id].name).indexOf(q) > -1; });
      var shown = inInv ? inv : (filter === "all" ? inv.slice(0, 2) : []);
      invites.textContent = "";
      shown.forEach(function (id) { invites.appendChild(inviteNode(id)); });
      setHidden($("#invitaciones"), !shown.length);
      var more = filter === "all" && inv.length > 2;
      setHidden($("#inv-more"), !more);
      if (more) $("#inv-more-btn").textContent = "Ver todas (" + inv.length + ") →";

      /* Salas */
      rooms.textContent = "";
      var vis = inInv ? [] : list.filter(function (r) {
        if (q && norm(r.name).indexOf(q) === -1) return false;
        if (filter === "unread") return unreadOf(r) > 0;
        if (filter === "mine") return !!r.mine;
        return true;
      });
      vis.forEach(function (r) { rooms.appendChild(roomCard(r)); });
      if (!inInv && list.length && !q && (filter === "all" || filter === "mine")) rooms.appendChild(newSlot());
      setHidden(rooms, !rooms.children.length);

      var none = $("#rooms-none");
      var empty = !inInv && list.length === 0;
      var msg = "";
      if (inInv && !shown.length) msg = q ? "Ninguna invitación coincide con la búsqueda." : "No tienes invitaciones pendientes.";
      else if (!inInv && !empty && !vis.length) msg = q ? "Ninguna sala coincide con la búsqueda." : (filter === "unread" ? "No tienes salas con mensajes sin leer." : "Aún no creaste ninguna sala.");
      none.textContent = msg;
      setHidden(none, !msg);
      setHidden($("#rooms-empty"), !empty);
    }
    function setFilter(f) { filter = f; render(); }
    function addRoom(r) {
      list.push(r);
      writeJSON(ROOMS_KEY, list);
      render();
    }
    function dropInvite(id) {
      pending = pending.filter(function (x) { return x !== id; });
      writeJSON(INV_KEY, pending);
      if (filter === "invites" && !pending.length) filter = "all";
      render();
    }

    document.addEventListener("click", function (e) {
      if (e.target.closest('[data-action="create"]')) openDialog("#dlg-create");
    });
    $("#form-create").addEventListener("submit", function () {
      var name = $("#room-name");
      var desc = $("#room-desc");
      var n = name.value.trim();
      if (!n) return;
      var id = slug(n), k = 2, base = id;
      while (list.some(function (r) { return r.id === id; })) id = base + "-" + k++;
      addRoom({ id: id, name: n, desc: desc.value.trim() || "Sala nueva: invita a otros usuarios para empezar.", mine: true, meta: "Recién creada" });
      toast("Creaste la sala «" + n + "». Ábrela para invitar a tu grupo.");
      name.value = "";
      desc.value = "";
    });

    invites.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn) return;
      var li = btn.closest(".invite");
      var id = li.getAttribute("data-room");
      var inv = INVITES[id];
      if (btn.getAttribute("data-action") === "accept") {
        addRoom({ id: id, name: inv.name, desc: inv.desc, mine: false, meta: "Te uniste hoy" });
        toast("Ahora eres miembro de «" + inv.name + "».");
      } else {
        toast("Rechazaste la invitación a «" + inv.name + "».");
      }
      dropInvite(id);
    });

    var tabs = $$(".tab");
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { setFilter(t.getAttribute("data-filter")); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = tabs[(i + d + tabs.length) % tabs.length];
        setFilter(n.getAttribute("data-filter"));
        n.focus();
      });
    });
    $("#inv-more-btn").addEventListener("click", function () { setFilter("invites"); });
    $("#rooms-search").addEventListener("input", function (e) { query = e.target.value; render(); });

    profileHooks.push(render);
    render();
}
