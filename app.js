const out = document.querySelector(".quiz output, form output");
const buttons = document.querySelectorAll("[data-choice]");
buttons.forEach(
  (b) =>
    (b.onclick = () => {
      const correct = b.dataset.choice === "1";
      buttons.forEach((item) => item.removeAttribute("aria-pressed"));
      b.setAttribute("aria-pressed", "true");
      out.textContent =
        (correct ? "Acertou! " : "Tente outra vez. ") + out.dataset.reason;
    }),
);
const form = document.querySelector("form");
if (form)
  form.onsubmit = (e) => {
    e.preventDefault();
    const { nome, email, empresa, tarefa } = Object.fromEntries(
      new FormData(form),
    );
    const body = `Olá! Gostaria de agendar uma demonstração da Tekipedia Business para ${empresa}.\n\nProcesso que queremos ensinar: ${tarefa}\n\n${nome}\n${email}`;
    out.textContent =
      "Se o aplicativo não abrir, copie a mensagem e envie para support@tekipedia.net.\n\n" +
      body;
    location.href =
      "mailto:support@tekipedia.net?subject=Demonstração%20Tekipedia%20Business&body=" +
      encodeURIComponent(body);
  };
