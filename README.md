# Generador TOTP 2FA

Este es un proyecto Full-Stack para generar tokens TOTP de 6 dígitos (2FA), utilizando FastAPI para el backend en Python y HTML/CSS/JS puro para el frontend, todo orquestado con Docker y Docker Compose.

## Características

- Backend en Python con FastAPI.
- Generación de tokens TOTP con la librería `pyotp`.
- Frontend limpio e interactivo.
- Calculo dinámico del tiempo restante de validez en el frontend (contador regresivo).
- Parámetros de generación configurables: Secret (Base32), Período (30, 60, 120 o 180 segundos), y Fecha/Hora opcional.
- Entorno Dockerizado completamente parametrizable.

## Requisitos

- Docker
- Docker Compose

## Configuración y Ejecución

1. Clona el repositorio.
2. Si deseas cambiar el puerto en el que corre la aplicación, edita el archivo `.env`:

   ```env
   PORT=8000
   ```

3. Construye y levanta el entorno utilizando Docker Compose:

   ```bash
   docker-compose up --build
   ```

4. Abre tu navegador y dirígete a `http://localhost:<PUERTO>` (por defecto `http://localhost:8000`).

## Uso

1. **Secret**: Ingresa un secret válido en formato Base32 (Ej: `JBSWY3DPEHPK3PXP`).
2. **Período**: Selecciona el período en segundos (30, 60, 120 o 180).
3. **Fecha/Hora**: De forma opcional, puedes seleccionar una fecha y hora específica en el pasado o futuro. Si lo dejas vacío, se tomará el tiempo actual del servidor.
4. Presiona **Generar Token**.

Verás el token TOTP generado, su rango de validez horario, y un contador regresivo que indicará cuánto tiempo queda antes de que el token expire.