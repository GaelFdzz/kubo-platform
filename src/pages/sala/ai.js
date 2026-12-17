import { $, el, fileIcon, hhmm, icon, plural, reduceMotion, scrollEnd } from "../../core/dom.js";
import { toast } from "../../core/toast.js";

export function setupAi(SC) {
  SC.allEntries = allEntries;
  SC.paintSources = paintSources;
  SC.renderThread = renderThread;
  SC.norm = norm;
  SC.ask = ask;
  SC.showAi = showAi;
  SC.askAbout = askAbout;
  SC.previewFile = previewFile;
  SC.renderSuggest = renderSuggest;

  /* ---------- IA privada: responde con los fragmentos de los archivos y cita cada dato ---------- */
  var STOP = {};
  "para como cual cuales cuando donde esta este esto estos sobre entre puedo quiero hacer tiene tengo porque desde hasta pero tambien segun sala archivo archivos dime explica explicame que quien".split(" ").forEach(function (w) { STOP[w] = 1; });
  function stems(s) {
    var out = {};
    s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).forEach(function (w) {
      if (!w || STOP[w]) return;
      var num = /^\d+$/.test(w);
      if (!num && w.length < 4) return;
      out[num ? w : w.slice(0, 5)] = 1;
    });
    return out;
  }
  function allEntries() { return SC.seedKb.concat(SC.state.extra); }
  function entries() { return allEntries().filter(function (e) { return SC.state.off.indexOf(e.file) === -1; }); }
  function enabledCount() { return SC.state.files.filter(function (f) { return SC.state.off.indexOf(f) === -1; }).length; }
  function paintSources() {
    var n = enabledCount();
    $("#ai-files-count").textContent = n;
    $("#src-label").textContent = "Fuentes · " + n + (n === SC.state.files.length ? "" : " de " + SC.state.files.length);
    $("#cards-label").textContent = "Tarjetas · " + SC.state.cards.length;
  }
  function sources(q, only) {
    var qs = stems(q), all = entries(), df = {};
    all.forEach(function (e) {
      if (!e._s) e._s = stems(e.kw.join(" ") + " " + e.text);
      for (var k in e._s) df[k] = (df[k] || 0) + 1;
    });
    var scored = all.filter(function (e) { return !only || e.file === only; }).map(function (e) {
      var n = 0;
      for (var k in qs) if (e._s[k]) n += 1 / df[k];   /* las palabras raras pesan más que las comunes */
      return { e: e, n: n };
    }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; });
    if (!scored.length) return [];
    var best = scored[0].n;
    return scored.filter(function (x) { return x.n >= best * 0.6; }).slice(0, 2).map(function (x) { return x.e; });
  }
  function summaryOf() {
    var msgs = SC.state.msgs.filter(function (m) { return !m.sys; });
    var today = msgs.filter(function (m) { return !m.d; });
    if (!today.length) today = msgs.slice(-6);
    var names = [];
    today.forEach(function (m) { var n = m.a === "VR" ? "ti" : SC.who(m.a); if (names.indexOf(n) === -1) names.push(n); });
    var last = today.filter(function (m) { return !m.ai && (m.x || m.poll); }).slice(-1)[0];
    var a = today.length
      ? "En el chat hay " + plural(today.length, "mensaje", "mensajes") + " de " + names.join(", ").replace(/, ([^,]*)$/, " y $1") + "." + (last ? " Lo último: «" + SC.snippet(last) + "»." : "")
      : "Todavía no hay mensajes en el chat.";
    if (SC.state.pin != null && SC.state.msgs[SC.state.pin]) a += " Tienen fijado: «" + SC.snippet(SC.state.msgs[SC.state.pin]) + "».";
    var recent = SC.state.files.filter(function (f) { return SC.state.off.indexOf(f) === -1; }).slice(0, 2);
    var b = recent.length ? "Los archivos más recientes son " + recent.join(" y ") + ". Pregúntame por cualquiera." : "Aún no hay archivos activos para que la IA los lea.";
    var hits = [];
    recent.forEach(function (f) {
      var e = entries().filter(function (en) { return en.file === f; })[0];
      if (e) hits.push({ file: e.file, page: e.page, text: e.text, kw: e.kw, ans: [hits.length ? b : a] });
    });
    if (hits.length === 1) hits[0].ans = [a + " " + b];
    return { text: a + " " + b, hits: hits };
  }
  var NOHIT = "No encontré eso en los archivos de la sala, así que prefiero no inventarlo. Prueba con una pregunta sobre su contenido.";

  function fillAnswer(qa, item, stream) {
    var ans = $(".qa__answer", qa);
    clearInterval(qa._timer);
    var sum = item.sum ? summaryOf() : null;
    var hits = sum ? sum.hits : sources(item.q, item.ctx);
    qa._cites = hits;
    ans.textContent = "";
    var plain = [], steps = [], texts = [];
    var p = el("p");
    ans.appendChild(p);
    function words(text, first) {
      text.split(" ").forEach(function (w, j) {
        steps.push(function () { p.appendChild(document.createTextNode((first && j === 0 ? "" : " ") + w)); });
      });
    }
    if (!hits.length) {
      var msg = sum ? sum.text : !enabledCount() && SC.state.files.length ? "No hay archivos activados como fuente. Actívalos en «Fuentes» para que pueda responder." : item.ctx ? "En «" + item.ctx + "» no encontré eso, así que prefiero no inventarlo." : NOHIT;
      plain.push(msg);
      words(msg, true);
    } else {
      hits.forEach(function (h, i) {
        var t = h.ans[item.v % h.ans.length];
        plain.push(t + " [" + (i + 1) + "]");
        texts.push(t);
        words(t, i === 0);
        steps.push(function () {
          var b = el("button", "cite-pill", String(i + 1));
          b.type = "button";
          b.setAttribute("data-i", String(i));
          b.setAttribute("aria-label", "Ver la fuente " + (i + 1) + ": " + h.file + ", página " + h.page);
          p.appendChild(b);
        });
      });
    }
    function tail() {
      if (hits.length) {
        var list = el("div", "cites");
        hits.forEach(function (h, i) {
          var c = el("button", "cite");
          c.type = "button";
          c.setAttribute("data-i", String(i));
          c.appendChild(icon(fileIcon(h.file)));
          c.appendChild(document.createTextNode(h.file + " · p. " + h.page));
          list.appendChild(c);
          plain.push("[" + (i + 1) + "] " + h.file + " · p. " + h.page);
        });
        ans.appendChild(list);
      }
      var bar = el("div", "qa__actions");
      var acts = [["copy", "Copiar la respuesta", "Copiar", "copy"], ["card", "Guardar como tarjeta de estudio", "Guardar tarjeta", "cards"], ["share", "Compartir la respuesta en el chat global", "Compartir en el chat global", "share-network"], ["regen", "Regenerar la respuesta", "Regenerar", "arrow-clockwise"]];
      if (!hits.length) acts = acts.filter(function (d) { return d[0] !== "card"; });
      acts.forEach(function (d) {
        var b = el("button", "icon-btn icon-btn--sm");
        b.type = "button";
        b.setAttribute("data-act", d[0]);
        b.setAttribute("aria-label", d[1]);
        b.title = d[2];
        b.appendChild(icon(d[3]));
        bar.appendChild(b);
      });
      ans.appendChild(bar);
      qa._plain = plain.join("\n");
      qa._text = hits.length ? texts.join(" ") : plain[0];
      ans.removeAttribute("aria-busy");
    }
    if (!stream || reduceMotion) {
      steps.forEach(function (s) { s(); });
      tail();
      return;
    }
    /* Streaming: el texto va saliendo palabra a palabra y las fuentes llegan al final. */
    ans.setAttribute("aria-busy", "true");
    var i = 0;
    qa._timer = setInterval(function () {
      if (i < steps.length) { steps[i++](); scrollEnd(SC.threadBody); }
      else { clearInterval(qa._timer); tail(); scrollEnd(SC.threadBody); }
    }, 32);
  }
  function qaNode(item, delay) {
    var qa = el("div", "qa");
    qa._item = item;
    if (item.ctx) qa.appendChild(el("p", "qa__ctx", "Sobre «" + item.ctx + "»"));
    qa.appendChild(el("p", "qa__question", item.q));
    var ans = el("div", "qa__answer");
    qa.appendChild(ans);
    if (delay) {
      ans.setAttribute("aria-busy", "true");
      ans.appendChild(el("p", null, "Buscando en los archivos de la sala…"));
      setTimeout(function () { fillAnswer(qa, item, true); renderSuggest(); }, delay);
    } else fillAnswer(qa, item, false);
    return qa;
  }
  function renderThread() {
    SC.thread.textContent = "";
    SC.state.qa.forEach(function (item) { SC.thread.appendChild(qaNode(item, 0)); });
    scrollEnd(SC.threadBody);
  }
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
  var ctx = null;
  function ask(q, extra) {
    var item = { q: q, v: 0 };
    if (extra) for (var k in extra) item[k] = extra[k];
    if (ctx && !item.sum) item.ctx = ctx;
    SC.state.qa.push(item);
    SC.save();
    SC.thread.appendChild(qaNode(item, 700));
    scrollEnd(SC.threadBody);
    SC.fitBubbles();
    renderSuggest();
  }
  $("#form-ia").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = $("#ia-input");
    var q = input.value.trim();
    if (!q) return;
    input.value = "";
    ask(q);
  });

  /* Contexto: preguntar a la IA sobre un archivo concreto. */
  function setContext(file) {
    ctx = file;
    $("#ctx").hidden = !file;
    $("#ctx-name").textContent = file || "";
    renderSuggest();
  }
  $("#ctx-clear").addEventListener("click", function () { setContext(null); $("#ia-input").focus(); });
  function showAi() {
    SC.setPanel("ai", true);
    if (!SC.wide.matches) SC.setTab("ai");
  }
  function askAbout(file) {
    showAi();
    setContext(file);
    if (SC.state.off.indexOf(file) !== -1) {
      SC.state.off.splice(SC.state.off.indexOf(file), 1);
      SC.save();
      paintSources();
      toast("Activé «" + file + "» como fuente de la IA.");
    }
    if (!entries().some(function (x) { return x.file === file; })) {
      toast("En esta demo la IA solo lee los archivos de ejemplo y los .txt o .md que subas.");
    }
    $("#ia-input").focus();
  }
  SC.filesList.addEventListener("click", function (e) {
    var dl = e.target.closest("[data-del-file]");
    if (dl) { SC.askDeleteFile(dl.getAttribute("data-del-file")); return; }
    var po = e.target.closest("[data-open-file]");
    if (po) { previewFile(po.getAttribute("data-open-file"), po); return; }
    var b = e.target.closest("[data-ask]");
    if (b) askAbout(b.getAttribute("data-ask"));
  });
  function previewFile(name, from) {
    var hits = allEntries().filter(function (en) { return en.file === name; }).map(function (en) { return { file: en.file, page: en.page, text: en.text }; }).sort(function (a, b) { return a.page - b.page; });
    if (!hits.length) hits = [{ file: name, page: 1, text: null }];
    SC.openViewer(hits, 0, from, true);
  }

  /* Preguntas sugeridas: salen de los archivos (o del archivo elegido) y desaparecen al hacerlas. */
  function renderSuggest() {
    var asked = {};
    SC.state.qa.forEach(function (i) { asked[norm(i.q)] = 1; });
    var box = $("#suggest");
    box.textContent = "";
    entries().filter(function (e) { return e.q && !asked[norm(e.q)] && (!ctx || e.file === ctx); }).slice(0, 2).forEach(function (e) {
      var b = el("button", "suggest__chip", e.q);
      b.type = "button";
      b.addEventListener("click", function () { ask(e.q); });
      box.appendChild(b);
    });
  }

  /* Copiar y regenerar, y abrir una fuente desde la cita. */
  SC.viewer = $("#viewer");
  SC.vState = { cites: [], i: 0, from: null };
  SC.thread.addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn) return;
    var qa = btn.closest(".qa");
    if (btn.hasAttribute("data-act")) {
      var act = btn.getAttribute("data-act");
      if (act === "share") {
        if (!qa._cites || !qa._text) return;
        SC.push({ a: "VR", t: hhmm(), x: "Les comparto lo que me respondió la IA:", ai: { q: qa._item.q, t: qa._text, c: qa._cites.map(function (h) { return { file: h.file, page: h.page, text: h.text }; }) } });
        toast("Respuesta compartida en el chat global.");
        if (!SC.wide.matches) SC.setTab("chat");
      } else if (act === "card") {
        if (!qa._text) return;
        var dup = SC.state.cards.some(function (c) { return c.q === qa._item.q && c.a === qa._text; });
        if (dup) { toast("Esa tarjeta ya está guardada."); return; }
        var c0 = qa._cites && qa._cites[0];
        SC.state.cards.push({ q: qa._item.q, a: qa._text, f: c0 ? c0.file : "", p: c0 ? c0.page : 0 });
        SC.save();
        paintSources();
        SC.renderCards();
        var cic = $("i", btn);
        cic.className = "ph ph-check";
        setTimeout(function () { cic.className = "ph ph-cards"; }, 1500);
        toast("Tarjeta guardada. Tienes " + plural(SC.state.cards.length, "tarjeta", "tarjetas") + " en la sala.");
      } else if (act === "copy") {
        var ok = function () {
          var ic = $("i", btn);
          ic.className = "ph ph-check";
          setTimeout(function () { ic.className = "ph ph-copy"; }, 1500);
          toast("Respuesta copiada.");
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(qa._plain || "").then(ok, function () { toast("No se pudo copiar la respuesta."); });
        else toast("Tu navegador no permite copiar desde aquí.");
      } else {
        var item = qa._item;
        item.v++;
        SC.save();
        var ans = $(".qa__answer", qa);
        clearInterval(qa._timer);
        ans.setAttribute("aria-busy", "true");
        ans.textContent = "";
        ans.appendChild(el("p", null, "Buscando de nuevo en los archivos…"));
        setTimeout(function () { fillAnswer(qa, item, true); }, 600);
      }
      return;
    }
    if (btn.hasAttribute("data-i") && qa._cites && qa._cites.length) SC.openViewer(qa._cites, parseInt(btn.getAttribute("data-i"), 10), btn);
  });
}
