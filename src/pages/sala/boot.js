import { plural, scrollEnd } from "../../core/dom.js";
import { DEMO } from "../../data/storage.js";
import { toast } from "../../core/toast.js";

export function setupBoot(SC) {
  /* ---------- Arranque: pinta todo desde lo guardado ---------- */
  SC.renderMembers();
  SC.paintRole();
  SC.renderMessages();
  SC.renderGuide();
  SC.renderFiles();
  SC.renderThread();
  SC.renderSuggest();
  ["rail", "ai"].forEach(function (n) { if (SC.state.ui[n] === "closed") SC.setPanel(n, false); });
  SC.applyTab();
  if (!SC.markEl) scrollEnd(SC.chatBody);
  setTimeout(SC.markRead, 2500);
  if (SC.canManage() && SC.pendingRequests().length) setTimeout(function () { toast("Tienes " + plural(SC.pendingRequests().length, "solicitud de ingreso pendiente", "solicitudes de ingreso pendientes") + ": ábrelas en Ajustes."); }, 1500);
  if (SC.joinCode && !SC.params.get("vista")) setTimeout(function () { toast("Ya eres miembro de esta sala."); }, 800);
  /* Los mensajes nuevos se anuncian al lector de pantalla; los que ya estaban al cargar, no. */
  setTimeout(function () {
    SC.messages.setAttribute("role", "log");
    SC.messages.setAttribute("aria-live", "polite");
    SC.messages.setAttribute("aria-relevant", "additions");
    SC.messages.setAttribute("aria-label", "Mensajes del chat global");
    SC.thread.setAttribute("role", "log");
    SC.thread.setAttribute("aria-live", "polite");
    SC.thread.setAttribute("aria-relevant", "additions");
    SC.thread.setAttribute("aria-label", "Tu conversación privada con la IA");
  }, 300);
  SC.fitBubbles();
  SC.state.members.forEach(function (x) { if (x.pending) SC.scheduleAccept(x.ini); });

  if (DEMO) SC.runDemo();

  /* La primera vez que entras a Cálculo II, la sala se anima sola: Sofía escribe y Ana se conecta. */
  if (!SC.state.ambient && !DEMO) {
    setTimeout(function () {
      SC.state.ambient = true;
      SC.save();
      SC.simulateReply("SL", "Ya revisé el ejercicio 4: me da lo mismo que a la IA.", 0, 2600);
    }, 7000);
    setTimeout(function () { SC.member("AL").on = true; SC.renderMembers(); SC.save(); }, 16000);
  }
}
