import { $, $$, el, fileIcon, hhmm, icon, plural, reduceMotion } from "../../core/dom.js";
import { profile } from "../../core/profile.js";
import { toast } from "../../core/toast.js";
import { openDialog } from "../../core/dialog.js";

export function setupFiles(SC) {
  SC.renderFiles = renderFiles;
  SC.askDeleteFile = askDeleteFile;

  /* ---------- Archivos: solo los miembros suben; los ven todos ---------- */
  var showAllFiles = false;
  var VISIBLE_FILES = 4;
  function renderFiles() {
    SC.filesList.textContent = "";
    if (!SC.state.files.length) SC.filesList.appendChild(el("li", "row row--empty", "Aún no hay archivos. Sube el primero con +."));
    SC.state.files.forEach(function (name, i) {
      var li = el("li", "row");
      li.appendChild(icon(fileIcon(name)));
      var ob = el("button", "row__name row__open");
      var dot = name.lastIndexOf(".");
      ob.appendChild(el("span", "row__stem", dot > 0 ? name.slice(0, dot) : name));
      if (dot > 0) ob.appendChild(el("span", "row__ext", name.slice(dot)));
      ob.type = "button";
      ob.title = name;
      ob.setAttribute("data-open-file", name);
      var fi = fileInfo(name);
      var tx = el("span", "row__text");
      tx.appendChild(ob);
      tx.appendChild(el("span", "row__meta", SC.who(fi.by) + " · " + fi.when));
      li.appendChild(tx);
      li.classList.add("row--file");
      var ask = el("button", "icon-btn icon-btn--sm row__ask");
      ask.type = "button";
      ask.setAttribute("data-ask", name);
      ask.setAttribute("aria-label", "Preguntar a la IA sobre " + name);
      ask.appendChild(icon("sparkle"));
      li.appendChild(ask);
      if (canDelete(name)) li.appendChild(delBtn(name, "row__ask"));
      if (!showAllFiles && i >= VISIBLE_FILES) li.hidden = true;
      SC.filesList.appendChild(li);
    });
    var n = String(SC.state.files.length);
    $("#files-count").textContent = n;
    SC.paintSources();
    var more = $("#files-more");
    more.hidden = SC.state.files.length <= VISIBLE_FILES;
    more.setAttribute("aria-expanded", showAllFiles ? "true" : "false");
    $("#files-more-label").textContent = "Ver todos (" + n + ")";
    renderAllFiles();
    $("#ai-intro").textContent = SC.state.files.length
      ? "Pregunta lo que quieras: la IA responde con los archivos de la sala y te dice de dónde salió cada dato."
      : "Sube un archivo a la sala y pregúntale a la IA: responderá con lo que diga y te indicará de dónde salió cada dato.";
  }
  /* Cada miembro borra solo lo que subió; el dueño y los administradores, cualquier archivo */
  function canDelete(name) { return SC.canManage() || fileInfo(name).by === "VR"; }
  function delBtn(name, extra) {
    var b = el("button", "icon-btn icon-btn--sm" + (extra ? " " + extra : ""));
    b.type = "button";
    b.setAttribute("data-del-file", name);
    b.setAttribute("aria-label", "Eliminar " + name);
    b.appendChild(icon("trash"));
    return b;
  }
  function askDeleteFile(name) {
    if (!canDelete(name)) { toast("Solo puedes eliminar los archivos que subiste."); return; }
    var mineF = fileInfo(name).by === "VR";
    SC.askConfirm({
      title: "¿Eliminar «" + name + "»?",
      text: (mineF ? "Es un archivo tuyo. " : "Lo subió " + SC.who(fileInfo(name).by) + ". ") + "Se quita de la sala para todos y la IA deja de citarlo. No se puede deshacer.",
      ok: "Eliminar archivo",
      onOk: function () {
        var i = SC.state.files.indexOf(name);
        if (i < 0) return;
        SC.state.files.splice(i, 1);
        if (SC.state.fmeta) delete SC.state.fmeta[name];
        SC.state.extra = SC.state.extra.filter(function (x) { return x.file !== name; });
        SC.state.off = SC.state.off.filter(function (f) { return f !== name; });
        SC.state.msgs.forEach(function (x) { if (x.f === name) x.fgone = true; });
        SC.push({ sys: true, t: hhmm(), x: profile.name + " eliminó «" + name + "» de la sala." });
        SC.renderMessages();
        renderFiles();
        SC.renderSuggest();
        SC.save();
        toast("«" + name + "» se eliminó de la sala.");
      }
    });
  }
  /* Panel con todos los archivos: buscador, orden y quién subió cada uno */
  function fileInfo(name) {
    var meta = (SC.state.fmeta || {})[name];
    var by = meta && meta.by;
    if (!by) SC.state.msgs.forEach(function (x) { if (x.f === name && !by) by = x.a; });
    var i = SC.state.files.indexOf(name);
    if (!by) {
      var pool = SC.active(), h = 0;
      for (var k = 0; k < name.length; k++) h += name.charCodeAt(k);
      by = pool[h % pool.length].ini;
    }
    return { by: by, when: meta && meta.t ? meta.t : (i < 2 ? "Hoy" : i < 5 ? "Ayer" : "Hace " + (i - 2) + " días") };
  }
  function renderAllFiles() {
    var q = SC.norm($("#files-q").value), sort = $("#files-sort").value;
    var rows = SC.state.files.map(function (n, i) { var f = fileInfo(n); return { n: n, i: i, by: SC.who(f.by), when: f.when }; })
      .filter(function (r) { return !q || SC.norm(r.n).indexOf(q) !== -1 || SC.norm(r.by).indexOf(q) !== -1; });
    if (sort === "name") rows.sort(function (a, b) { return a.n.localeCompare(b.n, "es"); });
    else if (sort === "by") rows.sort(function (a, b) { return a.by.localeCompare(b.by, "es") || a.i - b.i; });
    var ul = $("#files-all");
    ul.textContent = "";
    rows.forEach(function (r) {
      var li = el("li", "frow");
      li.appendChild(icon(fileIcon(r.n)));
      var t = el("span", "frow__text");
      var fo = el("button", "frow__name frow__open", r.n);
      fo.type = "button";
      fo.setAttribute("data-open-file", r.n);
      t.appendChild(fo);
      t.appendChild(el("span", "frow__meta", "Subido por " + r.by + " · " + r.when));
      li.appendChild(t);
      var b = el("button", "icon-btn icon-btn--sm");
      b.type = "button";
      b.setAttribute("data-ask", r.n);
      b.setAttribute("aria-label", "Preguntar a la IA sobre " + r.n);
      b.title = "Preguntar a la IA sobre este archivo";
      b.appendChild(icon("sparkle"));
      li.appendChild(b);
      if (canDelete(r.n)) li.appendChild(delBtn(r.n, ""));
      ul.appendChild(li);
    });
    var none = $("#files-empty");
    none.hidden = rows.length > 0;
    none.textContent = SC.state.files.length ? "Ningún archivo coincide con tu búsqueda." : "Aún no hay archivos. Sube el primero.";
    $("#files-total").textContent = plural(rows.length, "archivo", "archivos");
  }
  $("#files-q").addEventListener("input", renderAllFiles);
  $("#files-sort").addEventListener("change", renderAllFiles);
  $("#files-all").addEventListener("click", function (e) {
    var dl = e.target.closest("[data-del-file]");
    if (dl) { askDeleteFile(dl.getAttribute("data-del-file")); return; }
    var po = e.target.closest("[data-open-file]");
    if (po) { $("#dlg-files").close(); SC.previewFile(po.getAttribute("data-open-file"), null); return; }
    var b = e.target.closest("[data-ask]");
    if (!b) return;
    $("#dlg-files").close();
    SC.askAbout(b.getAttribute("data-ask"));
  });
  $("#files-more").addEventListener("click", function (e) {
    e.preventDefault();
    $("#files-q").value = "";
    renderAllFiles();
    openDialog("#dlg-files");
  });
  $$('[data-action="upload"]').forEach(function (b) { b.addEventListener("click", function () { SC.fileInput.click(); }); });

  /* Un archivo de texto se lee en el navegador: la IA puede citarlo. PDF y Word solo se listan en esta demo. */
  function indexText(name, text) {
    var parts = text.split(/\n\s*\n/).map(function (s) { return s.replace(/\s+/g, " ").trim(); }).filter(Boolean).slice(0, 12);
    parts.forEach(function (p, i) {
      SC.state.extra.push({
        file: name, page: i + 1, q: i === 0 ? "¿Qué dice " + name + "?" : null,
        kw: name.replace(/[._-]+/g, " ").split(" "),
        text: p.slice(0, 600),
        ans: ["Según «" + name + "»: " + p.slice(0, 220) + (p.length > 220 ? "…" : "")]
      });
    });
  }
  function addFile(file) {
    function done() {
      SC.state.files.unshift(file.name);
      SC.state.fmeta = SC.state.fmeta || {};
      SC.state.fmeta[file.name] = { by: "VR", t: "Hoy" };
      SC.post("VR", "", file.name);
      renderFiles();
      SC.renderSuggest();
      SC.save();
      toast("«" + file.name + "» se añadió a la sala. Es una demo: el archivo no sale de tu navegador.");
    }
    if (/\.(txt|md)$/i.test(file.name) && file.size < 200000) {
      var rd = new FileReader();
      rd.onload = function () { indexText(file.name, String(rd.result)); done(); };
      rd.onerror = done;
      rd.readAsText(file);
    } else done();
  }
  /* Subida simulada con barra de progreso (el archivo no sale del navegador) */
  function uploadFiles(list) {
    Array.prototype.slice.call(list).forEach(function (file) {
      if (reduceMotion) { addFile(file); return; }
      var box = $("#uploads");
      var item = el("div", "upload");
      item.setAttribute("role", "progressbar");
      item.setAttribute("aria-label", "Subiendo " + file.name);
      item.setAttribute("aria-valuemin", "0");
      item.setAttribute("aria-valuemax", "100");
      var top = el("p", "upload__top");
      top.appendChild(el("span", "upload__name", file.name));
      var pc = el("span", "upload__pct", "0 %");
      top.appendChild(pc);
      var bar = el("div", "upload__bar");
      bar.appendChild(el("span"));
      item.appendChild(top);
      item.appendChild(bar);
      box.appendChild(item);
      var dur = Math.min(2400, 900 + file.size / 2000), t0 = Date.now();
      var tm = setInterval(function () {
        var pct = Math.min(100, Math.round(((Date.now() - t0) / dur) * 100));
        item.style.setProperty("--progress", pct + "%");
        item.setAttribute("aria-valuenow", String(pct));
        pc.textContent = pct + " %";
        if (pct >= 100) {
          clearInterval(tm);
          pc.textContent = "Listo";
          addFile(file);
          setTimeout(function () { item.remove(); }, 900);
        }
      }, 60);
    });
  }
  SC.fileInput.addEventListener("change", function () {
    uploadFiles(SC.fileInput.files);
    SC.fileInput.value = "";
  });
  /* Arrastrar y soltar archivos sobre la sala */
  var dragDepth = 0;
  function hasFiles(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") !== -1; }
  function hideDrop() { dragDepth = 0; $("#dropzone").hidden = true; }
  document.addEventListener("dragenter", function (e) { if (hasFiles(e)) { dragDepth++; $("#dropzone").hidden = false; } });
  document.addEventListener("dragover", function (e) { if (hasFiles(e)) e.preventDefault(); });
  document.addEventListener("dragleave", function (e) { if (hasFiles(e)) { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) hideDrop(); } });
  document.addEventListener("drop", function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    hideDrop();
    uploadFiles(e.dataTransfer.files);
  });
}
