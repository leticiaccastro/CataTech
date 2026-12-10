/* =========================================================
   CataTech — funções compartilhadas por todas as páginas
   ========================================================= */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* Remove acentos e deixa minúsculo ("Guará" -> "guara") */
const normalizar = (txt = "") =>
  String(txt).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/* Evita injeção de HTML ao montar elementos com texto vindo da API */
const escapar = (txt = "") =>
  String(txt).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Faz uma requisição à API e devolve o JSON.
   Lança um erro com a mensagem do back-end se der errado. */
async function api(caminho, opcoes = {}) {
  const resposta = await fetch(API_URL + caminho, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });

  let dados = null;
  try { dados = await resposta.json(); } catch { /* resposta sem corpo */ }

  if (!resposta.ok) {
    let msg = `Erro ${resposta.status}`;
    if (dados && typeof dados.detail === "string") msg = dados.detail;
    else if (dados && Array.isArray(dados.detail)) msg = "Confira os campos: " + dados.detail.map((d) => d.loc.at(-1)).join(", ");
    throw new Error(msg);
  }
  return dados;
}

/* Aviso rápido no rodapé da tela */
function mostrarToast(msg, tipo = "") {
  let toast = $(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.toggle("toast--erro", tipo === "erro");
  toast.classList.add("visivel");
  clearTimeout(mostrarToast.timer);
  mostrarToast.timer = setTimeout(() => toast.classList.remove("visivel"), 2600);
}

/* ---------- Menu mobile ---------- */
const menuToggle = $("#menuToggle");
const menu = $("#menu");

if (menuToggle && menu) {
  menuToggle.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    menuToggle.classList.toggle("aberto", aberto);
    menuToggle.setAttribute("aria-expanded", aberto);
  });

  $$(".menu a").forEach((link) =>
    link.addEventListener("click", () => {
      menu.classList.remove("aberto");
      menuToggle.classList.remove("aberto");
      menuToggle.setAttribute("aria-expanded", "false");
    })
  );
}

/* ---------- Destaca no menu a seção visível (só na página inicial) ---------- */
const secoes = $$("section[id]");
if (secoes.length) {
  const observadorMenu = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((ent) => {
        if (ent.isIntersecting) {
          $$(".menu a").forEach((a) =>
            a.classList.toggle("ativo", a.getAttribute("href") === `#${ent.target.id}`)
          );
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  secoes.forEach((s) => observadorMenu.observe(s));
}

/* ---------- Contadores animados do banner ---------- */
function animarContador(el) {
  const alvo = Number(el.dataset.contador);
  const sufixo = el.dataset.sufixo || "";
  const inicio = performance.now();
  const duracao = 1200;

  function passo(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const suave = 1 - Math.pow(1 - progresso, 3);
    el.textContent = Math.round(alvo * suave) + sufixo;
    if (progresso < 1) requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
}

const observadorContador = new IntersectionObserver((entradas, obs) => {
  entradas.forEach((ent) => {
    if (ent.isIntersecting) {
      animarContador(ent.target);
      obs.unobserve(ent.target);
    }
  });
});
$$("[data-contador]").forEach((el) => observadorContador.observe(el));

/* ---------- Botão voltar ao topo ---------- */
const voltarTopo = $("#voltarTopo");
if (voltarTopo) {
  window.addEventListener("scroll", () => {
    voltarTopo.classList.toggle("visivel", window.scrollY > 500);
  });
  voltarTopo.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------- Ano no rodapé ---------- */
const ano = $("#ano");
if (ano) ano.textContent = new Date().getFullYear();
