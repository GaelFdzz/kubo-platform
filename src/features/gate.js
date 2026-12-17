import { $, plural } from "../core/dom.js";
import { INV_KEY, ROOMS_KEY, readJSON, stateKey, writeJSON } from "../data/storage.js";
import { INVITES } from "../data/seeds.js";
import { defaultSettings, getInvites, getRooms, newState } from "../data/rooms.js";
import { profile } from "../core/profile.js";

  /* Pantalla de quien abre un enlace de invitación sin ser miembro: pide entrar y espera la aprobación */
  function runGate(id, code, opt) {
    var inv = opt.info || INVITES[id];
    var saved = readJSON(stateKey(id));
    var st = saved || newState(id);
    st.settings = st.settings || defaultSettings();
    st.requests = st.requests || [];
    var cfg = st.settings;
    var gate = $("#gate"), over = $("#gate-over"), title = $("#gate-title"), text = $("#gate-text"), go = $("#gate-go"), back = $("#gate-back");
    $(".shell").hidden = true;
    gate.hidden = false;
    document.title = "Invitación a " + inv.name + " — KUBO";
    var timer = 0;
    var backHref = opt.preview ? "sala.html?sala=" + encodeURIComponent(id) : "salas.html";
    function view(o) {
      over.textContent = o.over || "Invitación a una sala";
      title.textContent = o.title;
      text.textContent = o.text;
      go.hidden = !o.go;
      if (o.go) { go.textContent = o.go; go.className = "btn " + (o.sec ? "btn--secondary" : "btn--primary"); }
      go.onclick = o.on || null;
      back.textContent = o.back || "Ahora no";
      back.href = backHref;
      back.hidden = !!o.noBack;
    }
    function dropMine() {
      if (opt.preview) return;
      st.requests = st.requests.filter(function (q) { return !q.me; });
      writeJSON(stateKey(id), st);
    }
    function enter() {
      clearTimeout(timer);
      dropMine();
      if (opt.preview) {
        view({ over: "Vista previa", title: "Ya eres miembro", text: "Así lo ve quien entra: aceptaron su solicitud y la sala se abre con su chat y sus archivos.", go: "Volver a la sala", on: function () { location.href = backHref; }, noBack: true });
        return;
      }
      var list = getRooms();
      if (!list.some(function (r) { return r.id === id; })) {
        list.push({ id: id, name: inv.name, desc: inv.desc, mine: false, meta: "Te uniste hoy" });
        writeJSON(ROOMS_KEY, list);
      }
      writeJSON(INV_KEY, getInvites().filter(function (x) { return x !== id; }));
      location.replace("sala.html?sala=" + encodeURIComponent(id));
    }
    function cancel() { clearTimeout(timer); dropMine(); ready(); }
    function waiting() {
      if (!opt.preview) {
        st.requests = st.requests.filter(function (q) { return !q.me; });
        st.requests.push({ ini: "VR", n: profile.name, c: profile.c, me: true });
        writeJSON(stateKey(id), st);
      }
      view({ over: "Solicitud enviada", title: "Esperando aprobación", text: "El dueño o un administrador de «" + inv.name + "» tiene que aceptar tu solicitud. Hasta entonces no verás el chat ni los archivos. En esta demo se acepta sola en unos segundos.", go: "Cancelar solicitud", sec: true, on: cancel, noBack: true });
      timer = setTimeout(enter, 6000);
    }
    function ready() {
      var approval = cfg.approval !== false;
      view({
        title: "Te invitaron a «" + inv.name + "»",
        text: (inv.by ? inv.by + " y " + plural(Math.max(inv.members - 1, 0), "persona más estudian", "personas más estudian") + " aquí. " : "") + (approval ? "Para entrar tienes que enviar una solicitud y esperar a que un administrador la acepte." : "Puedes entrar directamente."),
        go: approval ? "Solicitar unirse" : "Unirme a la sala",
        on: approval ? waiting : enter
      });
    }
    if ((saved && saved.code !== code) || cfg.linkOn === false) {
      view({ over: "Enlace de invitación", title: "Este enlace ya no es válido", text: cfg.linkOn === false ? "El dueño desactivó el enlace de esta sala. Pide a quien te invitó que lo active o que te invite por tu nombre." : "El enlace cambió o se regeneró. Pide uno nuevo a quien te invitó.", back: opt.preview ? "Volver a la sala" : "Ir a mis salas" });
      return;
    }
    if (!opt.preview && st.requests.some(function (q) { return q.me; })) waiting(); else ready();
  }

export { runGate };
