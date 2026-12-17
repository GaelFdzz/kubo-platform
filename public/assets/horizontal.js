/* KUBO · landing: la sección "Tu sala" se fija en pantalla y sus tres funciones avanzan en horizontal con el scroll (GSAP + ScrollTrigger).
   Solo en pantallas anchas; en estrechas, o sin JS, las funciones quedan apiladas. */
(function () {
  "use strict";
  var sec = document.querySelector(".hs");
  if (!sec || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var pin = sec.querySelector(".hs__pin");
  var track = sec.querySelector(".hs__track");
  var head = sec.querySelector(".hs__head");
  var panels = Array.prototype.slice.call(sec.querySelectorAll(".feature"));

  /* ---- Demos vivas: cada tarjeta se reproduce sola, en bucle, mientras su panel está a la vista. ---- */
  function typer(el) {
    var full = el.textContent, on = document.createElement("span"), off = document.createElement("span");
    off.className = "t-off"; off.textContent = full; el.textContent = ""; el.appendChild(on); el.appendChild(off);
    var o = { n: 0 };
    function set(n) { n = Math.round(n); on.textContent = full.slice(0, n); off.textContent = full.slice(n); }
    return { reset: function () { o.n = 0; set(0); }, show: function () { set(full.length); },
             add: function (tl, at, dur) { tl.to(o, { n: full.length, duration: dur, ease: "none", onUpdate: function () { set(o.n); } }, at); } };
  }
  function rise(tl, el, at, dur) { tl.to(el, { autoAlpha: 1, y: 0, duration: dur || 0.4, ease: "power2.out" }, at); }

  var demos = panels.map(function (pn, i) {
    var ui = pn.querySelector(".feature__ui"), tl = gsap.timeline({ paused: true, repeat: -1 });
    var items, hide, typers = [], end, root;
    if (i === 0) {
      var ul = ui.querySelector(".messages"), lis = ul.children, file = lis[0].querySelector(".file");
      root = ul; items = [lis[0], file, lis[1], lis[2]];
      var t1 = typer(lis[1].querySelector("[data-type]")), t2 = typer(lis[2].querySelector("[data-type]"));
      typers = [t1, t2];
      rise(tl, lis[0], 0.2); tl.from(lis[0].querySelector(".avatar"), { scale: 0.5, duration: 0.35, ease: "back.out(3)" }, 0.2);
      rise(tl, file, 0.9, 0.45);
      rise(tl, lis[1], 1.8); t1.add(tl, 1.9, 0.8);
      rise(tl, lis[2], 3.1); t2.add(tl, 3.2, 1);
      end = 5.8;
    } else if (i === 1) {
      var rows = ui.querySelectorAll(".frow"), note = ui.querySelector(".demo-panel__note");
      root = ui.querySelector(".rows-plain"); items = Array.prototype.slice.call(rows).concat([note]);
      [0.3, 0.7, 1.1].forEach(function (t, k) { rise(tl, rows[k], t, 0.4); });
      rise(tl, rows[3], 2.1, 0.45); tl.fromTo(rows[3], { scale: 1.04 }, { scale: 1, duration: 0.5, ease: "back.out(3)" }, 2.1);
      rise(tl, note, 3, 0.4);
      end = 5.4;
    } else {
      var q = ui.querySelector(".qa__question"), a = ui.querySelector(".qa__answer"), cite = ui.querySelector(".cite"), note3 = ui.querySelector(".demo-panel__note");
      root = ui.querySelector(".qa");
      var tq = typer(q.querySelector("[data-type]")), ta = typer(a.querySelector("[data-type]"));
      typers = [tq, ta]; items = [q, a, cite, note3];
      rise(tl, q, 0.3, 0.35); tq.add(tl, 0.4, 1.1);
      rise(tl, a, 2, 0.35); ta.add(tl, 2.1, 1.9);
      rise(tl, cite, 4.2, 0.4);
      rise(tl, note3, 4.7, 0.4);
      end = 6.8;
    }
    var fade = [root].concat(i === 1 ? [items[items.length - 1]] : (i === 2 ? [items[3]] : []));
    tl.to(fade, { autoAlpha: 0, duration: 0.35 }, end);
    function reset() { gsap.set(fade, { autoAlpha: 1 }); gsap.set(items, { autoAlpha: 0, y: 12 }); typers.forEach(function (t) { t.reset(); }); }
    tl.eventCallback("onRepeat", reset);
    reset();
    return {
      on: false,
      start: function () { if (this.on) return; this.on = true; tl.restart(); },
      stop: function () { tl.pause(0); reset(); this.on = false; },
      show: function () { tl.pause(); this.on = false; gsap.set(fade.concat(items), { clearProps: "opacity,visibility,transform" }); typers.forEach(function (t) { t.show(); }); }
    };
  });
  var cur = -1;
  function setActive(i) { if (i === cur) return; cur = i; demos.forEach(function (d, k) { if (k === i) d.start(); else d.stop(); }); }
  function showAll() { cur = -1; demos.forEach(function (d) { d.show(); }); }

  gsap.matchMedia().add("(min-width: 64rem)", function () {
    sec.classList.add("hs-on");

    /* Cada panel mide lo que el contenido de la página; la pista empieza y termina en sus márgenes. */
    function measure() {
      var w = head.getBoundingClientRect().width;
      var pad = (document.documentElement.clientWidth - w) / 2;
      sec.style.setProperty("--hs-w", w + "px");
      sec.style.setProperty("--hs-pad", pad + "px");
      sec.style.setProperty("--hs-gap", pad * 2 + "px");           /* un panel por pantalla: el siguiente no asoma */
      /* La sección reserva ella misma el recorrido (así las secciones fijadas que vienen después calculan bien su posición). */
      sec.style.blockSize = pin.offsetHeight + travel() + "px";
    }
    function travel() { return Math.max(0, track.scrollWidth - document.documentElement.clientWidth); }

    measure();
    gsap.to(track, {
      x: function () { return -travel(); },
      ease: "none",
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: function () { return "+=" + travel(); },
        pin: true,
        pinSpacing: false,
        scrub: 0.5,
        snap: { snapTo: 1 / (panels.length - 1), directional: true, duration: { min: 0.25, max: 0.7 }, delay: 0, ease: "power2.inOut" },
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
        onUpdate: function (self) { setActive(Math.round(self.progress * (panels.length - 1))); }
      }
    });
    ScrollTrigger.create({ trigger: pin, start: "top 75%", onEnter: function () { setActive(0); }, onLeaveBack: function () { setActive(-2); } });

    return function () {
      sec.classList.remove("hs-on");
      sec.style.removeProperty("--hs-w");
      sec.style.removeProperty("--hs-pad");
      sec.style.removeProperty("--hs-gap");
      showAll();
      sec.style.removeProperty("block-size");
    };
  });

  /* Pantallas estrechas: tarjetas apiladas; cada demo arranca al llegar. */
  gsap.matchMedia().add("(max-width: 63.99rem)", function () {
    panels.forEach(function (pn, i) {
      ScrollTrigger.create({ trigger: pn, start: "top 75%", onEnter: function () { demos[i].start(); }, onLeaveBack: function () { demos[i].stop(); } });
    });
    return function () { showAll(); };
  });

  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
