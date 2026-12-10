"""
Models ORM do CataTech.
Relacionamento: uma Região possui vários Pontos de Descarte.
"""
from sqlalchemy import Column, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from database import Base


class Regiao(Base):
    __tablename__ = "regioes"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), unique=True, nullable=False, index=True)

    pontos = relationship(
        "PontoDescarte",
        back_populates="regiao",
        cascade="all, delete-orphan",
    )

    def __repr__(self):
        return f"<Regiao(id={self.id}, nome={self.nome!r})>"


class PontoDescarte(Base):
    __tablename__ = "pontos_descarte"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(150), nullable=False, index=True)
    endereco = Column(String(255), nullable=False)
    regiao_id = Column(Integer, ForeignKey("regioes.id"), nullable=False, index=True)
    tipos_aceitos = Column(Text, nullable=False)
    horario = Column(String(150), nullable=False, default="Não informado pela fonte")
    contato = Column(String(100), nullable=False, default="Não informado pela fonte")

    regiao = relationship("Regiao", back_populates="pontos")

    def __repr__(self):
        return f"<PontoDescarte(id={self.id}, nome={self.nome!r})>"
