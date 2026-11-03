# Guía de archivos en español

Los archivos propios de las pantallas, componentes, lógica del backend y scripts SQL tienen nombres en español, sin tildes para facilitar sus rutas. Las carpetas principales `frontend`, `backend`, `src`, `app`, `database` y `docs` conservan sus nombres para mantener los comandos conocidos. Los contratos de la API y los nombres de las tablas no se cambiaron.

## Pantallas del frontend: `frontend/src/paginas`

| Archivo | Qué muestra y cómo explicarlo |
|---|---|
| `Tienda.jsx` | Productos, filtros, detalles y compra. Es la página del cliente. |
| `Acceso.jsx` | Registro de clientes, inicio de sesión y acceso avanzado del personal. |
| `Clientes.jsx` | Fichas de compradores y remitentes de equipos usados. |
| `RecepcionEquipos.jsx` | Listado de recepciones y equipos pendientes del taller. |
| `Trazabilidad.jsx` | Expediente del equipo, diagnóstico, piezas, evidencias e historial. |
| `InventarioPiezas.jsx` | Componentes que se reutilizan, reparan, reciclan o disponen. |
| `ProductosInventario.jsx` | Productos, existencias, movimientos y ensamble circular. |
| `VentasFinanzas.jsx` | Compras de ventas o solicitudes de crédito y cartera de finanzas, según el perfil. |
| `UsuariosPersonal.jsx` | Creación y edición de cuentas, perfiles, acceso y actividad. |
| `PanelAdministracion.jsx` | Indicadores generales y acceso a cada departamento. |

## Componentes del frontend: `frontend/src/componentes`

- `atomos`: `Boton.jsx`, `EtiquetaEstado.jsx` y `EsqueletoCarga.jsx` son las piezas pequeñas reutilizables.
- `moleculas`: `CampoFormulario.jsx`, `TarjetaIndicador.jsx`, `EstadoVacio.jsx` y `GuiaClasificacion.jsx` combinan pequeñas piezas para una función concreta.
- `organismos`: `CarritoCompra.jsx`, `FormularioEvaluacion.jsx`, `DetalleCompra.jsx`, `TablaEquipos.jsx`, `HistorialCompras.jsx`, `FormulariosRegistro.jsx`, `FormulariosNegocio.jsx`, `MenuLateral.jsx` y `Modal.jsx` componen secciones completas.
- `plantillas/PlantillaTienda.jsx`: estructura la tienda con cabecera, catálogo, cuenta y pie de página.

`frontend/src/servicios/api.js` envía las solicitudes al backend. `hooks/usarRecurso.js` carga información de la API. `utilidades` contiene formatos de fecha/dinero, permisos, clasificación y conservación del carrito.

## Backend: `backend/app`

| Archivo | Qué hace |
|---|---|
| `principal.py` | Crea la aplicación FastAPI, registra rutas y atiende errores. |
| `seguridad.py` | Registro, acceso, sesiones y autorización por perfiles. |
| `base_datos.py` | Conecta con SQLite, crea tablas, migra columnas y gestiona transacciones. |
| `rutas.py` | Recibe las solicitudes de recepción, diagnóstico, evidencias y componentes. |
| `servicios.py` | Aplica las reglas del diagnóstico y cierre de trazabilidad. |
| `validaciones.py` | Define los datos válidos para las operaciones RAEE. |
| `rutas_negocio.py` | Recibe solicitudes de catálogo, compras, créditos, pagos, inventario y usuarios. |
| `servicios_negocio.py` | Calcula cuotas, confirma ventas, actualiza existencias y registra pagos. |
| `validaciones_negocio.py` | Valida los datos comerciales antes de guardarlos. |

`main.py` es una entrada pequeña que importa la aplicación de `principal.py`. Se conserva para que siga funcionando el comando habitual:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

## Base de datos y pruebas

- `database/esquema.sql`: tablas, relaciones y restricciones RAEE.
- `database/negocio.sql`: tablas comerciales, cuentas, cuotas y pagos.
- `backend/data/ecoraee.db`: archivo que conserva la información real de la demostración.
- `backend/tests/test_flujo.py`: pruebas del recorrido RAEE y rollback.
- `backend/tests/test_negocio.py`: ventas, créditos, inventario, canjes y ensamble.
- `backend/tests/test_tienda.py`: registro público, compra de prueba, cuotas y administración de cuentas.

## Explicación corta para el video

«La página `Tienda.jsx` utiliza el organismo `CarritoCompra.jsx`. Cuando el cliente confirma, `servicios/api.js` envía la petición. El backend la recibe en `rutas_negocio.py`, la valida con `validaciones_negocio.py` y aplica las reglas de `servicios_negocio.py`. La conexión de `base_datos.py` guarda los cambios en `ecoraee.db`.»

Los nombres de dependencias y archivos convencionales como `package.json`, `vite.config.js`, `requirements.txt`, `README.md` y `__init__.py` se mantienen. Los identificadores internos de funciones y las clases CSS conservan sus nombres para limitar el cambio a organización y rutas.
