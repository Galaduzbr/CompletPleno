# Arquivo: backend/modules/assistant/router.py (Lazy Loading Ativado)
import logging
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

# Configuração de Log
logger = logging.getLogger(__name__)

router = APIRouter()

class ChatRequest(BaseModel):
    user_prompt: str

# Variável global para armazenar o modelo SOMENTE depois de carregado
_model_instance = None

def get_model():
    """
    Carrega o modelo de IA apenas quando necessário (Lazy Loading).
    Isso impede que o sistema trave ou demore para abrir.
    """
    global _model_instance
    if _model_instance is not None:
        return _model_instance

    logger.info("[Assistente IA] Usuário solicitou chat. Carregando modelo GPT4All agora...")
    
    try:
        # A importação é feita AQUI dentro, para não pesar no início do sistema
        from gpt4all import GPT4All
        
        # Carrega o modelo (se não existir, ele tenta baixar automaticamente na pasta cache)
        # Isso resolve o problema do AppImage travar na abertura
        _model_instance = GPT4All("mistral-7b-openorca.Q4_0.gguf", allow_download=True)
        
        logger.info("[Assistente IA] Modelo carregado na memória com sucesso.")
    except Exception as e:
        logger.error(f"[Assistente IA] Falha crítica ao carregar modelo: {e}")
        raise HTTPException(status_code=500, detail="O modelo de IA não pôde ser carregado. Verifique a conexão ou os arquivos.")
        
    return _model_instance

@router.post("/")
async def chat_endpoint(request: ChatRequest):
    """
    Rota que recebe a pergunta do usuário e retorna a resposta da IA.
    """
    try:
        # Chama a função lazy loading
        model = get_model()
        
        logger.info(f"[Assistente IA] Gerando resposta para: {request.user_prompt[:50]}...")
        
        # Gera a resposta
        response_text = model.generate(request.user_prompt, max_tokens=400)
        
        return {"response_text": response_text}
    
    except Exception as e:
        logger.error(f"[Assistente IA] Erro durante a geração: {e}")
        raise HTTPException(status_code=500, detail=str(e))
