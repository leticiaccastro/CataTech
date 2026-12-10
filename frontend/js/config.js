/* Endereço da API.
   - Se o site foi aberto pelo próprio back-end (http://127.0.0.1:8000/),
     usa o mesmo endereço da página (string vazia).
   - Se foi aberto de outro jeito (Live Server, arquivo direto etc.),
     aponta para a API rodando localmente na porta 8000. */
const API_URL =
  window.location.protocol.startsWith("http") && window.location.port === "8000"
    ? ""
    : "http://127.0.0.1:8000";
