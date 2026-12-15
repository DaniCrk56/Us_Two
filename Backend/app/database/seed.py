
import os
import re

from pwdlib import PasswordHash

from app.database.database import SessionLocal
from app.models import Espacio, Usuario

password_hash = PasswordHash.recommended()


def crear_perfiles():
    dani_pin = os.getenv("DANI_PIN")
    eve_pin = os.getenv("EVE_PIN")

    if not dani_pin or not eve_pin:
        raise ValueError("Faltan los PIN en el archivo .env")

    if not re.fullmatch(r"\d{4}", dani_pin):
        raise ValueError("El PIN de Dani debe tener 4 dígitos")

    if not re.fullmatch(r"\d{4}", eve_pin):
        raise ValueError("El PIN de Eve debe tener 4 dígitos")

    db = SessionLocal()

    try:
        dani_existente = db.query(Usuario).filter_by(nombre="Dani").first()
        eve_existente = db.query(Usuario).filter_by(nombre="Eve").first()

        if dani_existente and eve_existente:
            print("Los perfiles de Dani y Eve ya existen.")
            return

        if dani_existente or eve_existente:
            raise ValueError(
                "Existe solamente uno de los perfiles. "
                "Revisa los registros antes de continuar."
            )

        espacio = db.query(Espacio).first()

        if not espacio:
            espacio = Espacio(nombre="Nuestro espacio")
            db.add(espacio)
            db.flush()

        dani = Usuario(
            nombre="Dani",
            pin_hash=password_hash.hash(dani_pin),
            espacio_id=espacio.id
        )

        eve = Usuario(
            nombre="Eve",
            pin_hash=password_hash.hash(eve_pin),
            espacio_id=espacio.id
        )

        db.add_all([dani, eve])
        db.commit()

        print("¡Perfiles de Dani y Eve creados correctamente!")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    crear_perfiles()
