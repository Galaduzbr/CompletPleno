from pydantic import BaseModel, Field
from typing import List, Optional

class AssistantInput(BaseModel):
    user_prompt: str = Field(..., description="A requisição ou pergunta do usuário para a IA.")
    context_data: Optional[dict] = Field(None, description="Dados do CRM, produto, etc., para o contexto da IA.")

class AssistantResponse(BaseModel):
    response_text: str
    action_type: str
    api_endpoint: Optional[str] = None
    api_payload: Optional[dict] = None
