import { $, el, fileIcon, icon } from "../../core/dom.js";
import { openDialog } from "../../core/dialog.js";

export function setupSources(SC) {
  SC.renderCards = renderCards;

  /* ---------- Fuentes de la IA, resumen y tarjetas de estudio ---------- */
  function renderSources() {
    var ul = $("#src-list");
    ul.textContent = "";
    SC.state.files.forEach(function (f, i) {
      var li = el("li", "frow");
      var lb = el("label", "check src__item");
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.setAttribute("data-src", f);
      cb.checked = SC.state.off.indexOf(f) === -1;
      lb.appendChild(cb);
      lb.appendChild(icon(fileIcon(f)));
      var t = el("span", "frow__text");
      t.appendChild(el("span", "frow__name", f));
      t.appendChild(el("span", "frow__meta", SC.allEntries().some(function (e) { return e.file === f; }) ? "La IA puede leerlo" : "Sin contenido de demostración"));
      lb.appendChild(t);
      li.appendChild(lb);
      ul.appendChild(li);
    });
  }
  $("#src-list").addEventListener("change", function (e) {
    var f = e.target.getAttribute("data-src");
    if (f == null) return;
    var i = SC.state.off.indexOf(f);
    if (e.target.checked && i !== -1) SC.state.off.splice(i, 1);
    if (!e.target.checked && i === -1) SC.state.off.push(f);
    SC.save();
    SC.paintSources();
    SC.renderSuggest();
  });
  function setAllSources(on) {
    SC.state.off = on ? [] : SC.state.files.slice();
    SC.save();
    renderSources();
    SC.paintSources();
    SC.renderSuggest();
  }
  $("#src-all").addEventListener("click", function () { setAllSources(true); });
  $("#src-none").addEventListener("click", function () { setAllSources(false); });
  $("#src-btn").addEventListener("click", function () { renderSources(); openDialog("#dlg-sources"); });
  $("#sum-btn").addEventListener("click", function () { SC.ask("Resumir la sala", { sum: true }); });

  function renderCards() {
    var ul = $("#cards-list");
    ul.textContent = "";
    $("#cards-none").hidden = SC.state.cards.length > 0;
    SC.state.cards.forEach(function (c, i) {
      var li = el("li");
      var d = el("details", "card");
      var sm = el("summary", "card__q", c.q);
      d.appendChild(sm);
      var body = el("div", "card__a");
      body.appendChild(el("p", null, c.a));
      var foot = el("p", "card__foot");
      if (c.f) foot.appendChild(el("span", null, c.f + " · p. " + c.p));
      var rm = el("button", "btn btn--secondary", "Eliminar");
      rm.type = "button";
      rm.setAttribute("data-del-card", String(i));
      rm.setAttribute("aria-label", "Eliminar la tarjeta: " + c.q);
      foot.appendChild(rm);
      body.appendChild(foot);
      d.appendChild(body);
      li.appendChild(d);
      ul.appendChild(li);
    });
  }
  $("#cards-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-del-card]");
    if (!b) return;
    SC.state.cards.splice(parseInt(b.getAttribute("data-del-card"), 10), 1);
    SC.save();
    renderCards();
    SC.paintSources();
  });
  $("#cards-btn").addEventListener("click", function () { renderCards(); openDialog("#dlg-cards"); });
}
