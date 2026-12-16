// Macht aus der Schrittliste Reiter. Ohne JavaScript bleiben alle Schritte untereinander lesbar.
(() => {
  const box = document.querySelector("[data-pk]");
  if (!box) return;
  const steps = [...box.querySelectorAll(".pk-step")], bar = box.querySelector(".pk-tabs");
  bar.setAttribute("role", "tablist");
  const tabs = steps.map((s, i) => {
    const b = document.createElement("button"), sys = document.createElement("span");
    b.type = "button"; b.id = s.id + "-tab"; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", s.id);
    sys.textContent = String(i + 1).padStart(2, "0") + " " + s.dataset.system;
    b.append(sys, s.dataset.titel);
    b.addEventListener("click", () => zeige(i));
    s.setAttribute("role", "tabpanel"); s.setAttribute("aria-labelledby", b.id);
    bar.append(b);
    return b;
  });
  function zeige(i, fokus) {
    tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === i); t.tabIndex = j === i ? 0 : -1; steps[j].hidden = j !== i; });
    if (fokus) tabs[i].focus();
  }
  bar.addEventListener("keydown", e => {
    const i = tabs.indexOf(document.activeElement), n = tabs.length;
    const ziel = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (i >= 0 && ziel !== undefined) { e.preventDefault(); zeige(ziel, true); }
  });
  box.classList.add("pk-ready");
  zeige(0);
})();
