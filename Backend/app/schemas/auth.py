
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    nombre: str = Field(min_length=1, max_length=50)
    pin: str = Field(pattern=r"^\d{4}$")


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    usuario: dict
