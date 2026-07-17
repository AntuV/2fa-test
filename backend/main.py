import os
import time
import pyotp
import base64
import binascii
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

class GenerateRequest(BaseModel):
    secret: str
    period: int
    timestamp: Optional[int] = None

@app.post("/api/generate")
async def generate_token(req: GenerateRequest):
    # Validar formato Base32 del secret
    try:
        # Check if the secret is valid base32
        secret_clean = req.secret.replace(" ", "").upper()
        if not secret_clean:
            raise ValueError()

        # Añadir padding si es necesario para evitar errores de base64 strict
        padding_needed = len(secret_clean) % 8
        if padding_needed != 0:
            secret_clean += "=" * (8 - padding_needed)

        base64.b32decode(secret_clean, casefold=True)
    except (binascii.Error, ValueError):
        raise HTTPException(status_code=400, detail="El 'secret' debe ser una cadena en formato Base32 válido.")

    # Validar el periodo
    if req.period not in [30, 60, 120, 180]:
        raise HTTPException(status_code=400, detail="El 'period' debe ser 30, 60, 120 o 180 segundos.")

    totp = pyotp.TOTP(secret_clean, interval=req.period)

    # Determinar el timestamp
    ts = req.timestamp if req.timestamp is not None else int(time.time())

    try:
        token = totp.at(ts)
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error al generar el token TOTP.")

    # Calcular ventana de validez
    window_start = (int(ts) // req.period) * req.period
    window_end = window_start + req.period

    return {
        "token": token,
        "valid_from": window_start,
        "valid_until": window_end
    }

# Servir archivos estáticos del frontend
app.mount("/", StaticFiles(directory="static", html=True), name="static")
