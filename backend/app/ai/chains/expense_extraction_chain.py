from functools import lru_cache

from langchain_openai import ChatOpenAI

from app.ai.prompts.expense_extraction_prompt import build_prompt
from app.config import get_settings
from app.schemas.ai_schema import ExpenseExtraction


@lru_cache(maxsize=1)
def _get_chain():
    settings = get_settings()
    if not settings.openai_api_key:
        raise RuntimeError(
            "OPENAI_API_KEY is not set; AI extraction is unavailable."
        )
    llm = ChatOpenAI(
        model=settings.openai_model,
        temperature=0,
        api_key=settings.openai_api_key,
    )
    structured = llm.with_structured_output(ExpenseExtraction)
    return build_prompt() | structured


async def extract_expense(text: str) -> ExpenseExtraction:
    chain = _get_chain()
    result = await chain.ainvoke({"text": text})
    return result
