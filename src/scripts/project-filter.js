// Filter chips on /projects. The chips stay hidden until this runs, so
// without JavaScript the full list shows and there is nothing that does
// nothing when pressed.
(() => {
  const group = document.querySelector("[data-filter]");
  const status = document.querySelector("[data-filter-status]");
  if (!group) return;

  const chips = [...group.querySelectorAll("[data-filter-value]")];
  const rows = [...document.querySelectorAll("[data-projects] > li")];

  const apply = (value) => {
    let shown = 0;
    for (const row of rows) {
      row.hidden = value !== "all" && row.dataset.category !== value;
      if (!row.hidden) shown++;
    }
    for (const chip of chips) {
      chip.setAttribute(
        "aria-pressed",
        String(chip.dataset.filterValue === value),
      );
    }
    if (status)
      status.textContent = `${shown} ${shown === 1 ? "project" : "projects"} shown`;
  };

  for (const chip of chips) {
    chip.addEventListener("click", () => apply(chip.dataset.filterValue));
  }
  group.hidden = false;
})();
