
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models import Recuerdo, Usuario
from app.routers.auth import obtener_usuario_actual

router = APIRouter(prefix="/recuerdos", tags=["Recuerdos"])

MAX_TAMANO = 8 * 1024 * 1024

TIPOS_PERMITIDOS = [
    "image/jpeg",
    "image/png",
    "image/webp"
]


@router.get("/")
def listar_recuerdos(
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    recuerdos = db.query(Recuerdo).filter(
        Recuerdo.espacio_id == usuario.espacio_id
    ).order_by(
        Recuerdo.fecha_creacion.desc()
    ).all()

    return [
        {
            "id": recuerdo.id,
            "texto": recuerdo.texto,
            "usuario": recuerdo.usuario.nombre,
            "fecha_creacion": recuerdo.fecha_creacion.isoformat(),
            "imagen_url": f"/recuerdos/{recuerdo.id}/imagen"
        }
        for recuerdo in recuerdos
    ]


@router.post("/")
async def crear_recuerdo(
    texto: str = Form(...),
    imagen: UploadFile = File(...),
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    if not texto.strip():
        raise HTTPException(
            status_code=400,
            detail="El texto del recuerdo no puede estar vacío"
        )

    if imagen.content_type not in TIPOS_PERMITIDOS:
        raise HTTPException(
            status_code=400,
            detail="Formato de imagen no permitido"
        )

    contenido = await imagen.read(MAX_TAMANO + 1)

    if not contenido:
        raise HTTPException(
            status_code=400,
            detail="Debes seleccionar una imagen"
        )

    if len(contenido) > MAX_TAMANO:
        raise HTTPException(
            status_code=400,
            detail="La imagen no puede superar los 8 MB"
        )

    nuevo_recuerdo = Recuerdo(
        espacio_id=usuario.espacio_id,
        usuario_id=usuario.id,
        imagen=contenido,
        tipo_imagen=imagen.content_type,
        texto=texto.strip()
    )

    db.add(nuevo_recuerdo)
    db.commit()
    db.refresh(nuevo_recuerdo)

    return {
        "mensaje": "Recuerdo guardado correctamente",
        "id": nuevo_recuerdo.id,
        "texto": nuevo_recuerdo.texto,
        "usuario": usuario.nombre,
        "imagen_url": f"/recuerdos/{nuevo_recuerdo.id}/imagen"
    }


@router.get("/{recuerdo_id}/imagen")
def obtener_imagen(
    recuerdo_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(obtener_usuario_actual)
):
    recuerdo = db.query(Recuerdo).filter(
        Recuerdo.id == recuerdo_id,
        Recuerdo.espacio_id == usuario.espacio_id
    ).first()

    if not recuerdo:
        raise HTTPException(
            status_code=404,
            detail="Recuerdo no encontrado"
        )

    return Response(
        content=recuerdo.imagen,
        media_type=recuerdo.tipo_imagen
    )
