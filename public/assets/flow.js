/* KUBO · landing: "Cómo funciona" (GSAP + ScrollTrigger).
   En escritorio la sección se queda fija mientras la línea azul recorre los tres pasos y todo termina
   de completarse antes de soltarla. Cada paso muestra una mini demo de la app que se reproduce sola
   y en bucle, como la del hero. Sin JS o en pantallas pequeñas: pasos apilados, cada demo arranca al llegar. */
(function () {
  "use strict";
  var sec = document.getElementById("como-funciona");
  var flow = sec && sec.querySelector(".flow");
  if (!flow || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var pinEl = sec.querySelector(".flow__pin");
  var steps = Array.prototype.slice.call(flow.querySelectorAll(".flow__step"));
  var texts = steps.map(function (st) { return st.querySelectorAll(".flow__number, .feature__title, .flow__step > p, .flow__ui"); });
  function d(st, k) { return st.querySelector('[data-d="' + k + '"]'); }
  function dAll(st, k) { return st.querySelectorAll('[data-d="' + k + '"]'); }

  /* Texto que se "escribe": el resto queda invisible para que la caja no cambie de tamaño. */
  function typer(el, mid) {
    var full = el.textContent, on = document.createElement("span"), off = document.createElement("span");
    off.className = "t-off"; off.textContent = full; el.textContent = ""; el.appendChild(on); if (mid) el.appendChild(mid); el.appendChild(off);
    var o = { n: 0 };
    function set(n) { n = Math.round(n); on.textContent = full.slice(0, n); off.textContent = full.slice(n); }
    return { o: o, len: full.length, set: set, reset: function () { o.n = 0; set(0); },
             add: function (tl, at, dur) { tl.to(o, { n: full.length, duration: dur, ease: "none", onUpdate: function () { set(o.n); } }, at); } };
  }
  function press(tl, el, at) { tl.to(el, { scale: 0.93, duration: 0.12, ease: "power1.out" }, at).to(el, { scale: 1, duration: 0.2, ease: "back.out(3)" }, at + 0.12); }
  function rise(tl, el, at, dur) { tl.to(el, { autoAlpha: 1, y: 0, duration: dur || 0.4, ease: "power2.out" }, at); }

  /* Cada demo: { tl, reset }. Se reproducen en bucle mientras su paso está activo. */
  var demos = steps.map(function (st, i) {
    var panel = st.querySelector(".flow__ui"), kids = panel.children;
    var tl = gsap.timeline({ paused: true, repeat: -1 }), reset, end;

    if (i === 0) {
      var caret = d(st, "caret"), ty = typer(panel.querySelector("[data-type]"), caret), btn = d(st, "btn"), room = d(st, "room");
      reset = function () { gsap.set(kids, { autoAlpha: 0, y: 10 }); gsap.set(btn, { scale: 1 }); gsap.set(caret, { autoAlpha: 1 }); ty.reset(); };
      rise(tl, kids[0], 0, 0.35); rise(tl, btn, 0.1, 0.35);
      ty.add(tl, 0.55, 1.1);
      tl.set(caret, { autoAlpha: 0 }, 1.75);
      press(tl, btn, 1.95);
      rise(tl, room, 2.2, 0.45);
      end = 4.6;
    } else if (i === 1) {
      var link = d(st, "link"), copy = d(st, "copy"), ms = dAll(st, "m");
      reset = function () { gsap.set(kids, { autoAlpha: 0, y: 10 }); gsap.set(copy, { scale: 1 }); copy.textContent = "Copiar"; gsap.set(st.querySelectorAll(".avatar"), { scale: 1 }); };
      rise(tl, link, 0, 0.35);
      press(tl, copy, 1);
      tl.call(function () { copy.textContent = "Copiado"; }, null, 1.1);
      [1.6, 2.2, 2.8].forEach(function (t, k) {
        rise(tl, ms[k], t, 0.4);
        tl.from(ms[k].querySelector(".avatar"), { scale: 0.5, duration: 0.35, ease: "back.out(3)" }, t);
      });
      end = 4.9;
    } else {
      var file = d(st, "file"), bar = d(st, "bar"), pct = d(st, "pct"), q = d(st, "q"), a = d(st, "a"), cite = d(st, "cite");
      var tq = typer(q.querySelector("[data-type]")), ta = typer(a.querySelector("[data-type]"));
      reset = function () {
        gsap.set(kids, { autoAlpha: 1, y: 0 }); gsap.set([file, q, a, cite], { autoAlpha: 0, y: 10 });
        gsap.set(bar.parentNode, { "--progress": "0%" }); pct.textContent = "Subiendo"; tq.reset(); ta.reset();
      };
      rise(tl, file, 0, 0.35);
      tl.to(bar.parentNode, { "--progress": "100%", duration: 0.9, ease: "power1.inOut" }, 0.3);
      tl.call(function () { pct.textContent = "Listo"; }, null, 1.2);
      rise(tl, q, 1.7, 0.35); tq.add(tl, 1.8, 0.9);
      rise(tl, a, 3.1, 0.35); ta.add(tl, 3.2, 1.2);
      rise(tl, cite, 4.55, 0.4);
      end = 6.8;
    }
    tl.to(kids, { autoAlpha: 0, duration: 0.35 }, end);
    if (i === 2) tl.to({}, { duration: 0.01 }, end + 0.35);
    tl.eventCallback("onRepeat", reset);
    reset();
    return { tl: tl, reset: reset, on: false };
  });

  function start(i) { var dm = demos[i]; if (dm.on) return; dm.on = true; dm.tl.restart(); }
  function stop(i) { var dm = demos[i]; dm.tl.pause(0); dm.reset(); dm.on = false; }
  function stopAll() { demos.forEach(function (_, i) { stop(i); }); }

  var mm = gsap.matchMedia();

  /* Escritorio: sección fija; la línea y los pasos avanzan con el scroll y terminan antes de soltarla. */
  mm.add("(min-width: 64rem) and (min-height: 54rem)", function () {
    sec.classList.add("flow-on");
    var TOTAL = 3.5;                                              /* 3 pasos + un respiro con todo completo */
    function dist() { return Math.round(innerHeight * 2.2); }
    /* La sección mide su pantalla fija más el recorrido: así las secciones siguientes calculan bien su inicio. */
    function measure() { sec.style.blockSize = Math.round(pinEl.getBoundingClientRect().height) + dist() + "px"; }
    steps.forEach(function (st, i) { gsap.set(st.querySelector(".flow__fill"), { scaleX: 0 }); gsap.set(texts[i], { opacity: 0.25 }); });
    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: pinEl, pin: true, pinSpacing: false, start: "top top",
        end: function () { return "+=" + dist(); },
        scrub: 0.5, refreshPriority: 0, invalidateOnRefresh: true, onRefreshInit: measure,
        onUpdate: function (self) {
          var t = self.progress * TOTAL;
          demos.forEach(function (_, i) { if (t >= i + 0.02) start(i); else stop(i); });
        }
      }
    });
    steps.forEach(function (st, i) {
      tl.to(st.querySelector(".flow__fill"), { scaleX: 1, duration: 1 }, i);
      tl.to(texts[i], { opacity: 1, duration: 0.25 }, i);
    });
    tl.to({}, { duration: TOTAL - 3 }, 3);
    return function () {
      stopAll(); sec.classList.remove("flow-on"); sec.style.removeProperty("block-size");
      gsap.set(sec.querySelectorAll(".flow__fill, .flow__number, .feature__title, .flow__step > p, .flow__ui"), { clearProps: "opacity,transform" });
    };
  });

  /* Pantallas pequeñas o bajas: sin fijar. Cada paso llena su tramo de línea y su demo arranca al llegar. */
  mm.add("(max-width: 63.99rem), (max-height: 53.99rem)", function () {
    steps.forEach(function (st, i) {
      var fill = st.querySelector(".flow__fill");
      gsap.set(texts[i], { opacity: 0.25 });
      gsap.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: st, start: "top 82%", end: "top 45%", scrub: true } });
      gsap.to(texts[i], { opacity: 1, ease: "none", scrollTrigger: { trigger: st, start: "top 82%", end: "top 62%", scrub: true } });
      ScrollTrigger.create({ trigger: st, start: "top 72%", onEnter: function () { start(i); }, onLeaveBack: function () { stop(i); } });
    });
    return function () {
      stopAll();
      gsap.set(sec.querySelectorAll(".flow__fill, .flow__number, .feature__title, .flow__step > p, .flow__ui"), { clearProps: "opacity,transform" });
    };
  });

  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
