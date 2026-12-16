
import json
import urllib.request

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models import Carta, Usuario
from app.routers.auth import obtener_usuario_actual

router = APIRouter(prefix="/cartas", tags=["Cartas"])


class CartaRequest(BaseModel):
    titulo: str
    contenido: str


def enviar_notificacion(token, nombre, titulo, carta_id):
    datos = {
        "to": token,
        "sound": "default",
        "title": f"💌 {nombre} te escribió una carta",
        "body": titulo,
        "data": {
            "screen": "Cartas",
            "carta_id": carta_id
        },
        "channelId": "cartas"
    }

    solicitud = urllib.request.Request(
        "https://exp.host/--/api/v2/push/send",
        data=json.dumps(datos).encode("utf-8"),
        headers={
            "Accept": "application/json",
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(solicitud, timeout=10) as respuesta:
            return respuesta.status == 200
    except Exception as error:
        print("Error enviando notificación:", error)
        return False


@router.get("/")
def listar_cartas(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    cartas = db.query(Carta).filter(
        Carta.espacio_id == usuario.espacio_id
    ).order_by(
        Carta.fecha_creacion.desc()
    ).all()

    return [
        {
            "id": carta.id,
            "titulo": carta.titulo,
            "contenido": carta.contenido,
            "usuario": carta.usuario.nombre,
            "usuario_id": carta.usuario_id,
            "fecha_creacion": carta.fecha_creacion.isoformat()
        }
        for carta in cartas
    ]


@router.post("/")
def crear_carta(
    datos: CartaRequest,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    titulo = datos.titulo.strip()
    contenido = datos.contenido.strip()

    if not titulo or not contenido:
        raise HTTPException(
            status_code=400,
            detail="El título y el contenido son obligatorios"
        )

    nueva_carta = Carta(
        espacio_id=usuario.espacio_id,
        usuario_id=usuario.id,
        titulo=titulo,
        contenido=contenido
    )

    db.add(nueva_carta)
    db.commit()
    db.refresh(nueva_carta)

    destinatario = db.query(Usuario).filter(
        Usuario.espacio_id == usuario.espacio_id,
        Usuario.id != usuario.id
    ).first()

    notificacion_enviada = False

    if destinatario and destinatario.expo_push_token:
        notificacion_enviada = enviar_notificacion(
            destinatario.expo_push_token,
            usuario.nombre,
            titulo,
            nueva_carta.id
        )

    return {
        "mensaje": "Carta guardada correctamente",
        "id": nueva_carta.id,
        "titulo": nueva_carta.titulo,
        "notificacion_enviada": notificacion_enviada
    }
