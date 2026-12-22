const zoom = document.createElement("dialog");
zoom.className = "ps-zoom";
document.body.append(zoom);
const resize = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const screen = target.firstElementChild;
    screen.style.transform =
      "scale(" + contentRect.width / screen.offsetWidth + ")";
  }
});
for (const frame of document.querySelectorAll(".ps-frame")) {
  const trigger = frame.querySelector("button");
  if (!trigger) continue;
  resize.observe(frame);
  trigger.onclick = () => {
    const copy = frame.cloneNode(true);
    const close = copy.querySelector("button");
    close.textContent = "×";
    close.setAttribute("aria-label", "Fechar");
    close.onclick = () => zoom.close();
    if (copy.dataset.app === "ji") {
      const screen = copy.firstElementChild;
      screen.tabIndex = 0;
      screen.setAttribute("aria-label", "Quadro do Jira. Role para explorar as tarefas.");
      const toggle = document.createElement("button");
      toggle.className = "jira-scale";
      toggle.textContent = "Ampliar tarefas +";
      toggle.setAttribute("aria-pressed", "false");
      toggle.onclick = () => {
        const expanded = screen.classList.toggle("is-expanded");
        toggle.textContent = expanded ? "Ver quadro inteiro" : "Ampliar tarefas +";
        toggle.setAttribute("aria-pressed", String(expanded));
        screen.scrollTo(expanded ? 320 : 0, expanded ? 135 : 0);
      };
      copy.append(toggle);
    }
    if (copy.classList.contains("ps-dd")) {
      const panel = copy.querySelector(".ps-insight");
      const toggle = document.createElement("button");
      toggle.className = "dd-toggle";
      toggle.textContent = "Ocultar extensão";
      toggle.onclick = () => {
        panel.hidden = !panel.hidden;
        toggle.textContent = panel.hidden ? "Mostrar extensão" : "Ocultar extensão";
      };
      copy.append(toggle);
    }
    zoom.setAttribute(
      "aria-label",
      frame.querySelector("button").getAttribute("aria-label"),
    );
    zoom.replaceChildren(copy);
    zoom.showModal();
    if (copy.dataset.app !== "ji") resize.observe(copy);
  };
}
zoom.onclick = (e) => {
  if (e.target === zoom) zoom.close();
};
zoom.onclose = () => resize.unobserve(zoom.firstElementChild);

document.addEventListener("click", (event) => {
  const action = event.target.closest("[data-repo]");
  if (!action) return;
  const frame = action.closest(".repo-frame");
  if (!zoom.contains(frame)) frame.querySelector("button").click();
  const answer = zoom.querySelector(".repo-answer");
  const course = zoom.querySelector(".repo-course");
  if (action.dataset.repo === "back") {
    answer.hidden = true;
    course.hidden = false;
    course.focus();
    return;
  }
  course.hidden = true;
  answer.hidden = false;
  answer.innerHTML = action.dataset.repo === "summary"
    ? "Este projeto reúne os guias e o código que publicam a documentação do GitHub em docs.github.com."
    : 'Comece pelo <a href="https://github.com/github/docs#readme" target="_blank" rel="noopener">README</a>. Explore os artigos em <a href="https://github.com/github/docs/tree/main/content" target="_blank" rel="noopener">content/</a> e veja em <a href="https://github.com/github/docs/tree/main/src" target="_blank" rel="noopener">src/</a> como o site funciona.';
  if (action.dataset.repo === "course") {
    answer.innerHTML = '<b>Core da Acme · Aula 3 de 6</b><br>Como navegar pelo projeto<br><br>Abra o <a href="https://github.com/github/docs#readme" target="_blank" rel="noopener">README</a> e localize a pasta <code>content/</code>. Escolha um artigo e compare o arquivo Markdown com a página publicada em docs.github.com.';
  }
  answer.insertAdjacentHTML("beforeend", '<button type="button" data-repo="back">Voltar à extensão</button>');
  answer.querySelector("button").focus({preventScroll:true});
  answer.scrollIntoView({block: "nearest"});
});

document.addEventListener("click", (event) => {
  const action = event.target.closest("[data-support]");
  if (!action) return;
  if (!zoom.contains(action)) action.closest(".support-frame").querySelector("button").click();
  const button = zoom.querySelector("[data-support]");
  const tip = button.nextElementSibling;
  tip.hidden = !tip.hidden;
  button.setAttribute("aria-expanded", String(!tip.hidden));
  if (!tip.hidden) tip.scrollIntoView({block: "nearest"});
});
