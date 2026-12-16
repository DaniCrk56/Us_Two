
from sqlalchemy import Column, Integer, ForeignKey, Text, DateTime, LargeBinary, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class Recuerdo(Base):
    __tablename__ = "recuerdos"

    id = Column(Integer, primary_key=True, index=True)

    espacio_id = Column(
        Integer,
        ForeignKey("espacios.id"),
        nullable=False
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    imagen = Column(LargeBinary, nullable=False)
    tipo_imagen = Column(String(50), nullable=False)
    texto = Column(Text, nullable=False)

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    espacio = relationship("Espacio")
    usuario = relationship("Usuario")
