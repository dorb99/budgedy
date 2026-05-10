from pydantic import BaseModel, Field


class AdminPasskeyRequest(BaseModel):
    passkey: str = Field(min_length=1)


class AdminTokenResponse(BaseModel):
    token: str


class CreateFamilyRequest(BaseModel):
    name: str = Field(min_length=1)
    password: str = Field(min_length=1)
    member_names: list[str] = Field(default_factory=list)
    overwrite: bool = False


class AdminFamilyBrief(BaseModel):
    id: str
    name: str
    members_count: int
    created_at: str | None = None


class CreateFamilyResponse(BaseModel):
    family: AdminFamilyBrief
    members: list[str]
