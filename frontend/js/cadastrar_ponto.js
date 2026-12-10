/* =========================================================
   CataTech — cadastrar, editar e excluir pontos
   Usa as rotas POST, PUT e DELETE de /pontos_descarte/
   ========================================================= */

const form = $("#formPonto");
const campos = {
  id: $("#pontoId"),
  nome: $("#nome"),
  endereco: $("#endereco"),
  regiao: $("#regiao"),
  tiposAceitos: $("#tiposAceitos"),
  horario: $("#horario"),
  contato: $("#contato"),
};
const tituloForm = $("#tituloForm");
const btnSalvar = $("#btnSalvar");
const btnCancelar = $("#btnCancelar");
const formErro = $("#formErro");
const listaAdmin = $("#listaAdmin");
const buscaAdmin = $("#buscaAdmin");
const totalPontos = $("#totalPontos");

let PONTOS = [];

/* ---------- Regiões no select ---------- */
async function carregarRegioes() {
  try {
    const regioes = await api("/pontos_descarte/regioes");
    campos.regiao.innerHTML =
      '<option value="">Selecione…</option>' +
      regioes.map((r) => `<option value="${r.id}">${escapar(r.nome)}</option>`).join("");
  } catch {
    campos.regiao.innerHTML = '<option value="">Erro ao carregar regiões</option>';
  }
}

/* ---------- Lista de pontos cadastrados ---------- */
async function carregarPontos() {
  try {
    PONTOS = await api("/pontos_descarte/");
    renderizarLista();
  } catch (erro) {
    listaAdmin.innerHTML = `
      <li class="erro-api">
        <strong>Não foi possível falar com a API.</strong>
        <p>Verifique se o back-end está rodando em <code>${escapar(API_URL || window.location.origin)}</code>.</p>
      </li>`;
  }
}

function renderizarLista() {
  const termo = normalizar(buscaAdmin.value.trim());
  const filtrados = PONTOS.filter((p) =>
    !termo || normalizar(`${p.nome} ${p.endereco} ${p.regiao.nome}`).includes(termo)
  );

  totalPontos.textContent = PONTOS.length;

  if (!filtrados.length) {
    listaAdmin.innerHTML = '<li class="lista-admin__vazio">Nenhum ponto encontrado.</li>';
    return;
  }

  listaAdmin.innerHTML = filtrados.map((p) => `
    <li class="item-admin${String(p.id) === campos.id.value ? " item-admin--editando" : ""}" data-id="${p.id}">
      <div class="item-admin__info">
        <strong>${escapar(p.nome)}</strong>
        <span>${escapar(p.regiao.nome)} · ${escapar(p.endereco)}</span>
      </div>
      <div class="item-admin__acoes">
        <button type="button" class="btn-mini" data-acao="editar">Editar</button>
        <button type="button" class="btn-mini btn-mini--perigo" data-acao="excluir">Excluir</button>
      </div>
    </li>`).join("");
}

/* ---------- Formulário ---------- */
function lerFormulario() {
  return {
    nome: campos.nome.value.trim(),
    endereco: campos.endereco.value.trim(),
    regiao_id: Number(campos.regiao.value),
    tipos_aceitos: campos.tiposAceitos.value.trim(),
    horario: campos.horario.value.trim() || "Não informado pela fonte",
    contato: campos.contato.value.trim() || "Não informado pela fonte",
  };
}

function validar(dados) {
  const erros = [];
  if (dados.nome.length < 2) erros.push("nome");
  if (dados.endereco.length < 5) erros.push("endereço");
  if (!dados.regiao_id) erros.push("região");
  if (dados.tipos_aceitos.length < 3) erros.push("o que o ponto aceita");
  return erros;
}

function mostrarErro(msg) {
  formErro.textContent = msg;
  formErro.hidden = !msg;
}

function limparFormulario() {
  form.reset();
  campos.id.value = "";
  tituloForm.textContent = "Novo ponto";
  btnSalvar.textContent = "Cadastrar ponto";
  btnCancelar.hidden = true;
  mostrarErro("");
  renderizarLista();
}

function preencherFormulario(ponto) {
  campos.id.value = ponto.id;
  campos.nome.value = ponto.nome;
  campos.endereco.value = ponto.endereco;
  campos.regiao.value = ponto.regiao_id;
  campos.tiposAceitos.value = ponto.tipos_aceitos;
  campos.horario.value = ponto.horario;
  campos.contato.value = ponto.contato;
  tituloForm.textContent = `Editando: ${ponto.nome}`;
  btnSalvar.textContent = "Salvar alterações";
  btnCancelar.hidden = false;
  mostrarErro("");
  renderizarLista();
  form.scrollIntoView({ behavior: "smooth", block: "start" });
  campos.nome.focus({ preventScroll: true });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const dados = lerFormulario();
  const erros = validar(dados);
  if (erros.length) {
    mostrarErro(`Preencha corretamente: ${erros.join(", ")}.`);
    return;
  }

  const id = campos.id.value;
  btnSalvar.disabled = true;
  try {
    if (id) {
      await api(`/pontos_descarte/${id}`, { method: "PUT", body: JSON.stringify(dados) });
      mostrarToast("Ponto atualizado!");
    } else {
      await api("/pontos_descarte/", { method: "POST", body: JSON.stringify(dados) });
      mostrarToast("Ponto cadastrado!");
    }
    await carregarPontos();
    limparFormulario();
  } catch (erro) {
    mostrarErro(erro.message);
  } finally {
    btnSalvar.disabled = false;
  }
});

btnCancelar.addEventListener("click", limparFormulario);

/* ---------- Editar / Excluir ---------- */
listaAdmin.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-acao]");
  if (!btn) return;
  const id = btn.closest(".item-admin").dataset.id;
  const ponto = PONTOS.find((p) => String(p.id) === id);
  if (!ponto) return;

  if (btn.dataset.acao === "editar") {
    preencherFormulario(ponto);
    return;
  }

  /* Exclusão em dois cliques: o primeiro pede confirmação */
  if (btn.dataset.confirmar !== "sim") {
    btn.dataset.confirmar = "sim";
    btn.textContent = "Confirmar?";
    setTimeout(() => {
      if (btn.isConnected) {
        btn.dataset.confirmar = "";
        btn.textContent = "Excluir";
      }
    }, 3000);
    return;
  }

  btn.disabled = true;
  try {
    await api(`/pontos_descarte/${id}`, { method: "DELETE" });
    mostrarToast("Ponto excluído.");
    if (campos.id.value === id) limparFormulario();
    await carregarPontos();
  } catch (erro) {
    mostrarToast(erro.message, "erro");
    btn.disabled = false;
  }
});

buscaAdmin.addEventListener("input", renderizarLista);

carregarRegioes();
carregarPontos();
