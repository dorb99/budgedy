from pydantic import BaseModel, Field


class PersonBrief(BaseModel):
    id: str
    name: str


class FamilyBrief(BaseModel):
    id: str
    name: str


class LoginRequest(BaseModel):
    family_name: str = Field(min_length=1)
    password: str = Field(min_length=1)


class LoginResponse(BaseModel):
    family: FamilyBrief
    people: list[PersonBrief]


class SelectPersonRequest(BaseModel):
    family_id: str
    person_id: str


class SwitchPersonRequest(BaseModel):
    person_id: str


class SessionTokenResponse(BaseModel):
    token: str
    family: FamilyBrief
    person: PersonBrief


class MeResponse(BaseModel):
    family: FamilyBrief
    person: PersonBrief
