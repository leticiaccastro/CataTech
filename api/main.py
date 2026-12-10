from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import models  # noqa: F401  (registra as tabelas antes do create_all)
from database import Base, engine
from popular_banco import popular_banco
from routers import pontos
from tags import tags_metadata

app = FastAPI(
    title="CataTech ♻️",
    description="CataTech é um localizador de pontos de coleta de lixo eletrônico no DF.",
    version="1.0.0",
    openapi_tags=tags_metadata,
)

Base.metadata.create_all(bind=engine)
popular_banco()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# O prefixo /pontos_descarte já está definido no próprio router
app.include_router(pontos.router)


@app.get("/status", include_in_schema=False)
def status():
    return {"mensagem": "CataTech está on!"}


# Serve o front-end na raiz: http://127.0.0.1:8000/
# Fica por último para as rotas da API terem prioridade.
PASTA_FRONTEND = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=PASTA_FRONTEND, html=True), name="frontend")
