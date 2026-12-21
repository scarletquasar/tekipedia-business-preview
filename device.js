const titles = [
  "Primeira semana",
  "Atendimento ao cliente",
  "Aprovar pedido",
  "Cursos obrigatórios",
  "Formação de líderes",
];
export const initial = () => ({
  tasks: [true, false, false],
  courses: [false, false, true],
  goals: [true, true, false],
  pending: false,
  discount: 12,
  reply: "",
  order: "",
});
const action = (id, label) =>
  `<button type="button" data-mobile="${id}">${label}</button>`;
function checklist(state, key, items) {
  const values = state[key],
    count = values.filter(Boolean).length;
  return (
    `<div class="phone-count">${count} de ${items.length} concluídos</div><progress max="${items.length}" value="${count}"></progress>` +
    items
      .map((label, i) =>
        key === "courses" && state.pending && values[i]
          ? ""
          : `<button data-mobile="${key}-${i}" aria-pressed="${values[i]}">${values[i] ? "✓ " : ""}${label}<span>${values[i] ? "Reabrir" : "Concluir"}</span></button>`,
      )
      .join("") +
    (count === items.length ? "Tudo em dia!" : "")
  );
}
function screen(current, state) {
  switch (current) {
    case 0:
      return (
        "Marque cada etapa ao terminar." +
        checklist(state, "tasks", [
          "Conhecer o ERP",
          "Atender um cliente",
          "Revisar a segurança",
        ])
      );
    case 1:
      return (
        "Uma cliente quer trocar um item sem recibo. Só a supervisão pode autorizar exceções." +
        action("exchange", "Fazer a troca agora") +
        action("ask", "Pedir autorização à supervisão") +
        '<output aria-live="polite">' +
        state.reply +
        "</output>"
      );
    case 2:
      return (
        `Pedido #4821 · Empresa Alfa<br>Sua alçada é de 10%.<label>Desconto solicitado <span>${state.discount}%</span><input type="range" min="0" max="25" value="${state.discount}"></label>` +
        action("approve", "Aprovar agora") +
        action("forward", "Enviar à gerência") +
        '<output aria-live="polite">' +
        state.order +
        "</output>"
      );
    case 3:
      return (
        action("filter", state.pending ? "Mostrar todos" : "Só pendentes") +
        checklist(state, "courses", [
          "LGPD e privacidade",
          "Ética e conduta",
          "Segurança digital",
        ])
      );
    case 4:
      return (
        "Meu PDI · Liderança na prática" +
        checklist(state, "goals", [
          "Ouvir a equipe",
          "Delegar uma tarefa",
          "Conduzir uma conversa de feedback",
        ])
      );
  }
}

export function device(current, state = initial()) {
  const labels = [
    "Integração",
    "Simulação",
    "ERP · Comercial",
    "Compliance",
    "Meu PDI",
  ];
  return `<div class="handset mode-${current}">
<div class="glass">
<div class="signal">9:41<div></div>▴ ▮ ▰</div>
<div class="mobilebrand"><img class="tb-signature" src="/tekipedia-business-preview/business-3d.webp" alt="Tekipedia Business"><div>ML</div></div>
<div class="mobilehero"><div>${labels[current]}</div>${titles[current]}</div>
<div class="mobilebody">${screen(current, state)}</div>
<div class="pager">${action("prev", "← Anterior")}${current + 1} / 5${action("next", "Próxima →")}</div>
</div></div>`;
}
