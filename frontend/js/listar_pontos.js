/* =========================================================
   CataTech — lista de pontos (página inicial)
   Busca os pontos e as regiões na API e monta os cards.
   ========================================================= */

const lista = $("#listaPontos");
const busca = $("#busca");
const filtroRegiao = $("#filtroRegiao");
const filtroMaterial = $("#filtroMaterial");
const contagem = $("#contagem");
const semResultado = $("#semResultado");

let PONTOS = [];

/* Materiais do filtro. "chaves" são palavras procuradas no campo tipos_aceitos. */
const MATERIAIS = [
  { nome: "Celulares e tablets", chaves: ["celular", "tablet", "eletronicos portateis", "pequeno porte"] },
  { nome: "Computadores e notebooks", chaves: ["computador", "notebook", "informatica"] },
  { nome: "Periféricos (teclado, mouse, roteador)", chaves: ["periferico", "teclado", "mouse", "roteador", "acessorios de informatica", "informatica"] },
  { nome: "Cabos e carregadores", chaves: ["cabo", "carregador"] },
  { nome: "Pilhas e baterias", chaves: ["pilha", "bateria"] },
  { nome: "Lâmpadas", chaves: ["lampada"] },
  { nome: "Pequenos eletrodomésticos", chaves: ["eletrodomestico", "medio porte", "eletroeletronicos de pequeno"] },
];

MATERIAIS.forEach((m, i) => {
  filtroMaterial.insertAdjacentHTML("beforeend", `<option value="${i}">${escapar(m.nome)}</option>`);
});

/* ---------- Monta os cards ---------- */
function linkMapa(ponto) {
  const q = encodeURIComponent(`${ponto.nome}, ${ponto.endereco}, ${ponto.regiao.nome} - DF`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/* Transforma o primeiro telefone do texto em link clicável */
function contatoHtml(contato) {
  const tel = contato.match(/\(?\d{2}\)?\s?\d{4,5}-?\d{4}|\d{4}-\d{4}/);
  if (!tel) return escapar(contato);
  const numero = tel[0].replace(/\D/g, "");
  const href = numero.length >= 10 ? `tel:+55${numero}` : `tel:${numero}`;
  return `<a href="${href}">${escapar(contato)}</a>`;
}

function criarCard(ponto, i) {
  return `
    <article class="ponto" style="animation-delay:${Math.min(i, 12) * 40}ms">
      <div class="ponto__tags">
        <span class="tag">${escapar(ponto.regiao.nome)}</span>
      </div>
      <h3>${escapar(ponto.nome)}</h3>
      <p class="ponto__info"><span aria-hidden="true">📍</span><span>${escapar(ponto.endereco)}</span></p>
      <p class="ponto__info"><span aria-hidden="true">🕒</span><span>${escapar(ponto.horario)}</span></p>
      <p class="ponto__info"><span aria-hidden="true">📞</span><span>${contatoHtml(ponto.contato)}</span></p>
      <p class="ponto__info"><span aria-hidden="true">♻️</span><span>${escapar(ponto.tipos_aceitos)}</span></p>
      <div class="ponto__acoes">
        <a class="btn-mapa" href="${linkMapa(ponto)}" target="_blank" rel="noopener">Como chegar</a>
        <button class="btn-copiar" type="button" data-endereco="${escapar(ponto.endereco)}">Copiar endereço</button>
      </div>
    </article>`;
}

function renderizar() {
  const termo = normalizar(busca.value.trim());
  const regiaoId = filtroRegiao.value;
  const material = MATERIAIS[filtroMaterial.value];

  const filtrados = PONTOS.filter((p) => {
    const texto = normalizar(`${p.nome} ${p.endereco} ${p.regiao.nome} ${p.tipos_aceitos}`);
    const aceitos = normalizar(p.tipos_aceitos);
    return (!termo || texto.includes(termo)) &&
           (!regiaoId || String(p.regiao_id) === regiaoId) &&
           (!material || material.chaves.some((c) => aceitos.includes(c)));
  });

  lista.innerHTML = filtrados.map(criarCard).join("");
  semResultado.hidden = filtrados.length > 0;
  contagem.textContent =
    filtrados.length === 1 ? "1 ponto encontrado" : `${filtrados.length} pontos encontrados`;
}

/* ---------- Carrega os dados da API ---------- */
async function carregar() {
  contagem.textContent = "Carregando pontos de coleta…";
  lista.innerHTML = '<div class="carregando" aria-hidden="true"></div>';

  try {
    const [pontos, regioes] = await Promise.all([
      api("/pontos_descarte/"),
      api("/pontos_descarte/regioes"),
    ]);

    PONTOS = pontos;
    filtroRegiao.length = 1; // mantém só "Todas as regiões"
    regioes.forEach((r) =>
      filtroRegiao.insertAdjacentHTML("beforeend", `<option value="${r.id}">${escapar(r.nome)}</option>`)
    );
    renderizar();
  } catch (erro) {
    console.error(erro);
    contagem.textContent = "";
    lista.innerHTML = `
      <div class="erro-api">
        <strong>Não foi possível carregar os pontos de coleta.</strong>
        <p>Verifique se a API está rodando em <code>${escapar(API_URL || window.location.origin)}</code> e tente de novo.</p>
        <button type="button" class="btn-mapa" id="tentarDeNovo">Tentar de novo</button>
      </div>`;
    $("#tentarDeNovo").addEventListener("click", carregar);
  }
}

/* ---------- Eventos ---------- */
let timer;
busca.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(renderizar, 150);
});
filtroRegiao.addEventListener("change", renderizar);
filtroMaterial.addEventListener("change", renderizar);

lista.addEventListener("click", async (e) => {
  const btn = e.target.closest(".btn-copiar");
  if (!btn) return;
  try {
    await navigator.clipboard.writeText(btn.dataset.endereco);
    mostrarToast("Endereço copiado!");
  } catch {
    mostrarToast("Não foi possível copiar. Selecione o texto manualmente.", "erro");
  }
});

carregar();
