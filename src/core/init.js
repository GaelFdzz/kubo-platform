import { $$ } from "./dom.js";
import { toast } from "./toast.js";
import { initDialogs } from "./dialog.js";
import { initTheme } from "./theme.js";
import { initProfile } from "./profile.js";
import { initTooltip } from "./tooltip.js";
import { resetAll } from "../data/rooms.js";

/* Lo común a todas las páginas de la app: tema, perfil, diálogos, avisos y tooltips. */
export function initCore() {
  initTheme();
  initDialogs();
  initProfile();
  $$('[data-action="reset-all"]').forEach(function (b) {
    b.addEventListener("click", function () { resetAll(); location.href = "salas.html"; });
  });
  $$("[data-soon]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      toast(a.getAttribute("data-soon"));
    });
  });
  initTooltip();
}
