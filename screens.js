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
  resize.observe(frame);
  frame.querySelector("button").onclick = () => {
    const copy = frame.cloneNode(true);
    const close = copy.querySelector("button");
    close.textContent = "×";
    close.setAttribute("aria-label", "Fechar");
    close.onclick = () => zoom.close();
    zoom.setAttribute(
      "aria-label",
      frame.querySelector("button").getAttribute("aria-label"),
    );
    zoom.replaceChildren(copy);
    zoom.showModal();
    resize.observe(copy);
  };
}
zoom.onclick = (e) => {
  if (e.target === zoom) zoom.close();
};
zoom.onclose = () => resize.unobserve(zoom.firstElementChild);
