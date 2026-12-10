"""
Conexão com o banco usando SQLAlchemy.

Por padrão usa SQLite (arquivo catatech.db dentro da pasta api).
Para usar MySQL, crie um arquivo .env com DATABASE_URL (veja .env.example).
"""
import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

PASTA_API = Path(__file__).resolve().parent

# Carrega o .env se o python-dotenv estiver instalado
try:
    from dotenv import load_dotenv
    load_dotenv(PASTA_API / ".env")
except ImportError:
    pass

# Caminho absoluto: o banco fica sempre na pasta api,
# não importa de qual pasta o uvicorn foi iniciado.
DATABASE_URL = os.getenv("DATABASE_URL") or f"sqlite:///{PASTA_API / 'catatech.db'}"

# check_same_thread só existe (e só é necessário) no SQLite
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
