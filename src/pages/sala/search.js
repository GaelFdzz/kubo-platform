import { $, $$, el, fileIcon, icon } from "../../core/dom.js";
import { profileHooks } from "../../core/profile.js";
import { openDialog } from "../../core/dialog.js";

export function setupSearch(SC) {
  /* ---------- Búsqueda (Ctrl+K) y atajos ---------- */
  var sOpts = [], sIdx = 0;
  function paintSearch() {
    var q = SC.norm($("#search-q").value), out = [];
    if (q) {
      SC.state.msgs.forEach(function (m, i) {
        if (m.sys) return;
        var text = (m.x || "") + " " + (m.f || "") + " " + (m.ai ? m.ai.q + " " + m.ai.t : "") + " " + (m.poll ? m.poll.q + " " + m.poll.o.map(function (o) { return o.t; }).join(" ") : "");
        if (SC.norm(text).indexOf(q) !== -1) out.push({ kind: "msg", ix: i, title: SC.who(m.a) + " · " + m.t, sub: SC.snippet(m) });
      });
      out = out.slice(-6).reverse();
      SC.state.files.forEach(function (f) { if (SC.norm(f).indexOf(q) !== -1) out.push({ kind: "file", file: f, title: f, sub: "Archivo de la sala" }); });
    }
    sOpts = out.slice(0, 10);
    sIdx = 0;
    var ul = $("#search-list");
    ul.textContent = "";
    sOpts.forEach(function (o, i) {
      var li = el("li", "mentions__item search__item" + (i === 0 ? " is-active" : ""));
      li.id = "search-" + i;
      li.setAttribute("role", "option");
      li.appendChild(icon(o.kind === "msg" ? "chat-circle" : fileIcon(o.file)));
      var t = el("span", "frow__text");
      t.appendChild(el("span", "frow__name", o.title));
      t.appendChild(el("span", "frow__meta", o.sub));
      li.appendChild(t);
      li.addEventListener("click", function () { pickSearch(i); });
      ul.appendChild(li);
    });
    var none = $("#search-none");
    none.hidden = !q || sOpts.length > 0;
    $("#search-q").setAttribute("aria-activedescendant", sOpts.length ? "search-0" : "");
  }
  function moveSearch(d) {
    if (!sOpts.length) return;
    var items = $$(".search__item");
    items[sIdx].classList.remove("is-active");
    sIdx = (sIdx + d + sOpts.length) % sOpts.length;
    items[sIdx].classList.add("is-active");
    items[sIdx].scrollIntoView({ block: "nearest" });
    $("#search-q").setAttribute("aria-activedescendant", "search-" + sIdx);
  }
  function pickSearch(i) {
    var o = sOpts[i];
    if (!o) return;
    $("#dlg-search").close();
    if (o.kind === "msg") { SC.goTo(o.ix); return; }
    var hits = SC.allEntries().filter(function (en) { return en.file === o.file; }).map(function (en) { return { file: en.file, page: en.page, text: en.text }; });
    if (hits.length) SC.openViewer(hits, 0, null);
    else SC.askAbout(o.file);
  }
  function openSearch() {
    $("#search-q").value = "";
    paintSearch();
    openDialog("#dlg-search");
  }
  $("#search-q").addEventListener("input", paintSearch);
  $("#search-q").addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); moveSearch(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); moveSearch(-1); }
    else if (e.key === "Enter") { e.preventDefault(); pickSearch(sIdx); }
  });
  $$('[data-action="search"]').forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openSearch(); }); });
  $$('[data-action="shortcuts"]').forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openDialog("#dlg-shortcuts"); }); });
  function typingIn(t) { return t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); }
  document.addEventListener("keydown", function (e) {
    var mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); return; }
    if (mod && e.key === "/") { e.preventDefault(); SC.showAi(); $("#ia-input").focus(); return; }
    if (e.key === "?" && !mod && !typingIn(e.target) && !$("dialog[open]")) { e.preventDefault(); openDialog("#dlg-shortcuts"); }
  });
  profileHooks.push(function () { SC.renderMembers(); SC.renderMessages(); });

  $("#guide").addEventListener("click", function (e) {
    if (e.target.closest("[data-guide-close]")) { SC.state.guide = false; SC.save(); return; }
    var g = e.target.closest("[data-guide-go]");
    if (!g) return;
    var k = g.getAttribute("data-guide-go");
    if (k === "invite") $('[data-action="invite"]').click();
    else if (k === "upload") SC.fileInput.click();
    else { SC.showAi(); $("#ia-input").focus(); }
  });
  $$('[data-action="guide"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      SC.state.guide = true;
      SC.save();
      if (!SC.wide.matches) SC.setTab("chat");
      SC.chatBody.scrollTop = 0;
    });
  });
}
