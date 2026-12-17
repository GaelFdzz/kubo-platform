import { $, $$, el, hhmm, icon, plural } from "../../core/dom.js";
import { toast } from "../../core/toast.js";
import { openDialog } from "../../core/dialog.js";

export function setupPolls(SC) {
  SC.pollNode = pollNode;

  /* ---------- Encuestas rápidas ---------- */
  function pollNode(x, ix) {
    var po = x.poll, total = po.o.reduce(function (n, o) { return n + o.v.length; }, 0);
    var box = el("div", "poll");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Encuesta: " + po.q);
    var hd = el("p", "poll__head");
    hd.appendChild(icon("chart-bar-horizontal"));
    hd.appendChild(document.createTextNode("Encuesta"));
    box.appendChild(hd);
    box.appendChild(el("p", "poll__q", po.q));
    var top = Math.max.apply(null, po.o.map(function (o) { return o.v.length; }));
    po.o.forEach(function (o, k) {
      var mine = o.v.indexOf("VR") !== -1;
      var b = el("button", "poll__opt" + (mine ? " poll__opt--on" : ""));
      b.type = "button";
      b.setAttribute("data-poll", String(ix));
      b.setAttribute("data-opt", String(k));
      b.setAttribute("aria-pressed", mine ? "true" : "false");
      b.setAttribute("aria-label", o.t + ": " + plural(o.v.length, "voto", "votos") + (o.v.length ? " (" + o.v.map(SC.who).join(", ") + ")" : ""));
      b.style.setProperty("--w", (total ? Math.round((o.v.length / total) * 100) : 0) + "%");
      b.appendChild(el("span", "poll__label", o.t));
      b.appendChild(el("span", "poll__n", String(o.v.length)));
      if (top && o.v.length === top) b.classList.add("poll__opt--lead");
      box.appendChild(b);
    });
    box.appendChild(el("p", "poll__meta", plural(total, "voto", "votos") + " · puedes cambiar el tuyo"));
    return box;
  }
  function repaintPoll(ix) {
    var li = SC.messages.querySelector('[data-ix="' + ix + '"]');
    var old = li && li.querySelector(".poll");
    if (old) old.replaceWith(pollNode(SC.state.msgs[ix], ix));
  }
  function votePoll(ix, k, ini) {
    var po = SC.state.msgs[ix] && SC.state.msgs[ix].poll;
    if (!po || !po.o[k]) return;
    var had = po.o[k].v.indexOf(ini) !== -1;
    po.o.forEach(function (o) { var i = o.v.indexOf(ini); if (i !== -1) o.v.splice(i, 1); });
    if (!had) po.o[k].v.push(ini);
    SC.save();
    repaintPoll(ix);
  }
  SC.messages.addEventListener("click", function (e) {
    var b = e.target.closest(".poll__opt");
    if (b) votePoll(parseInt(b.getAttribute("data-poll"), 10), parseInt(b.getAttribute("data-opt"), 10), "VR");
  });
  var pollOpts = 2;
  function paintPollForm() {
    var box = $("#poll-opts");
    var keep = $$("input", box).map(function (i) { return i.value; });
    box.textContent = "";
    for (var i = 0; i < pollOpts; i++) {
      var f = el("div", "field");
      var lb = el("label", null, "Opción " + (i + 1));
      lb.setAttribute("for", "poll-o" + i);
      var inp = document.createElement("input");
      inp.className = "input";
      inp.id = "poll-o" + i;
      inp.type = "text";
      inp.maxLength = 40;
      inp.autocomplete = "off";
      inp.value = keep[i] || "";
      f.appendChild(lb);
      f.appendChild(inp);
      box.appendChild(f);
    }
    $("#poll-add").hidden = pollOpts >= 4;
  }
  $$('[data-action="poll"]').forEach(function (b) {
    b.addEventListener("click", function () {
      pollOpts = 2;
      $("#poll-q").value = "";
      $("#poll-opts").textContent = "";
      paintPollForm();
      openDialog("#dlg-poll");
    });
  });
  $("#poll-add").addEventListener("click", function () { pollOpts++; paintPollForm(); $("#poll-o" + (pollOpts - 1)).focus(); });
  $("#form-poll").addEventListener("submit", function (e) {
    var q = $("#poll-q").value.trim();
    var opts = $$("#poll-opts input").map(function (i) { return i.value.trim(); }).filter(Boolean);
    if (!q || opts.length < 2) { e.preventDefault(); toast("Escribe la pregunta y al menos dos opciones."); return; }
    SC.push({ a: "VR", t: hhmm(), poll: { q: q, o: opts.map(function (t) { return { t: t, v: [] }; }) } });
    var ix = SC.state.msgs.length - 1;
    if (!SC.wide.matches) SC.setTab("chat");
    /* Los demás miembros en línea votan solos, como en una sala real. */
    SC.active().filter(function (m) { return m.ini !== "VR" && m.on; }).slice(0, 2).forEach(function (m, n) {
      setTimeout(function () { votePoll(ix, Math.floor(Math.random() * opts.length), m.ini); }, 3500 + n * 4500);
    });
  });
}
