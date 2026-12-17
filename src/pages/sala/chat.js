import { $, $$, el, fileIcon, hhmm, icon, plural, reduceMotion, scrollEnd } from "../../core/dom.js";
import { dispC, dispIni, dispName, profile } from "../../core/profile.js";
import { toast } from "../../core/toast.js";

export function setupChat(SC) {
  SC.snippet = snippet;
  SC.goTo = goTo;
  SC.paintReacts = paintReacts;
  SC.markRead = markRead;
  SC.renderMessages = renderMessages;
  SC.push = push;
  SC.post = post;
  SC.showTyping = showTyping;
  SC.hideTyping = hideTyping;
  SC.simulateReply = simulateReply;

  /* ---------- Chat global ---------- */
  /* La estela recorre el borde de una respuesta compartida solo la primera vez que se ve. */
  var trailObs = null;
  function watchTrail(node, x) {
    if (reduceMotion || !("IntersectionObserver" in window)) { x.seen = true; return; }
    node._msg = x;
    if (!trailObs) {
      trailObs = new IntersectionObserver(function (list) {
        list.forEach(function (en) {
          if (!en.isIntersecting) return;
          trailObs.unobserve(en.target);
          en.target._msg.seen = true;
          SC.save();
          en.target.classList.add("shared--trail");
          en.target.addEventListener("animationend", function () { en.target.classList.remove("shared--trail"); }, { once: true });
        });
      }, { threshold: 0.6 });
    }
    trailObs.observe(node);
  }
  function messageNode(x, ix) {
    if (x.sys) return el("li", "message message--sys", x.x);
    var p = SC.member(x.a);
    var li = el("li", "message");
    li.setAttribute("data-ix", String(ix));
    var av = el("span", "avatar avatar--" + dispC(p), dispIni(p));
    av.setAttribute("aria-hidden", "true");
    var body = el("div", "message__body");
    var meta = el("p", "message__meta");
    meta.appendChild(el("span", "message__author", SC.who(x.a)));
    meta.appendChild(el("span", "message__time", x.t));
    body.appendChild(meta);
    if (x.rt != null && SC.state.msgs[x.rt]) {
      var qt = SC.state.msgs[x.rt];
      var qb = el("button", "quote");
      qb.type = "button";
      qb.setAttribute("data-goto", String(x.rt));
      qb.setAttribute("aria-label", "Ir al mensaje original de " + SC.who(qt.a));
      qb.appendChild(el("span", "quote__who", SC.who(qt.a)));
      qb.appendChild(el("span", "quote__text", snippet(qt)));
      body.appendChild(qb);
    }
    if (x.x) {
      var tp = el("p");
      richText(tp, x.x);
      body.appendChild(tp);
    }
    if (x.ai) {
      var sh = el("div", "shared");
      var hd = el("p", "shared__head");
      hd.appendChild(icon("sparkle"));
      hd.appendChild(document.createTextNode("Respuesta de la IA"));
      sh.appendChild(hd);
      sh.appendChild(el("p", "shared__q", x.ai.q));
      sh.appendChild(el("p", "shared__a", x.ai.t));
      if (x.ai.c.length) {
        var cl = el("div", "cites");
        x.ai.c.forEach(function (h, i) {
          var cb = el("button", "cite");
          cb.type = "button";
          cb.setAttribute("data-i", String(i));
          cb.appendChild(icon(fileIcon(h.file)));
          cb.appendChild(document.createTextNode(h.file + " · p. " + h.page));
          cl.appendChild(cb);
        });
        sh.appendChild(cl);
      }
      body.appendChild(sh);
      if (!x.seen) watchTrail(sh, x);
    }
    if (x.poll) body.appendChild(SC.pollNode(x, ix));
    if (x.f) {
      var f = el("p", "file");
      f.appendChild(icon(fileIcon(x.f)));
      var t = el("span", "file__text");
      t.appendChild(el("span", "file__name", x.f));
      t.appendChild(el("span", "file__meta", x.fgone ? "Archivo eliminado de la sala" : (x.a === "VR" ? "Subido por ti" : "Subido por " + SC.who(x.a)) + " · visible para la sala"));
      f.appendChild(t);
      body.appendChild(f);
    }
    var reacts = el("div", "reacts");
    paintReacts(reacts, x);
    body.appendChild(reacts);
    var rb = el("button", "react-reply");
    rb.type = "button";
    rb.setAttribute("data-reply", String(ix));
    rb.setAttribute("aria-label", "Responder a este mensaje");
    rb.appendChild(icon("arrow-bend-up-left"));
    body.appendChild(rb);
    var pb = el("button", "react-pin");
    pb.type = "button";
    pb.setAttribute("data-pin", String(ix));
    pb.setAttribute("aria-label", "Fijar este mensaje");
    pb.setAttribute("aria-pressed", SC.state.pin === ix ? "true" : "false");
    pb.appendChild(icon("push-pin"));
    body.appendChild(pb);
    var add = el("button", "react-add");
    add.type = "button";
    add.setAttribute("aria-label", "Añadir una reacción");
    add.setAttribute("aria-haspopup", "true");
    add.appendChild(icon("smiley"));
    body.appendChild(add);
    li.appendChild(av);
    li.appendChild(body);
    return li;
  }

  function snippet(m) {
    var t = m.x || (m.f ? m.f : m.ai ? "Respuesta de la IA" : m.poll ? "Encuesta: " + m.poll.q : "");
    t = t.replace(/\s+/g, " ");
    return t.length > 90 ? t.slice(0, 90) + "…" : t;
  }
  function paintPinned() {
    var box = $("#pinned");
    box.textContent = "";
    var m = SC.state.pin != null ? SC.state.msgs[SC.state.pin] : null;
    box.hidden = !m;
    $$(".react-pin", SC.messages).forEach(function (b) { b.setAttribute("aria-pressed", parseInt(b.getAttribute("data-pin"), 10) === SC.state.pin ? "true" : "false"); });
    if (!m) return;
    box.appendChild(icon("push-pin"));
    var go = el("button", "pinned__go");
    go.type = "button";
    go.setAttribute("data-goto", String(SC.state.pin));
    go.appendChild(el("strong", null, "Fijado · " + SC.who(m.a)));
    go.appendChild(el("span", null, snippet(m)));
    box.appendChild(go);
    var off = el("button", "icon-btn icon-btn--sm");
    off.type = "button";
    off.setAttribute("data-unpin", "1");
    off.setAttribute("aria-label", "Quitar el mensaje fijado");
    off.appendChild(icon("x"));
    box.appendChild(off);
  }
  function setPin(ix) {
    SC.state.pin = ix;
    SC.save();
    paintPinned();
    toast(ix == null ? "Mensaje desfijado." : "Mensaje fijado arriba del chat.");
  }
  $("#pinned").addEventListener("click", function (e) {
    var g = e.target.closest("[data-goto]");
    if (g) { goTo(parseInt(g.getAttribute("data-goto"), 10)); return; }
    if (e.target.closest("[data-unpin]")) setPin(null);
  });
  var replyTo = null;
  function setReply(ix) {
    replyTo = ix;
    var m = SC.state.msgs[ix];
    $("#reply").hidden = ix == null;
    if (ix == null) return;
    $("#reply-name").textContent = SC.who(m.a);
    $("#reply-text").textContent = snippet(m);
    $("#chat-input").focus();
  }
  function goTo(ix) {
    var li = SC.messages.querySelector('[data-ix="' + ix + '"]');
    if (!li) return;
    if (typeof SC.wide !== "undefined" && !SC.wide.matches) SC.setTab("chat");
    SC.chatBody.scrollTop += li.getBoundingClientRect().top - SC.chatBody.getBoundingClientRect().top - 40;
    li.classList.remove("is-flash");
    void li.offsetWidth;
    li.classList.add("is-flash");
    li.addEventListener("animationend", function () { li.classList.remove("is-flash"); }, { once: true });
  }

  /* Reacciones con emoji */
  var EMOJIS = ["👍", "❤️", "🎉", "😮", "🙏"];
  function paintReacts(box, x) {
    box.textContent = "";
    var r = x.r || {};
    EMOJIS.concat(Object.keys(r).filter(function (k) { return EMOJIS.indexOf(k) < 0; })).forEach(function (e) {
      var list = r[e];
      if (!list || !list.length) return;
      var mine = list.indexOf("VR") !== -1;
      var b = el("button", "react" + (mine ? " react--on" : ""));
      b.type = "button";
      b.setAttribute("data-e", e);
      b.setAttribute("aria-pressed", mine ? "true" : "false");
      b.setAttribute("aria-label", e + " " + list.length + ": " + list.map(SC.who).join(", "));
      b.appendChild(el("span", null, e));
      b.appendChild(el("span", "react__n", String(list.length)));
      box.appendChild(b);
    });
  }
  function toggleReact(x, e) {
    x.r = x.r || {};
    var l = x.r[e] || [], i = l.indexOf("VR");
    if (i < 0) l.push("VR"); else l.splice(i, 1);
    if (l.length) x.r[e] = l; else delete x.r[e];
    SC.save();
  }
  var pickerEl = null;
  function closePicker() { if (pickerEl) { pickerEl.remove(); pickerEl = null; } }
  function openPicker(btn) {
    var had = pickerEl && pickerEl.parentNode === btn.parentNode;
    closePicker();
    if (had) return;
    var pk = el("div", "picker");
    pk.setAttribute("role", "group");
    pk.setAttribute("aria-label", "Elige una reacción");
    EMOJIS.forEach(function (e) {
      var b = el("button", "picker__btn", e);
      b.type = "button";
      b.setAttribute("data-pick", e);
      b.setAttribute("aria-label", "Reaccionar con " + e);
      pk.appendChild(b);
    });
    btn.parentNode.appendChild(pk);
    pickerEl = pk;
    $("button", pk).focus();
  }

  /* Texto con menciones: @Nombre resalta a un miembro y @archivo abre su fuente */
  function firstName(n) { return n.split(" ")[0]; }
  function escRe(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function richText(p, text) {
    var names = SC.state.members.map(function (x) { return firstName(dispName(x)); }).concat(SC.state.files);
    if (text.indexOf("@") === -1 || !names.length) { p.textContent = text; return; }
    var re = new RegExp("@(" + names.sort(function (a, b) { return b.length - a.length; }).map(escRe).join("|") + ")(?![\\w])", "g");
    var last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) p.appendChild(document.createTextNode(text.slice(last, m.index)));
      var name = m[1];
      if (SC.state.files.indexOf(name) !== -1) {
        var fb = el("button", "mention mention--file");
        fb.type = "button";
        fb.setAttribute("data-file", name);
        fb.appendChild(icon(fileIcon(name)));
        fb.appendChild(document.createTextNode(name));
        p.appendChild(fb);
      } else {
        p.appendChild(el("span", "mention" + (name === firstName(profile.name) ? " mention--me" : ""), "@" + name));
      }
      last = re.lastIndex;
    }
    if (last < text.length) p.appendChild(document.createTextNode(text.slice(last)));
  }

  /* Separadores de fecha y marca de mensajes nuevos */
  function dayLabel(d) {
    if (!d) return "Hoy";
    if (d === -1) return "Ayer";
    if (d > -7) return "Hace " + (-d) + " días";
    var w = Math.round(-d / 7);
    return "Hace " + plural(w, "semana", "semanas");
  }
  function sepNode(d) {
    var li = el("li", "msg-sep");
    li.appendChild(el("span", null, dayLabel(d)));
    return li;
  }
  function newMark() {
    var li = el("li", "msg-sep msg-sep--new");
    li.appendChild(el("span", null, "Mensajes nuevos"));
    return li;
  }
  var unreadAt = typeof SC.state.read === "number" && SC.state.read < SC.state.msgs.length && SC.state.msgs[SC.state.read].a !== "VR" ? SC.state.read : -1;
  SC.markEl = null;
  function awayNow() { return document.hidden || (typeof SC.wide !== "undefined" && !SC.wide.matches && SC.tab !== "chat"); }
  function paintUnread() {
    SC.paintHeader();
    var dot = $('[data-tab-go="chat"]');
    if (dot) dot.toggleAttribute("data-dot", SC.unread > 0 && !!profile.notify);
  }
  function markRead() {
    if (awayNow()) return;
    SC.unread = 0;
    paintUnread();
    if (SC.state.read !== SC.state.msgs.length) { SC.state.read = SC.state.msgs.length; SC.save(); }
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(markRead, 1500); });
  function renderMessages() {
    SC.messages.textContent = "";
    if (!SC.state.msgs.length) SC.messages.appendChild(el("li", "message--empty", "Aún no hay mensajes. Escribe el primero para tu grupo."));
    var prev = null;
    SC.markEl = null;
    SC.state.msgs.forEach(function (x, i) {
      var d = x.d || 0;
      if (prev === null || d !== prev) SC.messages.appendChild(sepNode(d));
      prev = d;
      if (i === unreadAt) { SC.markEl = newMark(); SC.messages.appendChild(SC.markEl); }
      SC.messages.appendChild(messageNode(x, i));
    });
    paintPinned();
    if (SC.markEl) SC.chatBody.scrollTop += SC.markEl.getBoundingClientRect().top - SC.chatBody.getBoundingClientRect().top - 24;
    else scrollEnd(SC.chatBody);
  }
  function push(x) {
    var empty = $(".message--empty", SC.messages);
    if (empty) empty.remove();
    var last = SC.state.msgs[SC.state.msgs.length - 1];
    var dd = x.d || 0;
    if (last && (last.d || 0) !== dd) SC.messages.appendChild(sepNode(dd));
    if (x.a !== "VR" && !x.sys && awayNow()) {
      if (!SC.markEl) { SC.markEl = newMark(); SC.messages.appendChild(SC.markEl); }
      SC.unread++;
      paintUnread();
    }
    SC.state.msgs.push(x);
    SC.messages.appendChild(messageNode(x, SC.state.msgs.length - 1));
    scrollEnd(SC.chatBody);
    if (!awayNow()) SC.state.read = SC.state.msgs.length;
    SC.save();
  }
  function post(a, text, fileName, rt) {
    var x = { a: a, t: hhmm() };
    if (rt != null) x.rt = rt;
    if (text) x.x = text;
    if (fileName) x.f = fileName;
    push(x);
  }

  var typingEl = $("#typing");
  function showTyping(ini) {
    var tt = $("#typing-text");
    tt.textContent = "";
    tt.appendChild(el("strong", null, SC.member(ini).n));
    tt.appendChild(document.createTextNode(" está escribiendo…"));
    typingEl.hidden = false;
  }
  function hideTyping() { typingEl.hidden = true; $("#typing-text").textContent = ""; }
  var busy = false;
  function simulateReply(ini, text, delay, typeMs) {
    if (busy) return;
    busy = true;
    setTimeout(function () {
      showTyping(ini);
      setTimeout(function () { hideTyping(); post(ini, text); busy = false; }, typeMs);
    }, delay);
  }
  /* Menciones: @ abre una lista de miembros y archivos */
  SC.chatInput = $("#chat-input");
  var mentionsEl = $("#mentions");
  var mOpts = [], mIdx = 0, mTok = null;
  function mentionOpts(q) {
    var nq = SC.norm(q), out = [];
    SC.active().forEach(function (x) {
      if (x.ini === "VR") return;
      var n = firstName(x.n);
      if (SC.norm(n).indexOf(nq) === 0) out.push({ label: n, kind: "user", x: x });
    });
    SC.state.files.forEach(function (f) { if (!nq || SC.norm(f).indexOf(nq) !== -1) out.push({ label: f, kind: "file" }); });
    return out.slice(0, 6);
  }
  function closeMentions() {
    mentionsEl.hidden = true;
    mTok = null;
    SC.chatInput.setAttribute("aria-expanded", "false");
    SC.chatInput.removeAttribute("aria-activedescendant");
  }
  function paintMentions() {
    mentionsEl.textContent = "";
    mOpts.forEach(function (o, i) {
      var li = el("li", "mentions__item" + (i === mIdx ? " is-active" : ""));
      li.id = "mention-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", i === mIdx ? "true" : "false");
      if (o.kind === "user") {
        var av = el("span", "avatar avatar--sm avatar--" + o.x.c, o.x.ini);
        av.setAttribute("aria-hidden", "true");
        li.appendChild(av);
      } else li.appendChild(icon(fileIcon(o.label)));
      li.appendChild(el("span", "mentions__name", o.label));
      li.addEventListener("mousedown", function (ev) { ev.preventDefault(); pickMention(i); });
      mentionsEl.appendChild(li);
    });
    SC.chatInput.setAttribute("aria-activedescendant", "mention-" + mIdx);
  }
  function updateMentions() {
    var pos = SC.chatInput.selectionStart;
    var m = /(^|\s)@([^\s@]*)$/.exec(SC.chatInput.value.slice(0, pos));
    if (!m) { closeMentions(); return; }
    mTok = { start: pos - m[2].length - 1, end: pos };
    mOpts = mentionOpts(m[2]);
    mIdx = 0;
    if (!mOpts.length) { closeMentions(); return; }
    paintMentions();
    mentionsEl.hidden = false;
    SC.chatInput.setAttribute("aria-expanded", "true");
  }
  function pickMention(i) {
    var o = mOpts[i], v = SC.chatInput.value;
    if (!o || !mTok) return;
    var ins = "@" + o.label + " ";
    SC.chatInput.value = v.slice(0, mTok.start) + ins + v.slice(mTok.end);
    var caret = mTok.start + ins.length;
    closeMentions();
    SC.chatInput.focus();
    SC.chatInput.setSelectionRange(caret, caret);
  }
  SC.chatInput.setAttribute("aria-autocomplete", "list");
  SC.chatInput.setAttribute("aria-controls", "mentions");
  SC.chatInput.setAttribute("aria-expanded", "false");
  SC.chatInput.addEventListener("input", updateMentions);
  SC.chatInput.addEventListener("click", updateMentions);
  SC.chatInput.addEventListener("blur", closeMentions);
  SC.chatInput.addEventListener("keydown", function (e) {
    if (mentionsEl.hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      mIdx = (mIdx + (e.key === "ArrowDown" ? 1 : mOpts.length - 1)) % mOpts.length;
      paintMentions();
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      pickMention(mIdx);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      closeMentions();
    }
  });
  SC.chatInput.addEventListener("keydown", function (e) { if (e.key === "Escape" && replyTo != null && mentionsEl.hidden) setReply(null); });
  $("#reply-clear").addEventListener("click", function () { setReply(null); SC.chatInput.focus(); });
  var REPLIES = ["Buenísimo, gracias por avisar.", "De acuerdo, nos vemos a las 5.", "Yo también lo estoy repasando.", "Ahí quedó, lo reviso esta noche."];
  $("#form-chat").addEventListener("submit", function (e) {
    e.preventDefault();
    closeMentions();
    var input = $("#chat-input");
    var text = input.value.trim();
    if (!text) return;
    post("VR", text, undefined, replyTo);
    setReply(null);
    input.value = "";
    input.focus();
    var pool = SC.active().filter(function (x) { return x.ini !== "VR" && x.on; });
    var named = pool.filter(function (x) { return text.indexOf("@" + firstName(x.n)) !== -1; })[0];
    if (pool.length) {
      var pick = named || pool[SC.state.replyIx % pool.length];
      var line = REPLIES[SC.state.replyIx % REPLIES.length];
      SC.state.replyIx++;
      SC.save();
      simulateReply(pick.ini, line, 1100, 1900);
    }
  });

  SC.messages.addEventListener("click", function (e) {
    var li = e.target.closest("li[data-ix]");
    var x = li && SC.state.msgs[parseInt(li.getAttribute("data-ix"), 10)];
    var t;
    if ((t = e.target.closest("[data-file]"))) {
      var f = t.getAttribute("data-file");
      SC.previewFile(f, t);
      return;
    }
    if ((t = e.target.closest("[data-goto]"))) { goTo(parseInt(t.getAttribute("data-goto"), 10)); return; }
    if (!x) return;
    if ((t = e.target.closest(".react-pin"))) { setPin(SC.state.pin === parseInt(t.getAttribute("data-pin"), 10) ? null : parseInt(t.getAttribute("data-pin"), 10)); return; }
    if ((t = e.target.closest(".react-reply"))) { setReply(parseInt(t.getAttribute("data-reply"), 10)); return; }
    if ((t = e.target.closest(".react-add"))) { openPicker(t); return; }
    if ((t = e.target.closest("[data-pick]"))) {
      toggleReact(x, t.getAttribute("data-pick"));
      closePicker();
      paintReacts($(".reacts", li), x);
      return;
    }
    if ((t = e.target.closest(".react"))) {
      toggleReact(x, t.getAttribute("data-e"));
      paintReacts($(".reacts", li), x);
      return;
    }
    if ((t = e.target.closest("button.cite")) && x.ai) SC.openViewer(x.ai.c, parseInt(t.getAttribute("data-i"), 10), t);
  });
  document.addEventListener("click", function (e) { if (pickerEl && !e.target.closest(".picker, .react-add")) closePicker(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePicker(); });
}
