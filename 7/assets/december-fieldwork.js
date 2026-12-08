(() => {
  "use strict";
  const clean = (node, str) => { node.textContent = str; };
  for (const section of document.querySelectorAll("[data-dec-lab]")) {
    const source = section.querySelector("script[type='application/json']");
    let config;
    try { config = JSON.parse(source.textContent); } catch (_) { continue; }
    const sample = section.querySelector("[data-dec-sample]");
    const decision = section.querySelector("[data-dec-decision]");
    const readout = section.querySelector("[data-dec-readout]");
    const meter = section.querySelector("meter");
    const status = section.querySelector("[data-dec-status]");
    const note = section.querySelector("textarea");
    for (const [index, s] of config.samples.entries()) sample.add(new Option(s.title, index));
    const update = () => {
      const c = config.samples[Number(sample.value)];
      clean(readout, c.data);
      meter.hidden = c.meter === undefined;
      if (!meter.hidden) meter.value = c.meter;
      clean(status, "");
    };
    sample.addEventListener("change", update);
    decision.addEventListener("change", () => clean(status, ""));
    section.querySelector("[data-dec-check]").addEventListener("click", () => {
      const c = config.samples[Number(sample.value)];
      if (decision.value === "") { clean(status, "Спочатку оберіть висновок."); decision.focus(); return; }
      const correct = Number(decision.value) === c.answer;
      clean(status, (correct ? "Підтверджено. " : "Перевірте ще раз. ") + (correct ? c.ok : c.hint));
    });
    const storageKey = "geo-dec-evidence:" + location.pathname;
    try { note.value = localStorage.getItem(storageKey) || ""; } catch (_) {}
    note.addEventListener("input", () => {
      try { localStorage.setItem(storageKey, note.value); } catch (_) {}
    });
    update();
  }
})();

(() => {
  "use strict";
  for (const pic of document.querySelectorAll("img[data-dec-fallback]")) {
    const fallback = () => {
      if (pic.hasAttribute("data-media-swapped")) { pic.hidden = true; return; }
      pic.setAttribute("data-media-swapped", "");
      pic.src = pic.dataset.decFallback;
      pic.alt = "Резервна навчальна схема; оригінал доступний за посиланням у підписі";
      const f = pic.closest("figure")?.querySelector("[data-dec-cover-msg]");
      if (f) { f.hidden = false; }
    };
    pic.addEventListener("error", fallback);
    if (pic.complete && pic.naturalWidth === 0) fallback();
  }
})();
