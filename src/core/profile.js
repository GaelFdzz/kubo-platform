import { $, $$ } from "../core/dom.js";
import { PROFILE_KEY, THEME_KEY, readJSON, writeJSON } from "../data/storage.js";
import { paintTheme } from "../core/theme.js";
import { toast } from "../core/toast.js";
import { openDialog } from "../core/dialog.js";

  /* ---------- Perfil: nombre, color del avatar y avisos (se guardan en este navegador) ---------- */
  var profile = { name: "Valeria", c: "a", notify: true };
  (function () { var sv = readJSON(PROFILE_KEY); if (sv) for (var k in sv) profile[k] = sv[k]; })();
  var profileHooks = [];
  function profIni() {
    var w = profile.name.trim().split(/\s+/);
    return ((w.length > 1 ? w[0][0] + w[1][0] : profile.name.trim().slice(0, 2)) || "VR").toUpperCase();
  }
  function dispIni(x) { return x.ini === "VR" ? profIni() : x.ini; }
  function dispName(x) { return x.ini === "VR" ? profile.name : x.n; }
  function dispC(x) { return x.ini === "VR" ? profile.c : x.c; }
  function applyProfile() {
    $$("[data-profile-name]").forEach(function (n) { n.textContent = profile.name; });
    $$("[data-profile-ini]").forEach(function (n) { n.textContent = profIni(); n.className = n.className.replace(/avatar--(a|b|c)\b/, "avatar--" + profile.c); });
    $$("[data-profile-label]").forEach(function (n) { n.setAttribute("aria-label", "Tu perfil: " + profile.name); });
  }

export function initProfile() {
  applyProfile();
  $$('[data-action="profile"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      $("#prof-name").value = profile.name;
      $("#prof-notify").checked = !!profile.notify;
      $("#prof-theme").value = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      $$('[name="prof-color"]').forEach(function (r) { r.checked = r.value === profile.c; });
      $$("[data-swatch-ini]").forEach(function (n) { n.textContent = profIni(); });
      openDialog("#dlg-profile");
    });
  });
  if ($("#form-profile")) {
    $("#form-profile").addEventListener("submit", function () {
      var n = $("#prof-name").value.trim();
      if (!n) return;
      var col = $('[name="prof-color"]:checked');
      profile.name = n;
      profile.c = col ? col.value : profile.c;
      profile.notify = $("#prof-notify").checked;
      writeJSON(PROFILE_KEY, profile);
      var th = $("#prof-theme").value;
      document.documentElement.setAttribute("data-theme", th);
      try { localStorage.setItem(THEME_KEY, th); } catch (e) { /* ignorar */ }
      paintTheme();
      applyProfile();
      profileHooks.forEach(function (f) { f(); });
      toast("Perfil guardado.");
    });
  }
}

export { profile, profileHooks, profIni, dispIni, dispName, dispC, applyProfile };
