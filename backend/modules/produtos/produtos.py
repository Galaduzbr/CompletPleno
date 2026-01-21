# Arquivo: backend/modules/produtos/produtos.py
# (Atualizado com a nova lista de preços do Turno 82)

import logging
from sqlalchemy.orm import Session
from . import crud, schemas

logger = logging.getLogger(__name__)

# vvv --- INÍCIO DA CORREÇÃO --- vvv
# Lista de produtos atualizada conforme Turno 82
PRODUTOS_LISTA = [
    {"nome": "Plano Funerário Individual", "descricao": "Assistência funeral, cobertura nacional", "mensalidade_reais": 19.9},
    {"nome": "Plano Funerário Familiar", "descricao": "Funeral familiar até 7 dependentes", "mensalidade_reais": 29.9},
    {"nome": "Seguro Acidente Passageiro", "descricao": "Proteção em transporte, AP coletivo", "mensalidade_reais": 9.9},
    {"nome": "Telemedicina Individual", "descricao": "Consultas digitais ilimitadas", "mensalidade_reais": 24.9},
    {"nome": "Telemedicina Familiar", "descricao": "9 dependentes, médico 24h, psicologia", "mensalidade_reais": 44.9},
    {"nome": "Consulta Médica Presencial/Digital", "descricao": "Rede credenciada, diversos especialistas", "mensalidade_reais": 50.0},
    {"nome": "Televeterinária", "descricao": "Atendimento digital veterinário", "mensalidade_reais": 19.9},
    {"nome": "250 Cursos Online (EAD)", "descricao": "Plataforma EAD de capacitação", "mensalidade_reais": 14.9},
    {"nome": "E-books ENEM", "descricao": "Conteúdo digital preparado para vestibular", "mensalidade_reais": 4.9},
    {"nome": "Sorteio R$ 10 mil", "descricao": "Participação mensal em sorteios", "mensalidade_reais": 11.9},
    {"nome": "Rede de Benefícios", "descricao": "Convênios farmácia, parceiros, descontos", "mensalidade_reais": 7.9},
    {"nome": "Seguro Prestamista", "descricao": "Quitação de dívidas em caso de imprevisto", "mensalidade_reais": 8.9},
    {"nome": "Assistência Psicológica Digital", "descricao": "Suporte online emocional/psicologia", "mensalidade_reais": 19.9},
    {"nome": "Orientação Jurídica Online", "descricao": "Assessoria e dúvidas jurídicas digitais", "mensalidade_reais": 16.9},
    {"nome": "Apoio Nutricional Online", "descricao": "Consultoria alimentar personalizada", "mensalidade_reais": 13.9},
    # O item "sob consulta" é 'None' (Nulo)
    {"nome": "Personalização Corporativa Premium", "descricao": "Portfólio customizado, analytics, IA, ESG, relatórios", "mensalidade_reais": None},
]
# ^^^ --- FIM DA CORREÇÃO --- ^^^

def populate_initial_produtos(db: Session):
    logger.info("Verificando produtos iniciais (Módulo Produtos)...")
    count = 0
    try:
        for prod_data in PRODUTOS_LISTA:
            # Verifica se um produto com este nome já existe
            produto_existente = crud.get_produto_by_name(db, nome=prod_data["nome"])
            
            if not produto_existente:
                # Se não existe, cria
                produto_schema = schemas.ProdutoCreate(**prod_data)
                crud.create_produto(db=db, produto=produto_schema)
                count += 1
            else:
                # Se existe, verifica se o preço mudou (para atualizações)
                if produto_existente.mensalidade_reais != prod_data["mensalidade_reais"]:
                    logger.info(f"Atualizando preço de: {prod_data['nome']}")
                    setattr(produto_existente, 'mensalidade_reais', prod_data['mensalidade_reais'])
                    db.commit()

        if count > 0:
            logger.info(f"{count} novos produtos foram adicionados.")
        else:
            logger.info("Produtos já estão atualizados com a lista de preços.")
            
    except Exception as e:
        logger.error(f"Erro ao popular produtos: {e}")
        db.rollback()
