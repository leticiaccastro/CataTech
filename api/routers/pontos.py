from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from database import get_db
from models import PontoDescarte as PontoModel
from models import Regiao as RegiaoModel

router = APIRouter(prefix="/pontos_descarte", tags=["pontos_descarte"])


# ---------- Schemas (o que entra e o que sai da API) ----------

class RegiaoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nome: str


class PontoBase(BaseModel):
    nome: str = Field(min_length=2, max_length=150)
    endereco: str = Field(min_length=5, max_length=255)
    regiao_id: int
    tipos_aceitos: str = Field(min_length=3)
    horario: str = Field(default="Não informado pela fonte", max_length=150)
    contato: str = Field(default="Não informado pela fonte", max_length=100)


class PontoCreate(PontoBase):
    pass


class PontoUpdate(PontoBase):
    pass


# Sem as validações de tamanho: o que já está no banco sempre pode ser lido
class PontoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nome: str
    endereco: str
    regiao_id: int
    tipos_aceitos: str
    horario: str
    contato: str
    regiao: RegiaoOut


# ---------- Funções auxiliares ----------

def get_or_404(ponto_id: int, db: Session) -> PontoModel:
    p = db.query(PontoModel).filter(PontoModel.id == ponto_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Ponto de descarte não encontrado")
    return p


def checar_regiao(regiao_id: int, db: Session) -> None:
    if not db.query(RegiaoModel).filter(RegiaoModel.id == regiao_id).first():
        raise HTTPException(status_code=404, detail="Região não encontrada")


# ---------- Rotas ----------

@router.get(
    "/",
    response_model=list[PontoOut],
    summary="Lista os pontos de descarte",
    description="Lista todos os pontos registrados ou filtra por região (?regiao_id=1)",
    responses={200: {"description": "Listagem concluída"}},
)
def listar(regiao_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(PontoModel)
    if regiao_id is not None:
        query = query.filter(PontoModel.regiao_id == regiao_id)
    return query.order_by(PontoModel.nome).all()


# Precisa vir ANTES de "/{ponto_id}", senão "regioes" seria lido como um ID
@router.get(
    "/regioes",
    tags=["regioes"],
    response_model=list[RegiaoOut],
    summary="Lista das regiões administrativas",
    description="Lista todas as regiões administrativas registradas",
    responses={200: {"description": "Listagem concluída"}},
)
def listar_regioes(db: Session = Depends(get_db)):
    return db.query(RegiaoModel).order_by(RegiaoModel.nome).all()


@router.get(
    "/{ponto_id}",
    response_model=PontoOut,
    summary="Busca o ponto pelo ID",
    description="Digite o ID do ponto para encontrar suas informações",
    responses={
        200: {"description": "Busca concluída!"},
        404: {"description": "Ponto não encontrado. Verifique se o ID está correto"},
    },
)
def buscar(ponto_id: int, db: Session = Depends(get_db)):
    return get_or_404(ponto_id, db)


@router.post(
    "/",
    status_code=201,
    response_model=PontoOut,
    summary="Registrar ponto de descarte",
    description="Registre um ponto de descarte com nome, endereço, região, tipos aceitos, horário e contato",
    responses={
        201: {"description": "Ponto de coleta criado e adicionado!"},
        404: {"description": "Região não encontrada"},
    },
)
def criar(dados: PontoCreate, db: Session = Depends(get_db)):
    checar_regiao(dados.regiao_id, db)
    novo = PontoModel(**dados.model_dump())
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


@router.put(
    "/{ponto_id}",
    response_model=PontoOut,
    summary="Atualizar ponto",
    description="Atualize o ponto por inteiro",
    responses={
        200: {"description": "Atualização feita"},
        404: {"description": "Ponto ou região não encontrados"},
    },
)
def atualizar(ponto_id: int, dados: PontoUpdate, db: Session = Depends(get_db)):
    p = get_or_404(ponto_id, db)
    checar_regiao(dados.regiao_id, db)
    for campo, valor in dados.model_dump().items():
        setattr(p, campo, valor)
    db.commit()
    db.refresh(p)
    return p


@router.delete(
    "/{ponto_id}",
    summary="Excluir ponto",
    description="Digite o ID correto do ponto e confirme a exclusão",
    responses={
        200: {"description": "Ponto de descarte excluído"},
        404: {"description": "Ponto não encontrado. Verifique se o ID está correto"},
    },
)
def deletar(ponto_id: int, db: Session = Depends(get_db)):
    p = get_or_404(ponto_id, db)
    db.delete(p)
    db.commit()
    return {"mensagem": f"Ponto de descarte {ponto_id} removido"}
