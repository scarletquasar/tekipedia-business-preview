import { device, initial } from "./device.js";
const phone = document.querySelector("#phone");
const links = [...document.querySelectorAll("[data-phone]")];
let state = initial(),
  current = 0;
function draw() {
  phone.innerHTML = `<div class="mobiletools"><button data-mobile="reset">Reiniciar</button><button data-mobile="close">Fechar ×</button></div>${device(current, state)}<a href="${links[current]?.getAttribute("href") ?? ["/tekipedia-business-preview/integracao/", "/tekipedia-business-preview/cursos/", "/tekipedia-business-preview/plataforma/", "/tekipedia-business-preview/rh/", "/tekipedia-business-preview/cursos/"][current]}">Conhecer a solução ↗</a>`;
}
phone.onclose = () =>
  document
    .querySelectorAll(".phone-copy")
    .forEach((copy, i) => (copy.innerHTML = device(i, state)));
links.forEach(
  (link, index) =>
    (link.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      current = index;
      draw();
      phone.showModal();
      phone.scrollTop = 0;
    }),
);
phone.oninput = (e) => {
  state.discount = Number(e.target.value);
  state.order = "";
  phone.querySelector("label span").textContent = state.discount + "%";
  phone.querySelector("output").textContent = "";
};
phone.onclick = (e) => {
  const id = e.target.closest("button")?.dataset.mobile;
  if (!id) return;
  const [key, i] = id.split("-");
  switch (key) {
    case "close":
      phone.close();
      return;
    case "next":
    case "prev":
      current = (current + (key === "next" ? 1 : 4)) % 5;
      break;
    case "reset":
      state = initial();
      break;
    case "filter":
      state.pending = !state.pending;
      break;
    case "tasks":
    case "goals":
    case "courses":
      state[key][i] = !state[key][i];
      break;
    case "ask":
    case "exchange":
      state.reply =
        key === "ask"
          ? "Correto! A supervisão pode avaliar a exceção."
          : "Tente novamente. A troca precisa de autorização.";
      break;
    case "approve":
    case "forward":
      state.order =
        state.discount > 10
          ? key === "forward"
            ? "Pedido enviado à gerência."
            : "O desconto supera sua alçada. Envie à gerência."
          : key === "approve"
            ? "Pedido aprovado!"
            : "Você pode aprovar diretamente.";
      break;
  }
  draw();
  const target =
    phone.querySelector('[data-mobile="' + id + '"]') ||
    phone.querySelector('[data-mobile="filter"]');
  target?.focus({ preventScroll: true });
  if (["next", "prev", "reset"].includes(key)) phone.scrollTop = 0;
};
