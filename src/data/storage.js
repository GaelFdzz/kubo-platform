var THEME_KEY = "kubo:theme";
var PROFILE_KEY = "kubo:profile";
  var ROOMS_KEY = "kubo:rooms:v1";
  var INV_KEY = "kubo:invites:v1";
  /* Modo demo (?demo): la sala de la portada corre sola, sin leer ni guardar nada del navegador. */
  var DEMO = /[?&]demo(=|&|$)/.test(location.search);
  if (DEMO) {
    /* Dentro del iframe de la portada, enfocar o desplazar arrastraría la página de fuera: se anula. */
    HTMLElement.prototype.focus = function () { /* sin foco real: la demo solo se mira */ };
    Element.prototype.scrollIntoView = function () {};
  }
  function readJSON(k) { if (DEMO) return null; try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function writeJSON(k, v) { if (DEMO) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: todo funciona, solo no se guarda */ } }
  function stateKey(id) { return "kubo:sala:" + id + ":v2"; }
  function slug(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "sala";
  }

export { THEME_KEY, PROFILE_KEY, ROOMS_KEY, INV_KEY, DEMO, readJSON, writeJSON, stateKey, slug };
