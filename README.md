# CataTech ♻️

Localizador de pontos de coleta de lixo eletrônico no Distrito Federal.

- **Front-end:** HTML, CSS e JavaScript (pasta `frontend/`)
- **Back-end:** API em Python com FastAPI (pasta `api/`)
- **Banco:** SQLite com SQLAlchemy (pode trocar por MySQL)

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
<img width="1919" height="902" alt="Captura de tela 2026-12-11 140948" src="https://github.com/user-attachments/assets/b947dd85-fd92-4d4c-b72e-651ff84c53be" />
<img width="1919" height="909" alt="Captura de tela 2026-12-11 140941" src="https://github.com/user-attachments/assets/88991154-eedd-49ae-90be-d606bc770179" />
<img width="1917" height="904" alt="Captura de tela 2026-12-11 140931" src="https://github.com/user-attachments/assets/324a6eb4-d0b0-4eee-af2f-4839b0960246" />
<img width="1919" height="906" alt="Captura de tela 2026-12-11 140917" src="https://github.com/user-attachments/assets/c9d45e4a-e5dd-4b10-961b-a4d89b3dafcd" />
<img width="1919" height="911" alt="Captura de tela 2026-12-11 140904" src="https://github.com/user-attachments/assets/7827eb16-6d97-4fe6-8693-a5c1316ab801" />

 
