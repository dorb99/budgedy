from pydantic import BaseModel


class FamilyOut(BaseModel):
    id: str
    name: str
    shared_categories: list[str]


class SharedCategoriesUpdate(BaseModel):
    shared_categories: list[str]
