const game = document.querySelector(".hero-match-game");
const find = selector => game.querySelector(selector);
const board = find(".pair-match-board");
const [left, right] = board.querySelectorAll(".hero-connect-column");
const nodes = [...board.querySelectorAll("[data-pair]")];
const svg = find("svg");
const output = find("output");
const sound = find(".hero-game-sound");
const again = find(".hero-game-check");
const links = [];
let selected, drag, audio, lives = 3;
const total = left.childElementCount;

function draw() {
  const rect = board.getBoundingClientRect();
  function edge(node) {
    const box = node.getBoundingClientRect();
    return [ (node.parentNode === left ? box.right : box.left) - rect.left,
      box.top + box.height / 2 - rect.top ];
  }
  function line(from, to, state, channel) {
    const [x,y] = edge(from);
    const [u,v] = to;
    const mid = x + (u-x) * channel;
    return '<path class="hero-connect-line '+state+'" d="M '+x+' '+y+' H '+mid+' V '+v+' H '+u+'"/>' +
      [[x,y],[u,v]].map(([cx,cy]) => '<circle class="hero-connect-dot '+state+'" r="5" cx="'+cx+'" cy="'+cy+'"/>').join("");
  }
  svg.innerHTML = links.map(([a,b],i) => line(a,edge(b),"matched",(i+1)/(total+1))).join("") +
    (drag?.moved ? line(drag.node,[drag.x-rect.left,drag.y-rect.top],"dragging",.5) : "");
}
function tone(ok) {
  if (sound.ariaPressed !== "true" || !window.AudioContext) return;
  audio ??= new AudioContext();
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.value = ok ? 660 : 215;
  osc.frequency.linearRampToValueAtTime(ok ? 880 : 150,audio.currentTime+.12);
  gain.gain.value = .045;
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.19);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime+.2);
}
function select(node) {
  selected = node;
  for (const item of nodes) item.setAttribute("aria-pressed",String(item === node));
}
function update(message, miss=false) {
  const won = links.length === total;
  const ended = won || !lives;
  find(".hero-game-hearts span").textContent = lives;
  find(".hero-game-progress span").style.width = links.length / total * 100 + "%";
  again.disabled = !ended;
  again.textContent = ended ? "Tentar de novo" : "Arraste para conectar";
  output.classList.toggle("miss",miss);
  output.textContent = won ? "Você ligou os quatro pares corretamente!" : !lives ? "As tentativas acabaram. Tente de novo!" : message;
  nodes.forEach(node => node.disabled = ended || node.classList.contains("matched"));
  draw();
}
function choose(node) {
  if (!node || node.disabled) return;
  nodes.forEach(n => n.classList.remove("wrong"));
  if (!selected || selected.parentNode === node.parentNode) {
    select(selected === node ? null : node);
    update(selected ? "Agora escolha o par na outra coluna." : links.length+" de "+total+" pares ligados");
    return;
  }
  const first = selected;
  select(null);
  const ok = first.dataset.pair === node.dataset.pair;
  if (ok) links.push(first.parentNode === left ? [first,node] : [node,first]);
  else lives--;
  for (const item of [first,node]) item.classList.add(ok ? "matched" : "wrong");
  update(ok ? links.length+" de "+total+" pares ligados" : "Essa equipe não é a responsável. Tente outra combinação.",!ok);
  tone(ok);
}
board.onpointerdown = e => {
  const node = e.target.closest("[data-pair]");
  if (!node || node.disabled || !e.isPrimary || e.button !== 0) return;
  drag = {node,id:e.pointerId,x:e.clientX,y:e.clientY};
  board.setPointerCapture(e.pointerId);
};
board.onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  if (!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return;
  Object.assign(drag,{moved:true,x:e.clientX,y:e.clientY});
  draw();
};
board.onpointerup = e => {
  if (drag?.id !== e.pointerId) return;
  const {node,moved} = drag;
  drag = null;
  const target = document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-pair]");
  if (!moved || target === node) choose(node);
  else if (target && !target.disabled && target.parentNode !== node.parentNode) {
    select(node);
    choose(target);
  }
  draw();
};
board.onlostpointercapture = () => { drag = null; draw(); };
board.onclick = e => { if (!e.detail) choose(e.target.closest("[data-pair]")); };
function reset() {
  links.length = 0;
  lives = 3;
  drag = null;
  select(null);
  nodes.forEach(node => node.classList.remove("matched","wrong"));
  const order = [...right.children];
  do {
    for (let i=order.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
  } while (order.every((node,i)=>node.dataset.pair === left.children[i].dataset.pair));
  right.replaceChildren(...order);
  update("0 de "+total+" pares ligados");
}
again.onclick = find(".hero-game-reset").onclick = reset;
sound.onclick = () => {
  const enabled = sound.ariaPressed !== "true";
  sound.ariaPressed = String(enabled);
  sound.textContent = enabled ? "Som ligado" : "Som desligado";
  if (enabled) tone(true);
};
new ResizeObserver(draw).observe(board);
