# Inventario local de Sistema-Empresarial

Revisión de los 127 archivos versionados en el commit `a4df250` de `ecoraee-local`, antes de integrar el planificador. Las secciones agrupan cada archivo por carpeta.

## Ejecución local

Windows usa `preparar.bat` para instalar dependencias en `.venv/` y `frontend/node_modules/`. Vite sirve React y reenvía `/api` a FastAPI. SQLite persiste en `backend/data/`, las evidencias y las fotos se guardan en `backend/uploads/` y `backend/media/`. `frontend/dist/` es la compilación y `.git/` contiene el historial local.

- **Tienda** pasa de `Tienda.jsx` a `rutas_negocio.py`, `servicios_negocio.py` y `negocio.sql`.
- **Trazabilidad** conecta `RecepcionEquipos.jsx` y `Trazabilidad.jsx` con `rutas.py`, `servicios.py` y `esquema.sql`.
- **Red circular** conecta `RedCircular.jsx` con `logistica.py`, `flujo.py` y `logistica.sql`.
- **AWS** usa las plantillas y lanzadores de `infrastructure/`, el adaptador PostgreSQL y el almacenamiento S3 cuando se configura. Los lanzadores de Windows usan SQLite y archivos en disco.

## Archivos por carpeta

### Raíz

- `.gitignore` — Exclusiones de Git para dependencias, datos y configuración local.
- `README.md` — Guía de instalación, cuentas demo y recorridos.

### backend/app

- `backend/app/__init__.py` — Marcador del paquete Python.
- `backend/app/almacen_evidencias.py` — Almacenamiento de evidencias en disco o S3.
- `backend/app/base_datos.py` — Conexión SQLite, transacciones, esquema y datos iniciales.
- `backend/app/bootstrap_postgres.py` — Conversión e inicialización de la base demo en PostgreSQL.
- `backend/app/catalogos_productos.py` — Opciones y características de catálogo.
- `backend/app/flujo.py` — Flujo máximo y corte mínimo dirigidos.
- `backend/app/fotos.py` — Validación, normalización y acceso a fotos.
- `backend/app/logistica.py` — API de centros, capacidad, lotes, recolecciones y transferencias.
- `backend/app/main.py` — Entrada de Uvicorn.
- `backend/app/migraciones.py` — Migraciones aditivas y muestras de catálogo y red.
- `backend/app/postgres.py` — Adaptador de consultas y conexiones PostgreSQL.
- `backend/app/principal.py` — Aplicación FastAPI, routers, arranque y errores.
- `backend/app/rutas.py` — API de recepción, evaluación, evidencias y cierre RAEE.
- `backend/app/rutas_negocio.py` — API de productos, ventas, pagos y usuarios.
- `backend/app/seguridad.py` — Autenticación, contraseñas, sesiones y permisos.
- `backend/app/servicios.py` — Reglas y registro de eventos RAEE.
- `backend/app/servicios_negocio.py` — Reglas de pedidos, cuotas, inventario y auditoría.
- `backend/app/validaciones.py` — Validación de entradas RAEE.
- `backend/app/validaciones_negocio.py` — Validación de entradas comerciales.

### backend

- `backend/requirements-aws.txt` — Dependencias de AWS y PostgreSQL.
- `backend/requirements-lock.txt` — Versiones Python fijadas por el instalador.
- `backend/requirements.txt` — Rangos de dependencias Python.

### backend/tests

- `backend/tests/test_awstore.py` — Pruebas de roles, fotos, capacidad, transferencias y concurrencia.
- `backend/tests/test_catalogos.py` — Pruebas de opciones y permisos del catálogo.
- `backend/tests/test_flujo.py` — Pruebas del ciclo RAEE y rollback.
- `backend/tests/test_negocio.py` — Pruebas de crédito, stock y ensamble.
- `backend/tests/test_respaldo.py` — Prueba de copia y restauración de datos y archivos.
- `backend/tests/test_tienda.py` — Pruebas de compras, cuotas y sesiones.

### database

- `database/consultas.sql` — Consultas de análisis SQL.
- `database/esquema.sql` — Esquema de recepción y trazabilidad.
- `database/logistica.sql` — Esquema de centros, arcos, lotes y transferencias.
- `database/negocio.sql` — Esquema de cuentas, pedidos, créditos y stock.
- `database/relaciones.mmd` — Diagrama de relaciones Mermaid.

### docs

- `docs/arquitectura.md` — Arquitectura actual, propuesta, procesos y gobierno.
- `docs/captura-awstore.png` — Captura de la tienda AWStore.
- `docs/captura-programa-circular.png` — Captura del programa circular.
- `docs/cumplimiento.md` — Matriz de requisitos y evidencias.
- `docs/datos-y-seguridad.md` — Documentación de integridad, seguridad y respaldo.
- `docs/diccionario.md` — Diccionario de tablas y columnas.
- `docs/formularios-guiados.md` — Guía del comportamiento de formularios por rol.

### docs/imagenes

- `docs/imagenes/tienda-local.jpg` — Captura de la tienda local.

### docs

- `docs/paleta-uide.md` — Especificación cromática institucional.
- `docs/proceso.bpmn` — Modelo del proceso en BPMN.

### evidence

- `evidence/README.md` — Índice de evidencias de validación.
- `evidence/local-performance.json` — Mediciones de la API local.
- `evidence/math-scenarios.json` — Resultados de flujo y corte.
- `evidence/sql-optimization.json` — Comparación SQL antes y después del índice.

### frontend

- `frontend/index.html` — Documento HTML donde se monta React.
- `frontend/package-lock.json` — Versiones npm fijadas para npm ci.
- `frontend/package.json` — Dependencias y comandos de Vite y Prettier.

### frontend/src

- `frontend/src/Aplicacion.jsx` — Sesión, navegación y panel principal.

### frontend/src/componentes/atomos

- `frontend/src/componentes/atomos/Boton.jsx` — Botón reutilizable.
- `frontend/src/componentes/atomos/EsqueletoCarga.jsx` — Marcador durante la carga.
- `frontend/src/componentes/atomos/EtiquetaEstado.jsx` — Etiqueta de estados.

### frontend/src/componentes/moleculas

- `frontend/src/componentes/moleculas/CampoFormulario.jsx` — Campos con etiquetas y opciones guiadas.
- `frontend/src/componentes/moleculas/EstadoVacio.jsx` — Mensaje para listas vacías.
- `frontend/src/componentes/moleculas/FotoCampo.jsx` — Control de fotos.
- `frontend/src/componentes/moleculas/GuiaClasificacion.jsx` — Guía de clasificación técnica.
- `frontend/src/componentes/moleculas/IlustracionProducto.jsx` — Fotos e ilustraciones de producto.
- `frontend/src/componentes/moleculas/TarjetaIndicador.jsx` — Tarjetas para indicadores.

### frontend/src/componentes/organismos

- `frontend/src/componentes/organismos/CarritoCompra.jsx` — Contenido y acciones del carrito.
- `frontend/src/componentes/organismos/DetalleCompra.jsx` — Detalle y acciones de un pedido.
- `frontend/src/componentes/organismos/FichaProducto.jsx` — Ficha y descripción del producto.
- `frontend/src/componentes/organismos/FormularioEvaluacion.jsx` — Captura del diagnóstico de equipos y piezas.
- `frontend/src/componentes/organismos/FormulariosNegocio.jsx` — Formularios de operaciones comerciales.
- `frontend/src/componentes/organismos/FormulariosRegistro.jsx` — Formularios de registro de equipos y datos.
- `frontend/src/componentes/organismos/HistorialCompras.jsx` — Historial del cliente.
- `frontend/src/componentes/organismos/MenuLateral.jsx` — Navegación del personal.
- `frontend/src/componentes/organismos/Modal.jsx` — Diálogo reutilizable.
- `frontend/src/componentes/organismos/Perfil.jsx` — Datos y foto del perfil.
- `frontend/src/componentes/organismos/Recolecciones.jsx` — Solicitud y consulta de recolecciones.
- `frontend/src/componentes/organismos/SolicitudesRecoleccion.jsx` — Revisión y recepción de solicitudes.
- `frontend/src/componentes/organismos/TablaEquipos.jsx` — Listado de equipos y estados.

### frontend/src/componentes/plantillas

- `frontend/src/componentes/plantillas/PlantillaTienda.jsx` — Composición del escaparate y acciones de cliente.

### frontend/src

- `frontend/src/estilos.css` — Estilos generales y estructura.

### frontend/src/hooks

- `frontend/src/hooks/usarRecurso.js` — Carga y refresco de recursos de la API.

### frontend/src

- `frontend/src/inicio.jsx` — Montaje de React e importación de estilos.
- `frontend/src/negocio.css` — Estilos de módulos comerciales.

### frontend/src/paginas

- `frontend/src/paginas/Acceso.jsx` — Interfaz de autenticación.
- `frontend/src/paginas/Clientes.jsx` — Registro y consulta de clientes.
- `frontend/src/paginas/InventarioPiezas.jsx` — Existencias y destinos de piezas.
- `frontend/src/paginas/PanelAdministracion.jsx` — Indicadores y funciones de administración.
- `frontend/src/paginas/ProductosInventario.jsx` — Gestión del catálogo y stock.
- `frontend/src/paginas/RecepcionEquipos.jsx` — Recepción RAEE y solicitudes.
- `frontend/src/paginas/RedCircular.jsx` — Centros, conexiones, capacidad, lotes y traslados.
- `frontend/src/paginas/Tienda.jsx` — Catálogo y compra.
- `frontend/src/paginas/Trazabilidad.jsx` — Expedientes, diagnósticos y evidencias.
- `frontend/src/paginas/UsuariosPersonal.jsx` — Gestión de cuentas del personal.
- `frontend/src/paginas/VentasFinanzas.jsx` — Pedidos, ventas, crédito y pagos.

### frontend/src/servicios

- `frontend/src/servicios/api.js` — Peticiones y tratamiento de errores de la API.

### frontend/src

- `frontend/src/tema-crayones.css` — Tema de crayón conservado sin importación en el arranque actual.
- `frontend/src/tema-galeria.css` — Composición visual de galería.
- `frontend/src/tema-tecnologia.css` — Capa visual de catálogo tecnológico.
- `frontend/src/tema-uide.css` — Paleta institucional efectiva.
- `frontend/src/tienda.css` — Estilos del escaparate y del carrito.

### frontend/src/utilidades

- `frontend/src/utilidades/caracteristicasProducto.json` — Datos de atributos de catálogo.
- `frontend/src/utilidades/carrito.js` — Persistencia del carrito en el navegador.
- `frontend/src/utilidades/clasificacion.js` — Criterios de clasificación.
- `frontend/src/utilidades/dinero.js` — Formato monetario.
- `frontend/src/utilidades/formato.js` — Fechas y etiquetas de clasificación y estados.
- `frontend/src/utilidades/informeTecnico.js` — Generación del informe HTML de diagnóstico.
- `frontend/src/utilidades/opcionesFormulario.js` — Opciones guiadas y contexto de rol.
- `frontend/src/utilidades/permisos.js` — Permisos para navegación y acciones del frontend.

### frontend

- `frontend/verificar-formularios.mjs` — Verificación de formularios y fichas con renderizado React.
- `frontend/vite.config.js` — Configuración de Vite y proxy hacia FastAPI.

### infrastructure

- `infrastructure/README.md` — Guía de operación y despliegue AWS.
- `infrastructure/compute.aws.json` — Plantilla CloudFormation de red, EC2 y RDS.
- `infrastructure/deploy-pm2.sh` — Actualiza la API en EC2 y la recarga con PM2.
- `infrastructure/ecosystem.config.cjs` — Configuración del proceso de API de PM2.
- `infrastructure/run-api.sh` — Carga entorno de ejecución y arranca la API en EC2.
- `infrastructure/site.aws.json` — Plantilla CloudFormation de CloudFront y orígenes.
- `infrastructure/start-ecoraee.sh` — Prepara y arranca la API en EC2 para despliegue empaquetado.
- `infrastructure/storage.aws.json` — Plantilla CloudFormation de almacenamiento privado y rol EC2.
- `infrastructure/team.aws.json` — Plantilla CloudFormation con identidades IAM demo.

### Raíz

- `iniciar-backend.bat` — Lanzador Windows para FastAPI.
- `iniciar-frontend.bat` — Lanzador Windows para Vite.

### innovation

- `innovation/analisis.md` — Instala dependencias Python y npm en Windows.
- `innovation/pitch-en.md` — Análisis de innovación responsable, actores y riesgos.

### math

- `math/manual-network.json` — Guion de presentación en inglés.

### Raíz

- `preparar.bat` — Red de referencia para flujo máximo.

### scripts

- `scripts/documentar_datos.py` — Genera documentación desde el esquema.
- `scripts/respaldo.py` — Crea y restaura copias verificadas.
- `scripts/validar_local.py` — Mide latencias ASGI con datos sintéticos.
- `scripts/validar_modelo.py` — Reproduce resultados de flujo y corte.
- `scripts/validar_sql.py` — Mide el efecto de un índice en una consulta.

## Archivos locales incorporados en la nueva copia

- `backend/app/planeacion.py` — Calcula la ruta dirigida más corta y crea tablas aditivas para pesos y ubicaciones.
- `backend/app/rutas_planeacion.py` — Expone operaciones autorizadas para guardar ubicaciones y duraciones y consultar rutas.
- `backend/tests/test_planeacion.py` — Comprueba grafos de clase, direccionalidad, permisos y persistencia.
- `docs/inventario-local.md` — Explica los archivos y la ejecución local.
- `docs/planeacion-rutas.md` — Guía de demostración con ubicaciones de Quito y casos reproducibles.
- `frontend/src/componentes/organismos/PlanificadorRutas.jsx` — Presenta los formularios, tramos y resultados de planeación.
- `frontend/src/utilidades/mapas.mjs` — Genera enlaces codificados de Google Maps para ubicaciones e indicaciones.

La integración registra el nuevo router al iniciar FastAPI, añade pesos y ubicaciones a la respuesta de red y monta el planificador en la pantalla Red Circular. Los pesos son estimaciones configuradas por el administrador.
