import { $, reduceMotion, scrollEnd } from "../../core/dom.js";

export function setupDemo(SC) {
  SC.runDemo = runDemo;

  /* ---------- Simulación de la portada: la sala funciona sola, en bucle ---------- */
  function runDemo() {
    document.body.setAttribute("data-demo", "");
    var QUESTION = "¿Cuándo conviene usar integración por partes?";
    var THANKS = "Gracias, Diego. Repasamos a las 5.";
    var timers = [];
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function reset() {
      timers.forEach(clearTimeout);
      timers = [];
      SC.state.msgs = [{ a: "SL", t: "15:36", x: "¿Alguien revisó el ejercicio 4 de integrales por partes?" }];
      SC.state.files = ["Guia_parcial.docx", "Series_y_convergencia.pdf", "Apuntes_semana_3.docx"];
      SC.state.fmeta = {};
      SC.state.extra = [];
      SC.state.qa = [];
      SC.state.cards = [];
      SC.state.off = [];
      SC.state.pin = null;
      SC.state.guide = false;
      SC.state.read = SC.state.msgs.length;
      SC.hideTyping();
      SC.closeViewer();
      SC.chatInput.value = "";
      $("#ia-input").value = "";
      SC.renderMessages();
      SC.renderFiles();
      SC.renderThread();
      SC.renderSuggest();
      if (!SC.wide.matches) SC.setTab("chat");
      scrollEnd(SC.chatBody);
    }
    function typeInto(input, text, box, done) {
      var i = 0;
      box.setAttribute("data-typing", "");
      (function step() {
        input.value = text.slice(0, ++i);
        if (i < text.length) timers.push(setTimeout(step, 38 + Math.random() * 40));
        else timers.push(setTimeout(function () { box.removeAttribute("data-typing"); input.value = ""; done(); }, 380));
      })();
    }
    function react(ix, e, ini) {
      var x = SC.state.msgs[ix];
      x.r = x.r || {};
      (x.r[e] = x.r[e] || []).push(ini);
      var li = SC.messages.querySelector('[data-ix="' + ix + '"]');
      var box = li && li.querySelector(".reacts");
      if (box) SC.paintReacts(box, x);
    }
    function upload(name, by) {
      SC.state.files.unshift(name);
      SC.state.fmeta[name] = { by: by, t: "Hoy" };
      SC.renderFiles();
    }
    function typingThen(ini, ms, fn) { SC.showTyping(ini); at(ms, function () { SC.hideTyping(); fn(); }); }

    function play() {
      reset();
      at(900, function () {
        typingThen("DM", 1900, function () {
          upload("Integrales_por_partes.pdf", "DM");
          SC.push({ a: "DM", t: "15:38", x: "Sí, acabo de subir el PDF a la sala.", f: "Integrales_por_partes.pdf" });
        });
      });
      at(4200, function () {
        if (!SC.wide.matches) SC.setTab("ai");
        typeInto($("#ia-input"), QUESTION, $("#form-ia"), function () { SC.ask(QUESTION); });
      });
      at(11800, function () { var c = $(".qa:last-child .cite", SC.thread); if (c) c.click(); });
      at(15600, function () { SC.closeViewer(); });
      at(16200, function () {
        if (!SC.wide.matches) SC.setTab("chat");
        typeInto(SC.chatInput, THANKS, $("#form-chat"), function () {
          SC.push({ a: "VR", t: "15:41", x: THANKS });
          var ix = SC.state.msgs.length - 1;
          at(1300, function () { react(ix, "🎉", "DM"); });
          at(2600, function () { typingThen("SL", 1700, function () { SC.push({ a: "SL", t: "15:42", x: "¡Perfecto! Nos vemos ahí." }); }); });
        });
      });
      at(25500, function () { document.body.setAttribute("data-demo-out", ""); });
      at(26200, function () { document.body.removeAttribute("data-demo-out"); play(); });
    }
    function still() {
      reset();
      upload("Integrales_por_partes.pdf", "DM");
      SC.state.msgs.push({ a: "DM", t: "15:38", x: "Sí, acabo de subir el PDF a la sala.", f: "Integrales_por_partes.pdf" });
      SC.state.msgs.push({ a: "VR", t: "15:41", x: THANKS, r: { "🎉": ["DM"] } });
      SC.state.msgs.push({ a: "SL", t: "15:42", x: "¡Perfecto! Nos vemos ahí." });
      SC.state.qa.push({ q: QUESTION, v: 0 });
      SC.renderMessages();
      SC.renderThread();
      SC.renderSuggest();
      scrollEnd(SC.chatBody);
    }
    if (reduceMotion) still(); else play();
  }
}
