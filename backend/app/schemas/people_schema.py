from pydantic import BaseModel, Field


class PersonCreate(BaseModel):
    name: str = Field(min_length=1)


class PersonUpdate(BaseModel):
    name: str = Field(min_length=1)


class PersonalCategoriesUpdate(BaseModel):
    personal_categories: list[str]


class PersonOut(BaseModel):
    id: str
    name: str
    personal_categories: list[str]
