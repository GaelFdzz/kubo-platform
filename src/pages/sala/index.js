import { $, $$, el, icon } from "../../core/dom.js";
import { readJSON, stateKey, writeJSON } from "../../data/storage.js";
import { INVITES, SEEDS } from "../../data/seeds.js";
import { getRooms, loadState, newState } from "../../data/rooms.js";
import { runGate } from "../../features/gate.js";
import { dispName, profile } from "../../core/profile.js";
import { setupRoles } from "./roles.js";
import { setupChat } from "./chat.js";
import { setupFiles } from "./files.js";
import { setupAi } from "./ai.js";
import { setupViewer } from "./viewer.js";
import { setupInvite } from "./invite.js";
import { setupDetails } from "./details.js";
import { setupConfirm } from "./confirm.js";
import { setupSettings } from "./settings.js";
import { setupMobile } from "./mobile.js";
import { setupSources } from "./sources.js";
import { setupPolls } from "./polls.js";
import { setupSearch } from "./search.js";
import { setupDemo } from "./demo.js";
import { setupBoot } from "./boot.js";

export function initSala() {
  var SC = {};
  SC.save = save;
  SC.renderGuide = renderGuide;
  SC.paintHeader = paintHeader;

  SC.messages = $("#messages");
  if (!SC.messages) return;
    SC.params = new URLSearchParams(location.search);
    SC.roomId = SC.params.get("sala") || "calculo-ii";
    SC.joinCode = SC.params.get("unirse");
    SC.room = getRooms().filter(function (r) { return r.id === SC.roomId; })[0];
    if (!SC.room && SC.joinCode && INVITES[SC.roomId]) { runGate(SC.roomId, SC.joinCode, {}); return; }
    if (SC.room && SC.joinCode && SC.params.get("vista")) {
      var st0 = readJSON(stateKey(SC.roomId)) || newState(SC.roomId);
      var boss0 = st0.members.filter(function (x) { return /^Creador/.test(x.role); })[0];
      runGate(SC.roomId, SC.joinCode, { preview: true, info: { name: SC.room.name, desc: SC.room.desc, by: boss0 ? dispName(boss0) : profile.name, members: st0.members.filter(function (x) { return !x.pending; }).length } });
      return;
    }
    if (!SC.room) { location.replace("salas.html"); return; }

    SC.chatBody = SC.messages.closest(".pane__body");
    SC.thread = $("#thread");
    SC.threadBody = SC.thread.closest(".pane__body");
    SC.filesList = $("#files");
    SC.fileInput = $("#file-input");
    SC.seedKb = (SEEDS[SC.roomId] && SEEDS[SC.roomId].kb) || [];

    SC.state = loadState(SC.roomId);
    function save() { writeJSON(stateKey(SC.roomId), SC.state); renderGuide(); }

    /* Guía de primeros pasos: se completa sola con lo que haces en la sala */
    var guideSig = null;
    function renderGuide() {
      var box = $("#guide");
      if (!box) return;
      var steps = [
        { k: "invite", t: "Invita a tu grupo", d: "Comparte el enlace o invita por nombre.", done: SC.state.members.length > 1, b: "Invitar" },
        { k: "upload", t: "Sube un archivo", d: "Apuntes, guías o ejercicios.", done: SC.state.files.length > 0, b: "Subir archivo" },
        { k: "ask", t: "Pregunta a la IA", d: "Responde con tus archivos y cita la fuente.", done: SC.state.qa.length > 0, b: "Preguntar" }
      ];
      var sig = String(SC.state.guide) + steps.map(function (x) { return x.done ? 1 : 0; }).join("");
      if (sig === guideSig) return;
      guideSig = sig;
      box.textContent = "";
      box.hidden = !SC.state.guide;
      if (!SC.state.guide) return;
      var n = steps.filter(function (x) { return x.done; }).length;
      var head = el("div", "guide__head");
      var title = el("h3", "guide__title", n === 3 ? "Tu sala está lista" : "Primeros pasos");
      title.id = "guide-title";
      head.appendChild(title);
      head.appendChild(el("span", "guide__count", n + " de 3"));
      var close = el("button", "icon-btn icon-btn--sm");
      close.type = "button";
      close.setAttribute("data-guide-close", "1");
      close.setAttribute("aria-label", "Descartar la guía");
      close.appendChild(icon("x"));
      head.appendChild(close);
      box.appendChild(head);
      var ol = el("ol", "guide__steps");
      steps.forEach(function (x) {
        var li = el("li", "guide__step" + (x.done ? " is-done" : ""));
        li.appendChild(icon(x.done ? "check-circle" : "circle"));
        var tx = el("span", "guide__text");
        tx.appendChild(el("span", "guide__name", x.t));
        tx.appendChild(el("span", "guide__desc", x.d));
        li.appendChild(tx);
        if (!x.done) {
          var b = el("button", "btn btn--secondary", x.b);
          b.type = "button";
          b.setAttribute("data-guide-go", x.k);
          li.appendChild(b);
        }
        ol.appendChild(li);
      });
      box.appendChild(ol);
    }
    if (!readJSON(stateKey(SC.roomId))) save();

    /* Cabecera de la sala */
    SC.unread = 0;
    function paintHeader() {
      document.title = (SC.unread && profile.notify ? "(" + SC.unread + ") " : "") + SC.room.name + " — Sala de estudio · KUBO";
      $$("[data-room-name]").forEach(function (n) { n.textContent = SC.room.name; });
      $("#room-meta").textContent = SC.room.desc || "";
      $("#room-meta").hidden = !SC.room.desc;
      $("#invite-room").textContent = SC.room.name;
    }
    paintHeader();

  setupRoles(SC);
  setupChat(SC);
  setupFiles(SC);
  setupAi(SC);
  setupViewer(SC);
  setupInvite(SC);
  setupDetails(SC);
  setupConfirm(SC);
  setupSettings(SC);
  setupMobile(SC);
  setupSources(SC);
  setupPolls(SC);
  setupSearch(SC);
  setupDemo(SC);
  setupBoot(SC);
}
