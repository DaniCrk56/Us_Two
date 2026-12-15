from sqlalchemy import Column, Integer, String
from app.database.database import Base


class Espacio(Base):
    __tablename__ = "espacios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)