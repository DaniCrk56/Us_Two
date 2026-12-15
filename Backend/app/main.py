
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.database import Base, engine, get_db
from app.models import Espacio, Usuario
from app.routers.auth import router as auth_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="UsTwo API",
    description="Backend privado de UsTwo para Dani y Eve",
    version="1.0.0"
)

# CORS temporal para desarrollo
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)


@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido a UsTwo API",
        "estado": "Funcionando"
    }


@app.get("/salud")
def comprobar_conexion(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))

    return {
        "api": "Funcionando",
        "base_datos": "Conectada"
    }
