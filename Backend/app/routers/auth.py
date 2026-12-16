
import os
from datetime import datetime, timedelta, timezone

import jwt

from fastapi import APIRouter, Depends, HTTPException, Body
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from pwdlib import PasswordHash

from app.database.database import get_db
from app.models import Usuario
from app.schemas.auth import LoginRequest, LoginResponse

router = APIRouter(prefix="/auth", tags=["Autenticación"])

password_hash = PasswordHash.recommended()
security = HTTPBearer()

JWT_SECRET = os.getenv("JWT_SECRET")

if not JWT_SECRET:
    raise ValueError("Falta JWT_SECRET en el archivo .env")


@router.post("/login", response_model=LoginResponse)
def iniciar_sesion(datos: LoginRequest, db: Session = Depends(get_db)):

    usuario = db.query(Usuario).filter(
        Usuario.nombre.ilike(datos.nombre.strip())
    ).first()

    if not usuario or not password_hash.verify(datos.pin, usuario.pin_hash):
        raise HTTPException(
            status_code=401,
            detail="Perfil o PIN incorrectos"
        )

    ahora = datetime.now(timezone.utc)
    expiracion = ahora + timedelta(hours=12)

    token = jwt.encode(
        {
            "sub": str(usuario.id),
            "espacio_id": usuario.espacio_id,
            "iat": ahora,
            "exp": expiracion
        },
        JWT_SECRET,
        algorithm="HS256"
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "usuario": {
            "id": usuario.id,
            "nombre": usuario.nombre,
            "espacio_id": usuario.espacio_id
        }
    }


def obtener_usuario_actual(
    credenciales: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    try:
        payload = jwt.decode(
            credenciales.credentials,
            JWT_SECRET,
            algorithms=["HS256"]
        )

        usuario_id = int(payload.get("sub"))
        espacio_id = payload.get("espacio_id")

        if espacio_id is None:
            raise ValueError("Token inválido")

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Sesión inválida o vencida"
        )

    usuario = db.query(Usuario).filter(
        Usuario.id == usuario_id,
        Usuario.espacio_id == espacio_id
    ).first()

    if not usuario:
        raise HTTPException(
            status_code=401,
            detail="Usuario no autorizado"
        )

    return usuario


@router.get("/me")
def consultar_sesion(
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    return {
        "id": usuario.id,
        "nombre": usuario.nombre,
        "espacio_id": usuario.espacio_id
    }


@router.post("/notificaciones/token")
def registrar_token_notificaciones(
    expo_push_token: str = Body(..., embed=True),
    usuario: Usuario = Depends(obtener_usuario_actual),
    db: Session = Depends(get_db)
):
    if not (
        expo_push_token.startswith("ExpoPushToken[")
        or expo_push_token.startswith("ExponentPushToken[")
    ):
        raise HTTPException(
            status_code=400,
            detail="Token de notificaciones inválido"
        )

    usuario.expo_push_token = expo_push_token

    db.commit()

    return {
        "mensaje": "Token de notificaciones registrado correctamente",
        "usuario": usuario.nombre
    }
