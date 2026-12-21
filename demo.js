const modal = document.querySelector("#demo");
const names = {
  pdi: "Planos de desenvolvimento",
  flow: "Aprovar pedido",
  onboarding: "Integração",
  compliance: "Cursos obrigatórios",
  leadership: "Habilidades",
  content: "Editor de curso",
  adaptive: "Trilhas",
  results: "Resultados",
};
let people = ["Ana Lima", "Rafael Reis", "Camila Dias"];
const create = () => ({
  goals: ["Liderança na prática", "ERP avançado", "Feedback individual"],
  scores: [84, 52, 86],
  tasks: [true, false, false],
  courses: [false, false, true],
  skills: [
    [4, 3, 5],
    [3, 5, 2],
    [4, 4, 3],
  ],
  lessons: ["Política de troca", "Troca sem comprovante"],
  done: [true, false, false],
  published: false,
  discount: 12,
  decision: "",
  filter: false,
  period: 6,
});
let data = create(),
  page;
const escapeText = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (label, action) =>
  `<button type="button" data-act="${action}">${label}</button>`;
const row = (...items) =>
  '<div class="drow">' +
  items.map((v) => "<div>" + v + "</div>").join("") +
  "</div>";
const bar = (n) => `<progress value="${n}" max="100"></progress> ${n}%`;
const list = (items, fn) => items.map(fn).join("");
const metrics = (...pairs) =>
  '<div class="dkpi">' +
  pairs.map(([k, v]) => `<div>${k}<div>${v}</div></div>`).join("") +
  "</div>";
const input = (label, value, id) =>
  `<label>${label}<input data-field="${id}" maxlength="60" value="${escapeText(value)}"></label>`;
function view() {
  const d = data;
  switch (page) {
    case "pdi":
      return (
        metrics(
          [
            "Progresso médio",
            Math.round(d.scores.reduce((a, b) => a + b) / people.length) + "%",
          ],
          ["Planos", people.length],
          ["Abaixo de 60%", d.scores.filter((x) => x < 60).length],
        ) +
        btn("+ Novo plano", "new") +
        list(people, (p, i) =>
          row(
            i < 3 ? p : input("Pessoa", p, "person-" + i),
            input("Objetivo", d.goals[i], "goals-" + i),
            bar(d.scores[i]),
            btn(d.scores[i] === 100 ? "Reabrir" : "+ 10 pontos", "score-" + i),
          ),
        )
      );
    case "flow":
      return (
        metrics(["Pedido", "#4821"], ["Cliente", "Alfa"], ["Alçada", "10%"]) +
        `<label>Desconto solicitado · ${d.discount}%<input type="range" min="0" max="25" value="${d.discount}" data-field="discount"></label>` +
        row(
          btn("Aprovar pedido", "approve"),
          btn("Enviar à gerência", "send"),
        ) +
        '<div class="decision">' +
        d.decision +
        "</div>"
      );
    case "onboarding":
    case "adaptive": {
      const onboarding = page === "onboarding",
        arr = onboarding ? d.tasks : d.done;
      const labels = onboarding
        ? ["Configurar acessos", "Conhecer o CRM", "Registrar a primeira venda"]
        : ["Gestão de equipes", "Delegação", "Feedback individual"];
      return (
        metrics(
          ["Trilha", onboarding ? "Primeira semana" : "Liderança"],
          [
            "Conclusão",
            bar(Math.round((arr.filter(Boolean).length / 3) * 100)),
          ],
        ) +
        list(labels, (v, i) =>
          row(
            "0" + (i + 1),
            v,
            arr[i]
              ? "Concluído"
              : arr.indexOf(false) === i
                ? "Próximo passo"
                : "A fazer",
            btn(arr[i] ? "Reabrir" : "Concluir", "task-" + i),
          ),
        )
      );
    }
    case "compliance":
      return (
        metrics(
          ["Concluídos", d.courses.filter(Boolean).length],
          ["Pendentes", d.courses.filter((x) => !x).length],
        ) +
        btn(d.filter ? "Mostrar todos" : "Só pendentes", "filter") +
        list(
          ["LGPD e privacidade", "Ética e conduta", "Segurança digital"],
          (v, i) =>
            d.filter && d.courses[i]
              ? ""
              : row(
                  v,
                  d.courses[i]
                    ? "Concluído"
                    : ["Vence hoje", "Em 3 dias", "Em 7 dias"][i],
                  btn(
                    d.courses[i] ? "Reabrir" : "Marcar conclusão",
                    "course-" + i,
                  ),
                ),
        ) +
        (d.filter && d.courses.every(Boolean) ? " Nenhuma pendência." : "")
      );
    case "leadership":
      return (
        "Selecione uma nota para alterar o nível de 1 a 5." +
        row("Pessoa", "Gestão", "ERP", "Feedback") +
        list(people.slice(0, 3), (p, i) =>
          row(
            p,
            ...d.skills[i].map(
              (n, j) =>
                `<button style="background:var(--${n >= 4 ? "lime" : "mint"})" aria-label="${p}, ${["Gestão", "ERP", "Feedback"][j]}, nível ${n}" data-act="skill-${i}-${j}">${n} / 5</button>`,
            ),
          ),
        )
      );
    case "content":
      return (
        metrics(
          ["Aulas", d.lessons.length],
          ["Status", d.published ? "Publicado" : "Rascunho"],
        ) +
        list(d.lessons, (v, i) =>
          row(
            "Aula " + (i + 1),
            input("Título", v, "lessons-" + i),
            btn("Remover", "remove-" + i),
          ),
        ) +
        btn("+ Adicionar aula", "add") +
        btn(d.published ? "Voltar ao rascunho" : "Publicar curso", "publish")
      );
    case "results": {
      const points = [48, 58, 52, 74, 79, 86].slice(-d.period);
      return (
        btn(d.period === 6 ? "Ver últimos 3 meses" : "Ver semestre", "period") +
        metrics(
          ["Junho", "86%"],
          ["Satisfação", "4,8 / 5"],
          [
            "Conclusão média",
            Math.round(points.reduce((a, b) => a + b) / points.length) + "%",
          ],
          ["Variação", "+" + (86 - points[0]) + " p.p."],
        ) +
        'Conclusão mensal<div class="dchart">' +
        list(
          points,
          (n, i) =>
            `<div style="height:${n}%">${n}%<div>${["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"][6 - d.period + i]}</div></div>`,
        ) +
        "</div>"
      );
    }
  }
}
function render() {
  modal.innerHTML = `<div class="dhead"><img class="tb-signature" src="/tekipedia-business-preview/business-3d.webp" alt="Tekipedia Business"> <span>Demo · Dados fictícios</span>${btn("Fechar ×", "close")}</div><div class="dlayout"><div class="dnav">${list(Object.keys(names), (k) => `<button aria-pressed="${page === k}" data-act="tab-${k}">${names[k]}</button>`)}${btn("Reiniciar demo", "reset")}</div><div class="dmain"><h2 id="demo-title">${names[page]}</h2>${view()}</div></div>`;
}
document.querySelectorAll("[data-demo]").forEach(
  (el) =>
    (el.onclick = () => {
      page = el.dataset.demo;
      render();
      modal.showModal();
      modal.scrollTop = 0;
    }),
);
modal.oninput = (e) => {
  const [k, i] = e.target.dataset.field.split("-");
  if (k === "discount") {
    data.discount = Number(e.target.value);
    data.decision = "";
    modal.querySelector(".decision").textContent = "";
    e.target.previousSibling.textContent =
      "Desconto solicitado · " + data.discount + "%";
    return;
  }
  if (k === "person") {
    people[i] = e.target.value;
    return;
  }
  data[k][i] = e.target.value;
  if (k === "lessons" && data.published) {
    data.published = false;
    modal.querySelector("[data-act=publish]").textContent = "Publicar curso";
    modal.querySelector(".dkpi>div:last-child>div").textContent = "Rascunho";
  }
};
modal.onclick = (e) => {
  const a = e.target.dataset.act;
  if (!a) return;
  const [cmd, i, j] = a.split("-"),
    d = data;
  switch (cmd) {
    case "close":
      modal.close();
      return;

    case "reset":
      people.length = 3;
      data = create();
      break;
    case "tab":
      page = i;
      modal.scrollTop = 0;
      break;
    case "new":
      people.push("");
      d.goals.push("");
      d.scores.push(0);
      render();
      modal
        .querySelector('[data-field="person-' + (people.length - 1) + '"]')
        .focus();
      return;
    case "score":
      d.scores[i] = d.scores[i] === 100 ? 0 : Math.min(100, d.scores[i] + 10);
      break;
    case "task": {
      const arr = page === "adaptive" ? d.done : d.tasks;
      arr[i] = !arr[i];
      break;
    }
    case "skill":
      d.skills[i][j] = (d.skills[i][j] % 5) + 1;
      break;
    case "course":
      d.courses[i] = !d.courses[i];
      break;
    case "filter":
      d.filter = !d.filter;
      break;
    case "period":
      d.period = d.period === 6 ? 3 : 6;
      break;
    case "add":
      d.lessons.push("Nova aula");
      d.published = false;
      break;
    case "remove":
      d.lessons.splice(i, 1);
      d.published = false;
      break;
    case "publish":
      if (!d.lessons.length || d.lessons.some((v) => !v.trim())) {
        e.target.textContent = "Preencha ao menos uma aula e todos os títulos";
        return;
      }
      d.published = !d.published;
      break;
    case "approve":
    case "send":
      d.decision =
        (cmd === "approve") === d.discount <= 10
          ? cmd === "approve"
            ? "Pedido aprovado dentro da sua alçada."
            : "Pedido encaminhado à gerência."
          : d.discount > 10
            ? "Acima de 10%, solicite aprovação da gerência."
            : "Você pode aprovar esse desconto diretamente.";
      break;
  }
  render();
  modal.querySelector('[data-act="' + a + '"]')?.focus({ preventScroll: true });
};
