"""Conexión local y creación del esquema. Cada operación usa su transacción."""
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.environ.get('ECORAEE_DB', str(BASE / 'data' / 'ecoraee.db')))


@contextmanager
def connection():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute('PRAGMA foreign_keys = ON')
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def initialize():
    schema = BASE.parent / 'database' / 'esquema.sql'
    with connection() as db:
        db.executescript(schema.read_text(encoding='utf-8'))
        db.executescript((BASE.parent / 'database' / 'negocio.sql').read_text(encoding='utf-8'))
        # Migración aditiva para instalaciones que ya tienen información.
        additions = {
            'users': [('active', 'INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))')],
            'orders': [('delivery_mode', "TEXT NOT NULL DEFAULT 'RETIRO'"),
                       ('delivery_address', "TEXT NOT NULL DEFAULT ''"),
                       ('contact_phone', "TEXT NOT NULL DEFAULT ''"),
                       ('delivered_at', 'TEXT'), ('delivered_by', 'INTEGER REFERENCES users(id)')],
        }
        for table, columns in additions.items():
            existing = {row['name'] for row in db.execute(f'PRAGMA table_info({table})')}
            for name, definition in columns:
                if name not in existing:
                    db.execute(f'ALTER TABLE {table} ADD COLUMN {name} {definition}')
        # Los datos sintéticos se insertan una sola vez, incluso si se vacían tablas.
        if db.execute("SELECT value FROM settings WHERE key='seeded'").fetchone():
            return
        db.executemany('INSERT INTO clients (name, document, phone, address) VALUES (?, ?, ?, ?)', [
            ('Familia Demo Uno', 'DEMO-001', '0990000001', 'Quito · sector norte'),
            ('Familia Demo Dos', 'DEMO-002', '0990000002', 'Quito · sector centro'),
        ])
        samples = [
            ('RAEE-0001', 'Carrito eléctrico Explorer', 'Vehículo infantil', 1, 'RECEPCIONADO', 'Showroom', 'Carrito recibido por plan canje.'),
            ('RAEE-0002', 'Moto infantil Mini Ride', 'Vehículo infantil', 2, 'EN_EVALUACION', 'Taller', 'Revisar motor y batería.'),
        ]
        for code, model, category, client, state, location, notes in samples:
            cur = db.execute('INSERT INTO devices (code, model, category, client_id, status, location, notes) VALUES (?, ?, ?, ?, ?, ?, ?)', (code, model, category, client, state, location, notes))
            db.execute('INSERT INTO events (device_id, action, detail, responsible) VALUES (?, ?, ?, ?)', (cur.lastrowid, 'Recepción', 'Ingreso de demostración en ' + location, 'Recepción demo'))
        db.execute("INSERT INTO settings VALUES ('seeded', '1')")
