/* KUBO · landing: "Por qué kubo". La sección se fija y, con el scroll, el texto se ilumina palabra por palabra (GSAP + ScrollTrigger),
   kubo sale por abajo, saluda al llegar "kubo" y los tres datos aparecen uno a uno. Sin JS el texto queda completo. */
(function () {
  "use strict";
  var sec = document.querySelector(".st");
  if (!sec || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  var text = sec.querySelector(".mo-wh__text");
  var art = sec.querySelector(".statement__art");
  var facts = sec.querySelectorAll(".fact");
  var eyebrow = sec.querySelector(".eyebrow");

  /* Parte el párrafo en palabras (el <strong> cuenta como una); el texto completo queda para lectores de pantalla. */
  var label = Array.prototype.map.call(text.childNodes, function (n) {
    if (n.nodeType === 3) return n.textContent;
    var img = n.querySelector && n.querySelector("img");
    return img ? img.alt : n.textContent;
  }).join("").replace(/\s+/g, " ").trim();
  var words = [];
  var frag = document.createDocumentFragment();
  Array.prototype.slice.call(text.childNodes).forEach(function (n) {
    if (n.nodeType === 3) {
      n.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var w = document.createElement("span");
        w.className = "st-w";
        w.setAttribute("aria-hidden", "true");
        w.textContent = part;
        frag.appendChild(w); words.push(w);
      });
    } else {
      n.classList.add("st-w"); n.setAttribute("aria-hidden", "true");
      frag.appendChild(n); words.push(n);
    }
  });
  text.textContent = "";
  text.appendChild(frag);
  text.setAttribute("aria-label", label);

  var em = words[words.length - 1];
  var last = words.length - 1;

  /* Lo único que se mueve de kubo es la mano: saluda unas cuantas veces, descansa y vuelve a saludar. */
  var hand = sec.querySelector(".st__hand");
  if (hand) {
    var wave = gsap.timeline({ repeat: -1, repeatDelay: 1.4 })
      .to(hand, { rotate: -14, duration: 0.3, ease: "sine.out" })
      .to(hand, { rotate: 12, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 5 })
      .to(hand, { rotate: 0, duration: 0.4, ease: "sine.inOut" });
  }

  var mm = gsap.matchMedia();

  /* Pantalla amplia y alta: la sección se fija y todo avanza con el scroll. */
  mm.add("(min-width: 64rem) and (min-height: 46rem)", function () {
    gsap.set(words, { opacity: 0.22 });
    gsap.set(facts, { autoAlpha: 0, y: 24 });
    gsap.set(art, { autoAlpha: 0 });

    var closing = document.querySelector(".closing");
    var pinEl = sec.querySelector(".st__pin");
    function textTravel() { return Math.round(innerHeight * 1.8); }
    function footH() { return closing ? closing.offsetHeight : 0; }

    /* La animación del texto ocupa los primeros 1.8 pantallas del recorrido. */
    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: sec,
        start: "top top",
        end: function () { return "+=" + textTravel(); },
        scrub: 0.6,
        refreshPriority: -1,
        invalidateOnRefresh: true
      }
    });
    /* La sección se queda fija un tramo más: el footer sube y se coloca encima de ella.
       Para eso el footer se adelanta (margen negativo) justo lo que mide ese tramo extra. */
    var pinTrigger = ScrollTrigger.create({
      trigger: sec,
      pin: pinEl,
      start: "top top",
      end: function () { return "+=" + (textTravel() + footH()); },
      refreshPriority: -1,
      invalidateOnRefresh: true,
      onRefreshInit: function () { if (closing) closing.style.marginBlockStart = -footH() + "px"; }
    });
    tl.to(art, { autoAlpha: 1, duration: 2 }, 0);
    tl.to(words, { opacity: 1, duration: 0.5, stagger: 0.28 }, 0.4);
    var tKubo = 0.4 + 0.28 * last;
    tl.to(facts, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.5, ease: "power2.out" }, tKubo + 0.6);
    tl.to({}, { duration: 1.2 });   /* respiro final con todo a la vista antes de soltar la sección */
    /* Mientras el footer sube, el contenido de atrás se apaga para que el corte no estorbe. */
    gsap.to(pinEl.querySelector(".statement"), {
      opacity: 0.2, ease: "none",
      scrollTrigger: {
        start: function () { return pinTrigger.start + textTravel(); },
        end: function () { return pinTrigger.end; },
        scrub: true, refreshPriority: -2, invalidateOnRefresh: true
      }
    });
    return function () {
      pinTrigger.kill();
      if (closing) closing.style.removeProperty("margin-block-start");
      gsap.set([words, facts, art], { clearProps: "opacity,visibility,transform" });
    };
  });

  /* Móvil, tablet o ventana baja: el contenido no cabe en una pantalla, así que no se fija.
     Las palabras se iluminan según el párrafo cruza la pantalla; kubo y los datos entran al llegar a la vista. */
  mm.add("(max-width: 63.99rem), (max-height: 45.99rem)", function () {
    gsap.set(words, { opacity: 0.22 });
    gsap.set(facts, { autoAlpha: 0, y: 24 });
    gsap.set(art, { autoAlpha: 0 });

    gsap.to(words, {
      opacity: 1, ease: "none", stagger: 0.28, duration: 0.5,
      scrollTrigger: { trigger: text, start: "top 80%", end: "bottom 45%", scrub: 0.5, invalidateOnRefresh: true }
    });
    gsap.to(art, {
      autoAlpha: 1, duration: 0.9,
      scrollTrigger: { trigger: art, start: "top 90%", toggleActions: "play none none none" }
    });
    gsap.to(facts, {
      autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.25, ease: "power2.out",
      scrollTrigger: { trigger: sec.querySelector(".facts"), start: "top 92%", toggleActions: "play none none none" }
    });
    return function () { gsap.set([words, facts, art], { clearProps: "opacity,visibility,transform" }); };
  });

  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
