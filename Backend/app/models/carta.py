
from sqlalchemy import Column, Integer, ForeignKey, Text, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class Carta(Base):
    __tablename__ = "cartas"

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

    titulo = Column(String(150), nullable=False)
    contenido = Column(Text, nullable=False)

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    espacio = relationship("Espacio")
    usuario = relationship("Usuario")
