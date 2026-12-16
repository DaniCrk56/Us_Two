
from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database.database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), nullable=False)
    pin_hash = Column(String(255), nullable=False)
    expo_push_token = Column(String(255), nullable=True)

    espacio_id = Column(
        Integer,
        ForeignKey("espacios.id"),
        nullable=False
    )

    espacio = relationship("Espacio")
