(() => {
  "use strict";
  const filters = document.querySelector(".filters");
  const buttons = [...filters.querySelectorAll("button[data-day]")];
  const sessions = [...document.querySelectorAll(".session[data-day]")];
  const count = document.querySelector("#count");
  function positionWaterline() {
    const active = buttons.find(b => b.getAttribute("aria-pressed") === "true");
    const base = filters.getBoundingClientRect();
    const box = active.getBoundingClientRect();
    filters.style.setProperty("--line-x", (box.left - base.left) + "px");
    filters.style.setProperty("--line-w", box.width + "px");
  }
  function choose(day) {
    if (!buttons.some(b => b.dataset.day === day)) return;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.day === day));
    let visible = 0;
    for (const session of sessions) {
      session.hidden = day !== "all" && session.dataset.day !== day;
      if (!session.hidden) visible++;
    }
    count.textContent = visible === 1 ? "1 session" : visible + " sessions";
    positionWaterline();
  }
  for (const button of buttons) button.addEventListener("click", () => choose(button.dataset.day));
  if (typeof ResizeObserver === "function") new ResizeObserver(positionWaterline).observe(filters);
  window.addEventListener("resize", positionWaterline);
  if (document.fonts) document.fonts.ready.then(positionWaterline);
  choose("all");
})();
