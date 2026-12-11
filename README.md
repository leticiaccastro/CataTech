# CataTech ♻️
# ♻️ Sistema de Localização de Pontos de Coleta de Lixo Eletrônico no Distrito Federal

## Sobre o projeto

O projeto consiste no desenvolvimento de um site que tem como objetivo facilitar a localização de pontos de coleta de lixo eletrônico no Distrito Federal, incentivando o descarte correto desses materiais e contribuindo para a preservação do meio ambiente.

### Integrantes e funções

| Integrante | Responsabilidade |
|---|---|
| Emilly Alves | Documentação do projeto |
| Leticia Castro | Desenvolvimento Front-end |
| David Willian | Desenvolvimento Back-end |
| Filipe Farias | Desenvolvimento do Banco de Dados |

## Problema que o sistema resolve

O descarte incorreto de lixo eletrônico é um problema ambiental, pois equipamentos como celulares, pilhas, computadores e outros eletrônicos podem conter materiais prejudiciais ao meio ambiente. Muitas pessoas não sabem onde encontrar locais adequados para realizar esse descarte no Distrito Federal.

O sistema busca facilitar o acesso a essas informações, reunindo dados sobre os pontos de coleta em um único site, tornando a busca mais simples e incentivando práticas sustentáveis.

## Funcionalidades do sistema

### Funcionalidades 

- Exibição dos pontos de coleta de lixo eletrônico no Distrito Federal.
- Apresentação das informações dos locais de coleta.
- Consulta dos endereços dos pontos disponíveis.
- Organização das informações para facilitar a navegação do usuário.

### Funcionalidades extras

- Filtro de pontos de coleta por região administrativa.
- Campo de pesquisa para encontrar locais específicos.
- Integração com mapas para facilitar a localização.
- Exibição de horários de funcionamento.
- Layout responsivo para celulares, tablets e computadores.

*Observação: as funcionalidades extras podem ser implementadas futuramente, caso ainda não estejam disponíveis no sistema.*

## Fontes de dados

Para desenvolver o sistema e reunir as informações sobre os pontos de coleta, a equipe utilizou como referência o site oficial da Secretaria de Estado do Meio Ambiente do Distrito Federal (SEMA-DF).

**Fonte principal:**

- Secretaria de Estado do Meio Ambiente do Distrito Federal (SEMA-DF): https://www.sema.df.gov.br/pontos-de-coleta

As informações foram utilizadas como base para identificar os locais de recebimento de resíduos eletroeletrônicos no Distrito Federal.


## Dificuldades encontradas e aprendizados

Durante o desenvolvimento do projeto, a equipe encontrou desafios relacionados à integração das diferentes partes do sistema, à organização das informações e à divisão das tarefas entre os integrantes.

Também foi necessário compreender melhor como funciona a comunicação entre Front-end, Back-end e Banco de Dados.

Com o desenvolvimento do projeto, a equipe aprendeu a trabalhar em conjunto, organizar melhor as atividades, pesquisar informações confiáveis e aplicar na prática os conhecimentos adquiridos em programação e desenvolvimento web.

## Possíveis melhorias futuras

Como melhorias futuras, o sistema poderá receber novas funcionalidades para oferecer uma experiência ainda melhor aos usuários, como:

- Implementação de um mapa interativo com a localização dos pontos de coleta.
- Adição de filtros por região administrativa.
- Atualização periódica dos endereços e informações dos pontos.
- Inclusão de novos pontos de coleta.
- Criação de uma área administrativa para cadastrar, editar e excluir pontos.
- Melhorias na acessibilidade e na responsividade do site.
- Inclusão de informações sobre quais tipos de materiais são aceitos em cada local.

## Como rodar

```bash
cd api
python -m venv venv

# Windows
venv\Scripts\activate
# Linux / macOS
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```

Depois abra no navegador:

| Endereço | O que é |
|---|---|
| http://127.0.0.1:8000/ | Site (front-end) |
| http://127.0.0.1:8000/cadastrar_ponto.html | Cadastrar, editar e excluir pontos |
| http://127.0.0.1:8000/docs | Documentação interativa da API |

O próprio back-end serve o front-end, então basta um comando.
Na primeira execução, o banco `api/catatech.db` é criado e preenchido com os pontos iniciais.
Para recomeçar do zero, apague esse arquivo e rode de novo.

> Se preferir abrir o front-end pelo Live Server do VS Code, deixe a API rodando na porta 8000.
> O `frontend/js/config.js` detecta isso e aponta para `http://127.0.0.1:8000`.

## Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/pontos_descarte/` | Lista os pontos (filtro opcional `?regiao_id=1`) |
| GET | `/pontos_descarte/regioes` | Lista as regiões |
| GET | `/pontos_descarte/{id}` | Busca um ponto |
| POST | `/pontos_descarte/` | Cadastra um ponto |
| PUT | `/pontos_descarte/{id}` | Atualiza um ponto |
| DELETE | `/pontos_descarte/{id}` | Exclui um ponto |

Exemplo de corpo para POST/PUT:

```json
{
  "nome": "Sesc Guará",
  "endereco": "QE 04, Área Especial A – Guará I",
  "regiao_id": 5,
  "tipos_aceitos": "celulares, cabos, pilhas e baterias",
  "horario": "Segunda a sexta, 8h às 18h",
  "contato": "(61) 3383-9101"
}
```

Cada ponto retornado pela API vem com a região junto: `"regiao": {"id": 5, "nome": "Guará"}`.
## Modelo do banco de dados

O banco de dados do sistema foi desenvolvido utilizando SQLAlchemy e é composto por duas tabelas principais: `regioes` e `pontos_descarte`.

A tabela `regioes` armazena o identificador e o nome de cada região administrativa do Distrito Federal.

A tabela `pontos_descarte` armazena os dados dos locais de coleta, incluindo identificador, nome, endereço, região, tipos de materiais aceitos, horário de funcionamento e contato.

As duas tabelas possuem um relacionamento de um para muitos (1:N), no qual uma região pode estar associada a vários pontos de coleta. Esse relacionamento é estabelecido pela chave estrangeira `regiao_id`, presente na tabela `pontos_descarte`, que referencia o identificador da tabela `regioes`.

Essa estrutura permite organizar os pontos de coleta por região administrativa, facilitando a consulta e a localização dos locais disponíveis.

## Usar MySQL em vez de SQLite

Copie `api/.env.example` para `api/.env` e preencha a linha `DATABASE_URL` do MySQL.

## Estrutura

```
api/
  main.py            # app FastAPI + serve o front-end
  database.py        # conexão com o banco
  models.py          # tabelas Regiao e PontoDescarte
  popular_banco.py   # dados iniciais
  routers/pontos.py  # rotas /pontos_descarte
frontend/
  index.html             # página inicial com a lista de pontos
  cadastrar_ponto.html   # cadastro / edição / exclusão
  sobre.html
  css/style.css
  js/config.js           # endereço da API
  js/main.js             # funções comuns (menu, toast, fetch)
  js/listar_pontos.js    # lista e filtros da página inicial
  js/cadastrar_ponto.js  # formulário e gerenciamento
```
## Prints da página do site
<img width="1919" height="911" alt="Captura de tela 2026-12-11 140904" src="https://github.com/user-attachments/assets/7827eb16-6d97-4fe6-8693-a5c1316ab801" />
<img width="1919" height="906" alt="Captura de tela 2026-12-11 140917" src="https://github.com/user-attachments/assets/c9d45e4a-e5dd-4b10-961b-a4d89b3dafcd" />
<img width="1917" height="904" alt="Captura de tela 2026-12-11 140931" src="https://github.com/user-attachments/assets/324a6eb4-d0b0-4eee-af2f-4839b0960246" />
<img width="1919" height="909" alt="Captura de tela 2026-12-11 140941" src="https://github.com/user-attachments/assets/88991154-eedd-49ae-90be-d606bc770179" />
<img width="1919" height="902" alt="Captura de tela 2026-12-11 140948" src="https://github.com/user-attachments/assets/b947dd85-fd92-4d4c-b72e-651ff84c53be" />

