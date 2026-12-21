const scenes = JSON.parse(document.querySelector("#film-data").textContent);
const frame = document.querySelector("#film-frame");
const stage = document.querySelector("#film-scene");
const title = document.querySelector("#film-title");
const eyebrow = document.querySelector("#film-eyebrow");
const teki = document.querySelector("#film-teki");
const soundtrack = document.querySelector("#film-audio");
const seek = document.querySelector("#film-seek");
const time = document.querySelector("#film-time");
const totalTime = document.querySelector("#film-total");
const centerPlay = document.querySelector("#film-center-play");
const total = scenes.reduce((sum, s) => sum + s.duration, 0);
let elapsed = 0;
let running = false;

let shown = -1;
const reducedMotion =
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  typeof frame.animate !== "function";
const format = (ms) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

const visual = {
  // Portuguese ImageGen adaptations of the Google Play screens.
  sources: `<div class="source-phones">
    <div class="source-phone source-phone--jira"><img src="/tekipedia-business-preview/film-jira-pt-v2.png" alt="Jira · Testes de integração da API" draggable="false"></div>
    <div class="source-phone source-phone--servicenow"><img src="/tekipedia-business-preview/film-servicenow-pt-v2.png" alt="ServiceNow" draggable="false"></div>
    <div class="source-phone source-phone--sap"><img src="/tekipedia-business-preview/film-sap-pt-v2.png" alt="SAP Mobile Start" draggable="false"></div>
  </div>`,
  connect: `<div class="knowledge-flow"><div class="knowledge-item">Sistemas</div><div class="knowledge-item">Processos</div><div class="knowledge-item">Pessoas</div><div class="knowledge-hub"><img src="/tekipedia-business-preview/business-t-full.png" alt=""><span>Uma trilha por função</span></div></div>`,
  lesson: `<div class="lesson-panel"><div class="lesson-top">Simulação · Comercial <span>02 / 04</span></div><div class="lesson-body"><small>CASO REAL</small><b>Cliente pede 12% de desconto.</b><p>Sua alçada é de 10%. Qual o próximo passo?</p><div>○ Aprovar agora</div><div class="selected">✓ Enviar para a gerência</div></div></div>`,
  technology: `<div class="vsc">
    <div class="vs-menu"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="#29afff" d="M18 1 8 10 3 6 1 8 6 12 1 17 3 19 8 15 18 23 23 21V3ZM18 7V17L11 12Z" fill-rule="evenodd"/></svg>Arquivo　 Editar　 Seleção　 Ver　 Ir　 Executar <span>←　→　　 ⌕　 pedidos-api</span> —　 □　 ×</div>
    <div class="vs-work">
      <div class="vs-icons">◫<br>⚲<br>⑂<br>▷<br>⊞<br>⚗<div>⚙</div></div>
      <div class="vs-files">EXPLORADOR　 ···<br>⌄ PEDIDOS-API<br>　› src<br>　⌄ testes<div>　 TS　pedidos.test.ts</div>　{ } package.json<br>　ⓘ README.md</div>
      <div class="vs-main">
       <div class="vs-tabs"><span>TS　pedidos.test.ts　 ×</span>　 TS　app.ts</div>
       <div class="vs-path">testes　›　 TS pedidos.test.ts　›　 ◇ POST /pedidos</div>
       <div class="vs-code"></div>
       <div class="vs-terminal"><div>PROBLEMAS　　 SAÍDA　　 <span>TERMINAL</span>　　 PORTAS　　　 ＋　⌃　×</div><div class="vs-output"></div></div>
      </div>
    </div>
    <div class="vs-status">　⑂ dev-248　 ⟳　 ⊗ 0　 ⚠ 0 <span>Espaços: 2　　 UTF-8　　 { } TypeScript　　 ✓ Prettier　</span></div>
  </div>`,
  growth: `<div class="growth-panel"><div class="growth-top"><b>Plano de desenvolvimento</b><span>78% concluído</span></div><div class="growth-track"><div><i>✓</i><b>Integração</b><small>Concluído</small></div><div><i>✓</i><b>Domínio do sistema</b><small>Concluído</small></div><div><i>3</i><b>Liderança</b><small>Em andamento</small></div></div><div class="growth-bar"><span></span></div></div>`,
  control: `<div class="control-panel"><div class="control-kpis"><div><b>86%</b><small>conclusão</small></div><div><b>7</b><small>pendências</small></div><div><b>21</b><small>certificados</small></div></div><div class="control-row"><b>LGPD e privacidade</b><span>Vence hoje</span></div><div class="control-row"><b>Segurança digital</b><span>Concluído</span></div></div>`,
  finish: `<div class="finish-panel"><img src="/tekipedia-business-preview/business-3d.webp" alt=""><div>Seu conhecimento. O próximo passo de cada pessoa.</div></div>`,
};

const poses = {
  sources: "/tekipedia-business-preview/teki-review.webp",
  connect: "/tekipedia-business-preview/teki-plataforma.webp",
  lesson: "/tekipedia-business-preview/teki-cursos.webp",
  technology: "/tekipedia-business-preview/teki-review.webp",
  growth: "/tekipedia-business-preview/teki-integracao.webp",
  control: "/tekipedia-business-preview/teki-rh.webp",
  finish: "/tekipedia-business-preview/teki-celebrate.webp",
};
const indexAt = (ms) => {
  let sum = 0;
  for (let i = 0; i < scenes.length; i++) {
    sum += scenes[i].duration;
    if (ms < sum) return i;
  }
  return scenes.length - 1;
};
// Drive paused animations from the soundtrack so seeking also rewinds the visuals.
const highlights = [
  ["Sistemas", "Dúvidas", "Retrabalho"],
  ["Manuais", "Processos", "Trilhas por função"],
  ["Desconto de 12%", "Limite de 10%", "Enviar à gerência"],
  ["Jira · DEV-248", "Teste de integração", "Validação confirmada"],
  ["Integração", "Sistema dominado", "Liderança"],
  ["Prazos", "Cursos obrigatórios", "Certificados"],
  ["Sua equipe", "Seus processos", "Tekipedia for Business"],
];
const backdrop = frame.querySelector(".film-noise");
const ticker = document.createElement("div");
ticker.className = "film-ticker";
backdrop.after(ticker);
const cuts = document.createElement("div");
cuts.className = "film-cuts";
backdrop.after(cuts);

// Local offsets in ms follow the spoken cues in tekipedia-motion.mp3.
const stampSceneEnd = 6970;
const editorialCuts = [];
const fades = [];
const lettering = [];
// The soundtrack is the only clock. Keep character widths even before reveal.
function letterWave(node, start, length) {
  const text = node.textContent || "";
  const line = document.createElement("span");
  line.className = "motion-line";
  node.replaceChildren(line);
  const glyphs = [];
  for (const word of text.split(" ")) {
    const group = document.createElement("span");
    if (glyphs.length) line.append(" ");
    line.append(group);
    for (const char of word) {
      const glyph = document.createElement("span");
      glyph.textContent = char;
      group.append(glyph);
      glyphs.push(glyph);
    }
  }
  lettering.push({ node, glyphs, start, length });
}
function drawLetters(ms) {
  for (const track of lettering) {
    const { glyphs, start, length } = track;
    const age = ms - start;
    const phase = age < 0 ? -1 : age > length ? 1 : 0;
    if (phase && phase === track.phase) continue;
    track.phase = phase;
    glyphs.forEach((glyph, i) => {
      const t = age / length - (i * 0.64) / glyphs.length;
      glyph.style.opacity = t < 0 ? "0" : "1";
      if (t < 0 || t >= 0.36 || reducedMotion) {
        glyph.style.transform = "none";
        glyph.style.textShadow = "none";
        return;
      }
      const p = t / 0.36;
      glyph.style.textShadow = "0 0 " + 0.34 * (1 - p) + "em #20c98855";
      const y = 0.52 * (1 - p) ** 3 - 0.4 * Math.sin(p * Math.PI * 2) * (1 - p);
      glyph.style.transform =
        "translateY(" +
        y +
        "em) rotate(" +
        (i % 2 ? 1 : -1) * 18 * (1 - p) ** 2 +
        "deg) scale(" +
        (1 + 0.22 * Math.sin(p * Math.PI)) +
        ")";
    });
  }
}
function storyboard(index, cue, duration) {
  editorialCuts.length = 0;
  cuts.replaceChildren();
  function layer(kind, text = "") {
    const el = document.createElement("div");
    el.className = kind;
    el.textContent = text;
    cuts.append(el);
    return el;
  }
  function beat(text, start, length, light = false) {
    const panel = layer(light ? "beat light" : "beat", text);
    // Reserve most of each spoken beat for reading the complete line.
    letterWave(panel, start, Math.min(430, length * 0.26));
    editorialCuts.push({ node: panel, start, end: start + length });
    cue(panel, { scale: ["1", "1.05", "1"] }, start, length);
  }
  function notice(text, icon, start, end, x, y, angle) {
    const card = layer("notice", text);
    fades.push({ node: card, start, end });
    editorialCuts.push({ node: card, start, end });
    const badge = document.createElement("img");
    badge.alt = "";
    badge.src = "/tekipedia-business-preview/icon-" + icon + ".webp";
    card.prepend(badge);
    card.style.left = x + "%";
    card.style.top = y + "%";
    card.style.rotate = angle + "deg";
  }
  function stamp() {
    const seal = layer("stamp", "PROBLEMA EM CIMA DE PROBLEMA");
    editorialCuts.push({
      node: seal,
      start: 4440,
      end: stampSceneEnd,
      stamp: true,
    });
  }
  function burst(start, x, y) {
    if (reducedMotion) return;
    for (let i = 0; i < 14; i++) {
      const bit = layer("spark");
      bit.style.cssText =
        "left:" +
        x +
        "%;top:" +
        y +
        "%;background:" +
        ["#0ac799", "#c0ff7a", "#ffc15a", "#ffffff"][i % 4];
      const ray = "rotate(" + (i * 360) / 14 + "deg) ";
      cue(
        bit,
        {
          transform: [
            ray + "translateY(-1cqw)",
            ray + "translateY(-" + (9 + (i % 5) * 2) + "cqw) rotate(160deg)",
          ],
          opacity: [0, 1, 1, 0],
        },
        start + (i % 3) * 36,
        850,
      );
    }
  }
  cue(eyebrow, { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, 50, 520);
  // Start the headline when the full-frame cut gives way to the scene.
  const revealAt =
    { sources: 4050, connect: 1370, finish: 2080 }[scenes[index].visual] ?? 90;
  letterWave(eyebrow, revealAt, 850);
  const words = title.textContent.split(" ").filter(Boolean);
  title.replaceChildren();
  words.forEach((word, i) => {
    const span = document.createElement("span");
    span.className = "kinetic";
    span.textContent = word;
    title.append(span, " ");
    letterWave(span, revealAt + i * 210, 590);
    if (i === words.length - 1 && !reducedMotion) {
      span.className += " motion-emphasis";
      cue(
        span,
        { backgroundSize: ["0% 100%", "100% 100%"] },
        revealAt + words.length * 210 + 190,
        510,
      );
    }
    cue(
      span,
      {
        opacity: [0, 1, 1],
        transform: [
          "translateY(55%) scale(.68)",
          "translateY(-5%) scale(1.04)",
          "none",
        ],
      },
      revealAt + i * 210,
      490,
    );
  });
  if (index && scenes[index].visual !== "lesson" && !reducedMotion)
    cue(
      layer("flash"),
      { transform: ["translateX(-100%)", "translateX(100%)"] },
      0,
      500,
    );
  switch (scenes[index].visual) {
    case "sources":
      beat("Todas as empresas", 0, 1080);
      beat("funcionam diferente.", 1080, 1270, true);
      stamp();
      beat("Processos.", 2350, 850);
      beat("Plataformas.", 3200, 990, true);
      notice("Acesso bloqueado", "compliance", 4190, stampSceneEnd, 53, 12, -5);
      notice("Pedido pendente", "calendar", 4760, stampSceneEnd, 44, 35, 3);
      notice("Chamado urgente", "support", 5300, stampSceneEnd, 57, 58, -3);
      beat("Por onde começar?", stampSceneEnd, 1760, true);
      notice("Onde eu registro?", "support", 8730, 11600, 48, 15, -4);
      notice("Quem aprova?", "calendar", 9380, 11650, 58, 37, 4);
      notice("Me explica de novo?", "support", 10100, 11700, 42, 59, -3);
      break;
    case "connect":
      beat("Tekipedia for Business", 0, 1590);
      notice("Manual de vendas", "compliance", 1680, 3990, 48, 14, -4);
      notice("Regras da empresa", "analytics", 2530, 4340, 54, 51, 3);
      burst(4340, 73, 48);
      notice("Trilha criada", "compliance", 5480, 7500, 57, 18, -3);
      break;
    case "lesson":
      for (const [selector, start, length] of [
        [".lesson-body b", 980, 1610],
        [".lesson-body p", 2610, 1450],
      ]) {
        cue(
          stage.querySelector(selector),
          {
            backgroundColor: [
              "transparent",
              "#bcff99",
              "#bcff99",
              "transparent",
            ],
          },
          start,
          length,
        );
      }
      notice("Enviado à gerência", "compliance", 5950, 7580, 50, 14, -3);
      burst(6370, 74, 42);
      break;
    case "technology":
      beat("Tecnologia", 0, 1580, true);
      cue(
        stage.querySelector(".vsc"),
        { opacity: [0, 1], translate: ["0 8%", "0 0"] },
        1050,
        450,
      );
      break;
    case "growth":
      notice("Etapa concluída", "compliance", 280, 2160, 55, 15, -4);
      burst(1320, 65, 52);
      notice("Mais prática?", "support", 2160, 3790, 48, 13, 3);
      notice("Aula recomendada", "support", 3790, 6140, 48, 13, 3);
      break;
    case "control":
      notice("Vence hoje", "calendar", 2160, 3850, 55, 13, -3);
      notice("Certificado emitido", "compliance", 3850, 5580, 48, 18, 2);
      burst(4520, 74, 38);
      break;
    case "finish":
      beat("O que aprender hoje?", 0, 2350, true);
      burst(2420, 68, 36);
      burst(3300, 88, 24);
      burst(4330, 56, 58);
      break;
  }
  if (scenes[index].visual === "technology") return;
  cue(
    stage,
    {
      translate: ["2% 0", "0 0", "-2% 0", "0 0"],
      rotate: ["1deg", "0deg", "-1deg", "0deg"],
    },
    0,
    duration,
  );
}
let counters = [];
function countAt(value, ms) {
  const progress = Math.max(0, Math.min(1, ms / 1050));
  return Math.round(value * (1 - (1 - progress) ** 3));
}
let motions = [];
let sceneStart = 0;
function choreograph(index) {
  motions.forEach((animation) => animation.cancel());
  motions = [];
  sceneStart = scenes
    .slice(0, index)
    .reduce((sum, scene) => sum + scene.duration, 0);
  const duration = scenes[index].duration;
  function cue(node, frames, delay, length, easing = "ease-in-out") {
    if (reducedMotion) return;
    const animation = node.animate(frames, {
      delay,
      duration: length,
      fill: "both",
      easing,
    });
    animation.pause();
    motions.push(animation);
  }
  fades.length = 0;
  lettering.length = 0;
  counters = [];
  storyboard(index, cue, duration);
  // Fade the whole card, keeping its text and icon together.
  for (const [selector, start, stagger] of [
    [".knowledge-item", 1450, 390],
    [".knowledge-hub", 4250, 0],
    [".lesson-panel, .growth-panel, .control-panel", 120, 0],
    [".lesson-body .selected", 5220, 0],
    [".finish-panel", 2180, 0],
  ]) {
    stage.querySelectorAll(selector).forEach((node, i) => {
      fades.push({ node, start: start + i * stagger, end: Infinity });
    });
  }
  if (reducedMotion) return;
  stage
    .querySelectorAll(".control-kpis b, .growth-top span")
    .forEach((node, i) => {
      const match = node.textContent.match(/^(\d+)(.*)$/);
      if (match)
        counters.push({
          node,
          value: Number(match[1]),
          suffix: match[2],
          start: index === 4 ? 3000 : 360 + i * 650,
        });
    });
  // Ambient motion runs on the same clock across scene changes.
  if (!backdrop.children.length) {
    for (let i = 0; i < 16; i++) backdrop.append(document.createElement("i"));
  }
  Array.from(backdrop.children).forEach((dot, i) => {
    dot.style.top = 5 + ((i * 37) % 87) + "%";
    const period = 3500 + i * 270;
    const motion = dot.animate(
      {
        transform: ["translateX(-12cqw)", "translateX(105cqw)"],
        opacity: [0, 0.65, 0.55, 0],
      },
      {
        duration: period,
        iterations: Infinity,
        delay: -sceneStart - period * ((i * 0.618) % 1),
      },
    );
    motion.pause();
    motions.push(motion);
  });
  ticker.replaceChildren();
  highlights[index].forEach((text, i) => {
    const chip = document.createElement("span");
    chip.textContent = text;
    ticker.append(chip);
    const slot = duration / 3;
    cue(
      chip,
      [
        { opacity: 0, transform: "translate(-25%, 55%)", offset: 0 },
        { opacity: 1, transform: "translate(0,0)", offset: 0.18 },
        { opacity: 1, transform: "translate(5%,0)", offset: 0.79 },
        { opacity: 0, transform: "translate(28%,-45%)", offset: 1 },
      ],
      i * slot,
      slot,
    );
  });
  cue(backdrop, { backgroundPosition: ["0 0", "72px -36px"] }, 0, duration);
  cue(
    teki,
    { rotate: ["-3deg", "4deg", "-2deg", "3deg", "-3deg"] },
    0,
    duration,
  );
  cue(
    teki,
    { translate: ["0 0", "0 -6%", "0 0", "0 -4%", "0 0"] },
    0,
    duration,
  );
  cue(stage, { scale: [".95", "1.025", ".99", "1.035", "1"] }, 0, duration);

  stage.querySelectorAll(".source-phone").forEach((node, i) => {
    cue(
      node,
      {
        scale: ["1", "1.06", "1"],
        rotate: ["0deg", i === 0 ? "4deg" : "-3deg", "0deg"],
      },
      i * 435,
      2600,
    );
    cue(node, { translate: ["0 0", "0 -6%", "0 0"] }, i * 435, 2600);
  });
  const progress = stage.querySelector(".growth-bar span");
  if (progress) cue(progress, { width: ["0%", "78%"] }, 3000, 1850);
}
// Derive the editor and test output directly from narration time, including seeks.
const devLines = [
  [0, 0, 'import { app } from "../src/app";'],
  [0, 0, 'import request from "supertest";'],
  [0, 0, ""],
  [1370, 2340, 'test("rejeita pedido sem cliente", async () => {'],
  [2340, 2970, "  await request(app)"],
  [2970, 3510, '    .post("/pedidos")'],
  [3510, 4180, "    .send({ itens: [42] })"],
  [4180, 4630, "    .expect(422);"],
  [4630, 4730, "});"],
];
function devFrame(ms) {
  const typed = ([start, end, line]) =>
    end === 0
      ? line
      : line.slice(
          0,
          Math.max(0, Math.floor((line.length * (ms - start)) / (end - start))),
        );
  const lines = devLines.filter(([start]) => start <= ms).map(typed);
  const command = typed([4780, 5500, "bun test pedidos"]);
  const result =
    ms < 5500
      ? ""
      : ms < 6700
        ? "⠿ Executando testes" + ".".repeat(Math.floor(ms / 180) % 4)
        : "✓ rejeita pedido sem cliente · HTTP 422" +
          (ms >= 7520 ? "\n1 passou   0 falhas" : "");
  return { lines, command, result };
}
function highlight(line) {
  return line.replace(
    /"[^"]*"?|\b(?:import|from|async|await|test|request|post|send|expect|422|42)\b|[<>]/g,
    (token) => {
      if (token === ">") return "&gt;";
      if (token === "<") return "&lt;";
      const color = token.startsWith('"')
        ? "#ce9178"
        : /^\d/.test(token)
          ? "#b5cea8"
          : /^(import|from|async|await)$/.test(token)
            ? "#c586c0"
            : "#dcdcaa";
      return '<span style="color:' + color + '">' + token + "</span>";
    },
  );
}
let lastDevFrame;
function renderDev(ms) {
  const { lines, command, result } = devFrame(ms);
  const key = lines.join("") + command + result;
  if (key === lastDevFrame) return;
  lastDevFrame = key;
  stage.querySelector(".vs-code").innerHTML = lines
    .map(
      (line, i) =>
        '<div><span class="vs-num">' +
        (i + 1) +
        "</span>" +
        highlight(line) +
        (i === lines.length - 1 && ms < 4780 ? "▏" : "") +
        "</div>",
    )
    .join("");
  stage.querySelector(".vs-output").innerHTML =
    "<span>❯ pedidos-api</span> " +
    command +
    (result ? "\n<span>" + result + "</span>" : ms >= 4780 ? "▏" : "");
}
let previousState;
function paint() {
  const index = indexAt(elapsed);
  if (index !== shown) {
    shown = index;
    const scene = scenes[index];
    stage.className = `film-scene film-scene--${scene.visual}`;
    stage.innerHTML = visual[scene.visual];
    eyebrow.textContent = scene.eyebrow;
    title.textContent = scene.title;
    teki.src = poses[scene.visual];
    lastDevFrame = null;
    choreograph(index);
  }
  const poster = elapsed === 0 && !running;
  const localTime = elapsed - sceneStart;
  if (!reducedMotion && !poster) {
    frame.style.setProperty(
      "--drift",
      50 + 38 * Math.sin(elapsed / 1450) + "%",
    );
    frame.style.setProperty(
      "--scene-glow",
      String(0.09 + 0.09 * Math.exp(-localTime / 540)),
    );
    if (scenes[index].visual === "technology") {
      const typing = localTime >= 1370 && localTime < 5500;
      stage.style.setProperty(
        "--key-glow",
        typing ? String(0.09 + 0.055 * Math.sin(localTime / 31)) : "0",
      );
    }
  } else {
    frame.style.setProperty("--scene-glow", "0");
  }
  stage.classList.toggle(
    "stamp-scene",
    index === 0 && !poster && localTime >= 4190 && localTime < stampSceneEnd,
  );
  for (const { node, start, end } of fades) {
    const p = Math.max(
      0,
      Math.min(1, (localTime - start) / 360, (end - localTime) / 170),
    );
    node.style.opacity = String(p * p * (3 - 2 * p));
    if (!reducedMotion) {
      const progress = Math.min(1, Math.max(0, (localTime - start) / 800));
      node.style.setProperty(
        "--halo",
        String(0.34 * Math.sin(progress * Math.PI)),
      );
      node.style.setProperty("--spread", 1.8 * progress + "cqw");
    }
  }
  drawLetters(poster ? 6200 : localTime);
  centerPlay.classList.toggle("is-resume", elapsed > 0);
  for (const { node, value, suffix, start } of counters) {
    const text = countAt(value, localTime - start) + suffix;
    if (text !== node.textContent) node.textContent = text;
  }
  if (scenes[index].visual === "technology") renderDev(localTime);
  for (const { node, start, end, stamp } of editorialCuts) {
    if (stamp && !reducedMotion && localTime >= start && localTime < end) {
      // The mixed soundtrack hits the desk at 4.920 s.
      const fall = Math.min(1, (localTime - start) / 480);
      const remaining = 1 - fall ** 2;
      const age = localTime - 4920;
      const bounce = age < 0 ? 0 : Math.exp(-age / 65) * Math.cos(age / 26);
      node.style.transform = `translateY(${-122 * remaining - 3 * Math.min(0, bounce)}%) rotate(${12 * remaining}deg) scale(${1 + 0.06 * bounce}, ${1 - 0.11 * bounce})`;
    }
    node.style.visibility =
      !poster && localTime >= start && localTime < end ? "visible" : "hidden";
  }
  for (const animation of motions)
    animation.currentTime = poster ? 6200 : elapsed - sceneStart;
  seek.value = Math.round((elapsed / total) * 1000);
  time.textContent = format(elapsed);
  totalTime.textContent = format(total);
  const state = running ? "playing" : elapsed >= total ? "ended" : "paused";
  if (previousState === state) return;
  previousState = state;
  centerPlay.classList.toggle("is-hidden", running);
  centerPlay.setAttribute(
    "aria-label",
    running
      ? "Pausar vídeo"
      : elapsed >= total
        ? "Rever vídeo"
        : "Reproduzir vídeo",
  );
  centerPlay.querySelector("span").textContent = elapsed >= total ? "↺" : "▶";
}
let raf;
function sync() {
  cancelAnimationFrame(raf);
  elapsed = soundtrack.ended
    ? total
    : Math.min(total, soundtrack.currentTime * 1000);
  running = !soundtrack.paused && !soundtrack.ended;
  if (running) raf = requestAnimationFrame(sync);
  paint();
}
for (const event of ["play", "pause", "ended", "timeupdate", "seeked"]) {
  soundtrack.addEventListener(event, sync);
}
function playPause() {
  if (!soundtrack.paused) return soundtrack.pause();
  if (elapsed >= total) soundtrack.currentTime = 0;
  soundtrack.play().catch(sync);
}
function seekBy(delta) {
  const target = Math.max(0, Math.min(total, elapsed + delta)) / 1000;
  if (!soundtrack.readyState) {
    soundtrack.onloadedmetadata = () => {
      soundtrack.currentTime = target;
      sync();
    };
    return;
  }
  soundtrack.currentTime = target;
  sync();
}
frame.addEventListener("click", (event) => {
  if (!event.target.closest("button, .film-controls")) playPause();
});
centerPlay.addEventListener("click", playPause);
seek.addEventListener("input", () => {
  seekBy((Number(seek.value) / 1000) * total - elapsed);
});
frame.addEventListener("keydown", (event) => {
  if (
    event.target === seek ||
    (event.target === centerPlay && event.code === "Space")
  )
    return;
  if (event.code === "Space") {
    event.preventDefault();
    playPause();
  }
  if (event.code === "ArrowRight") seekBy(10000);
  if (event.code === "ArrowLeft") seekBy(-10000);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && running) playPause();
});
paint();
