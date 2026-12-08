(() => {
  "use strict";
  for (const panel of document.querySelectorAll(".fdesk")) {
    if (panel.dataset.bound) continue;
    panel.dataset.bound = "1";
    const questionList = [...panel.querySelectorAll(".fd-question")];
    const correct = new Set(), tally = panel.querySelector(".fd-tally");
    for (const [i, question] of questionList.entries()) {
      const options = [...question.querySelectorAll("button")];
      const status = question.querySelector(".fd-reply");
      for (const [j, button] of options.entries()) button.addEventListener("click", () => {
        const ok = j === Number(question.dataset.answer);
        for (const item of options) item.setAttribute("aria-pressed", String(item === button));
        if (ok) correct.add(i); else correct.delete(i);
        status.dataset.ok = String(ok);
        status.textContent = ok ? "✔ " + question.dataset.explanation : "Ще не зовсім. Зіставте відповідь із таблицею або схемою й спробуйте знову.";
        tally.textContent = "Перевірено доказів: " + correct.size + " / " + questionList.length;
      });
    }
    const legend = panel.querySelector(".fd-legend");
    const buttons = [...panel.querySelectorAll(".fd-viewers button")];
    for (const button of buttons) button.addEventListener("click", () => {
      panel.dataset.view = button.dataset.view;
      for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
      if (legend) legend.textContent = button.dataset.note;
    });
  }
})();
