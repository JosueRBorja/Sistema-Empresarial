import logging
import sqlite3
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi import Depends, HTTPException
from fastapi.responses import FileResponse
from .base_datos import initialize, connection
from .rutas import router, UPLOADS
from .seguridad import router as auth_router, seed_business, authorize_raee, require_roles
from .rutas_negocio import router as business_router


@asynccontextmanager
async def lifespan(app):
    initialize()
    seed_business()
    yield


app = FastAPI(title='EcoRAEE Cloud · API local', version='0.2.0', lifespan=lifespan)
app.include_router(auth_router)
app.include_router(business_router)
app.include_router(router, dependencies=[Depends(authorize_raee)])


@app.get('/api/health')
def health():
    with connection() as db:
        db.execute('SELECT 1')
    return {'status': 'ok', 'version': '0.2.0', 'storage': 'SQLite local'}


@app.get('/uploads/{filename}')
def evidence_file(filename: str, user=Depends(require_roles('sales', 'technician', 'inventory'))):
    path = UPLOADS / filename
    if path.parent.resolve() != UPLOADS.resolve() or not path.is_file():
        raise HTTPException(404, 'Evidencia no encontrada.')
    return FileResponse(path)


@app.exception_handler(sqlite3.IntegrityError)
async def integrity_error(request: Request, exc):
    if 'UNIQUE' in str(exc):
        message = 'Ya existe un registro con ese identificador.'
    else:
        message = 'La operación afecta registros relacionados o datos no válidos. Revisa las relaciones antes de continuar.'
    return JSONResponse(status_code=409, content={'detail': message})


@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc):
    logging.exception('Error no controlado en la API')
    return JSONResponse(status_code=500, content={'detail': 'No se pudo completar la operación. Revisa la consola del backend.'})
