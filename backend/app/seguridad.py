"""Sesiones locales con cookie HttpOnly y contraseñas derivadas con PBKDF2."""
import hashlib
import hmac
import secrets
import time
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import Field
from .base_datos import connection
from .validaciones import Input
from typing import Literal
import uuid

router = APIRouter(prefix='/api/auth', tags=['Acceso'])
ROLES = ('admin', 'client', 'sales', 'technician', 'inventory', 'finance')


def hash_password(password):
    salt = secrets.token_hex(16)
    derived = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 260_000)
    return salt + ':' + derived.hex()


def verify_password(password, stored):
    salt, expected = stored.split(':')
    actual = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 260_000).hex()
    return hmac.compare_digest(actual, expected)


def current_user(request: Request):
    token = request.cookies.get('ecoraee_session', '')
    digest = hashlib.sha256(token.encode()).hexdigest()
    with connection() as db:
        user = db.execute('''SELECT u.id, u.name, u.email, u.role, u.client_id
            FROM sessions s JOIN users u ON u.id=s.user_id
            WHERE s.token_hash=? AND s.expires_at>? AND u.active=1''', (digest, int(time.time()))).fetchone()
    if user is None:
        raise HTTPException(401, 'Inicia sesión para continuar.')
    request.state.user = dict(user)
    return dict(user)


def require_roles(*roles):
    def dependency(user=Depends(current_user)):
        if user['role'] != 'admin' and user['role'] not in roles:
            raise HTTPException(403, 'Tu perfil no tiene permiso para esta operación.')
        return user
    return dependency


class LoginInput(Input):
    email: str = Field(min_length=3, max_length=120)
    password: str = Field(min_length=1, max_length=128)
    portal: Literal['client', 'staff'] | None = None


class RegisterInput(Input):
    name: str = Field(min_length=3, max_length=100)
    email: str = Field(min_length=5, max_length=120, pattern=r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
    password: str = Field(min_length=8, max_length=128)


def start_session(db, user, response):
    token = secrets.token_urlsafe(32)
    db.execute('DELETE FROM sessions WHERE expires_at<=?', (int(time.time()),))
    db.execute('INSERT INTO sessions VALUES (?, ?, ?)', (hashlib.sha256(token.encode()).hexdigest(), user['id'], int(time.time()) + 8 * 3600))
    response.set_cookie('ecoraee_session', token, httponly=True, samesite='strict', max_age=8 * 3600, path='/')
    return {key: user[key] for key in ('id', 'name', 'email', 'role', 'client_id')}


@router.post('/register', status_code=201)
def register(data: RegisterInput, response: Response):
    with connection() as db:
        db.execute('BEGIN IMMEDIATE')
        if db.execute('SELECT 1 FROM users WHERE email=?', (data.email.lower(),)).fetchone():
            raise HTTPException(409, 'Este correo ya está registrado. Inicia sesión con tu contraseña.')
        client_id = db.execute('INSERT INTO clients (name,document) VALUES (?,?)',
                               (data.name, 'WEB-' + uuid.uuid4().hex[:12].upper())).lastrowid
        user_id = db.execute('INSERT INTO users (name,email,password_hash,role,client_id) VALUES (?,?,?,?,?)',
                            (data.name, data.email.lower(), hash_password(data.password), 'client', client_id)).lastrowid
        user = db.execute('SELECT * FROM users WHERE id=?', (user_id,)).fetchone()
        return start_session(db, user, response)


@router.post('/login')
def login(data: LoginInput, response: Response):
    with connection() as db:
        user = db.execute('SELECT * FROM users WHERE email=?', (data.email.lower(),)).fetchone()
        if user is None or not user['active'] or not verify_password(data.password, user['password_hash']):
            raise HTTPException(401, 'Correo o contraseña incorrectos.')
        if data.portal == 'client' and user['role'] != 'client':
            raise HTTPException(403, 'Esta cuenta pertenece al personal. Utiliza Acceso avanzado.')
        if data.portal == 'staff' and user['role'] == 'client':
            raise HTTPException(403, 'Esta cuenta es de cliente. Utiliza el acceso de la tienda.')
        return start_session(db, user, response)


@router.get('/me')
def me(user=Depends(current_user)):
    return user


@router.post('/logout')
def logout(request: Request, response: Response):
    token = request.cookies.get('ecoraee_session', '')
    with connection() as db:
        db.execute('DELETE FROM sessions WHERE token_hash=?', (hashlib.sha256(token.encode()).hexdigest(),))
    response.delete_cookie('ecoraee_session', path='/')
    return {'message': 'Sesión cerrada.'}


def authorize_raee(request: Request, user=Depends(current_user)):
    """Permisos del módulo original; protege también las peticiones directas."""
    path = request.url.path
    if request.method == 'GET':
        roles = ('sales', 'technician', 'inventory')
        if '/clients' in path:
            roles = ('sales', 'finance')
    elif '/evaluation' in path:
        roles = ('technician',)
    elif '/close' in path:
        roles = ('inventory',)
    elif '/evidence' in path:
        roles = ('sales', 'technician', 'inventory')
    else:
        roles = ('sales',)
    if user['role'] != 'admin' and user['role'] not in roles:
        raise HTTPException(403, 'Tu perfil no tiene permiso para esta operación.')


def seed_business():
    """Credenciales sintéticas públicas de demostración, documentadas en README."""
    with connection() as db:
        if db.execute("SELECT value FROM settings WHERE key='business_seeded'").fetchone():
            return
        client = db.execute("SELECT id FROM clients ORDER BY id LIMIT 1").fetchone()
        if client is None:
            client_id = db.execute("INSERT INTO clients (name,document) VALUES ('Cliente demo','DEMO-BUSINESS')").lastrowid
        else:
            client_id = client['id']
        users = [('Administración demo', 'admin', None), ('Cliente demo', 'client', client_id),
                 ('Ventas demo', 'sales', None), ('Técnico demo', 'technician', None),
                 ('Inventario demo', 'inventory', None), ('Finanzas demo', 'finance', None)]
        for name, role, linked in users:
            email_name = {'client': 'cliente', 'sales': 'ventas', 'technician': 'tecnico', 'inventory': 'inventario', 'finance': 'finanzas'}.get(role, role)
            db.execute('INSERT INTO users (name,email,password_hash,role,client_id) VALUES (?,?,?,?,?)',
                       (name, email_name + '@ecoraee.local', hash_password('Demo12345!'), role, linked))
        products = [
            ('BT-EXP-12', 'Explorer 12V', 'Carrito eléctrico con control parental y batería recargable.', 'Carritos', 'NUEVO', 28500, 6),
            ('BT-MOTO-6', 'Mini Ride 6V', 'Moto infantil compacta para las primeras aventuras.', 'Motos', 'NUEVO', 12900, 8),
            ('BT-TRI-24', 'Adventure 24V', 'Triciclo eléctrico con asiento amplio y doble motor.', 'Triciclos', 'NUEVO', 35900, 4),
            ('BT-CUNA-01', 'Nido eléctrico', 'Cuna mecedora eléctrica con velocidades ajustables.', 'Confort', 'NUEVO', 17500, 5),
            ('BT-RE-12', 'Explorer circular 12V', 'Carrito reacondicionado con piezas recuperadas y diagnóstico técnico.', 'Carritos', 'REACONDICIONADO', 18500, 2),
        ]
        admin_id = db.execute("SELECT id FROM users WHERE role='admin' ORDER BY id LIMIT 1").fetchone()['id']
        for row in products:
            cur = db.execute('INSERT INTO products (sku,name,description,category,condition,price_cents,stock) VALUES (?,?,?,?,?,?,?)', row)
            db.execute('INSERT INTO stock_movements (product_id,quantity,reason,user_id) VALUES (?,?,?,?)', (cur.lastrowid, row[-1], 'Existencias iniciales demo', admin_id))
        db.execute("INSERT INTO settings VALUES ('business_seeded','1')")
