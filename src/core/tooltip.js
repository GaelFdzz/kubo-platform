/* Tooltips: los controles que solo tienen icono muestran su nombre (aria-label) al pasar el ratón o con el teclado */
export function initTooltip() {
  var tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("role", "presentation");
  tip.hidden = true;
  document.body.appendChild(tip);
  var current = null, timer = 0;

  function target(n) {
    var el = n && n.closest ? n.closest("button[aria-label], a[aria-label], summary[aria-label]") : null;
    if (!el || el.closest(".dialog, .menu__list")) return null;
    var text = (el.textContent || "").replace(/\s+/g, "");
    var shell = el.closest(".shell");
    var closedRail = shell && shell.getAttribute("data-rail") === "closed" && el.closest(".sidebar");
    if (text && !(closedRail && el.classList.contains("profile"))) return null;
    return el;
  }
  function hide() { clearTimeout(timer); tip.hidden = true; current = null; }
  function show(el) {
    var open = el.closest("details[open]");
    if (open) return;
    tip.textContent = el.getAttribute("aria-label").replace(/\s*\(.*\)$/, "");
    tip.hidden = false;
    var r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
    var side = el.closest(".sidebar") && el.closest(".shell").getAttribute("data-rail") === "closed";
    var x, y;
    if (side) { x = r.right + 8; y = r.top + (r.height - t.height) / 2; }
    else { x = r.left + (r.width - t.width) / 2; y = r.bottom + 8; if (y + t.height > innerHeight - 4) y = r.top - t.height - 8; }
    x = Math.max(4, Math.min(x, innerWidth - t.width - 4));
    tip.style.left = x + "px";
    tip.style.top = Math.max(4, y) + "px";
  }
  function arm(e, delay) {
    var el = target(e.target);
    if (!el) { hide(); return; }
    if (el === current) return;
    hide(); current = el;
    timer = setTimeout(function () { show(el); }, delay);
  }
  document.addEventListener("mouseover", function (e) { arm(e, 350); });
  document.addEventListener("focusin", function (e) { if (e.target.matches && e.target.matches(":focus-visible")) arm(e, 0); });
  document.addEventListener("mouseout", function (e) { if (current && !(e.relatedTarget && current.contains(e.relatedTarget))) hide(); });
  document.addEventListener("focusout", hide);
  document.addEventListener("click", hide, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
  window.addEventListener("scroll", hide, true);
}

