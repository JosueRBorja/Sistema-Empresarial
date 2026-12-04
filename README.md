# Sistema Empresarial · EcoRAEE Cloud

Proyecto personal de una aplicación de comercio y economía circular. Integra una tienda para clientes y un panel por departamentos con ventas, créditos, cuotas, inventario, fabricación y trazabilidad de residuos de aparatos eléctricos y electrónicos (RAEE).

El escenario de demostración utiliza BabyTech & Mobility, una empresa ficticia de artículos eléctricos infantiles. La interfaz combina un catálogo ilustrado con una paleta de papel crema y colores tipo crayón. Todo funciona localmente.

## Vista de la aplicación

![Tienda local de EcoRAEE con catálogo ilustrado](docs/imagenes/tienda-local.jpg)

Captura real de la tienda ejecutándose en localhost con una base de demostración independiente. Los productos y la empresa del escenario son ficticios.

## Recorrido entre componentes

```mermaid
flowchart LR
    A["Cliente / personal · React"] -->|"HTTP / JSON"| B["API · FastAPI"]
    B --> C["Reglas y permisos"]
    C --> D[("SQLite local")]
    C --> E["Evidencias locales"]
```

## Tecnologías

- React 19 y Vite para el frontend, con componentes organizados mediante Atomic Design.
- FastAPI y Python para la API, las validaciones y las reglas de negocio.
- SQLite para la persistencia y archivos locales para las evidencias.
- CSS, ilustraciones SVG y tipografía Inter empaquetada con el frontend.

## Versión conservada

La etiqueta `v0.1.0-personal` conserva esta versión funcional con la tienda, el panel de departamentos y el diseño de crayones. Permite recuperar este estado independientemente de los cambios posteriores en la rama principal del repositorio.

Los documentos de estudio, los informes y las pruebas manuales locales no forman parte de esta publicación. El repositorio contiene el código necesario para instalar, ejecutar y probar la aplicación.

## Ejecutar en Windows

Requisitos: Python 3.11 o posterior y Node.js 20.19+ (o 22.12+).

1. La primera vez, ejecuta `preparar.bat`. Instala dependencias en `.venv` y `frontend/node_modules`. La instalación necesita internet; la aplicación funcionando no utiliza servicios en la nube.
2. Ejecuta `iniciar-backend.bat` y deja esa terminal abierta.
3. Ejecuta `iniciar-frontend.bat` y deja esa terminal abierta.
4. Abre **http://127.0.0.1:5173**.

API y documentación interactiva: **http://127.0.0.1:8000/docs**. Estado: **http://127.0.0.1:8000/api/health**.

## Cuentas para explorar

La página inicial es una tienda pública. Puedes ver productos, filtrarlos y armar el carrito sin cuenta. Usa **Regístrate** para crear una cuenta cliente con nombre, correo y contraseña (mínimo ocho caracteres). El carrito se conserva al registrarte o iniciar sesión. No hay verificación de correo ni envío de emails en esta demostración local.

El botón **Acceso avanzado** es para el personal: correo y contraseña asignados por administración. No se muestran credenciales ni botones para elegir un rol en la página pública. Para probar los perfiles ya existentes, usa estas cuentas ficticias con la contraseña **`Demo12345!`**:

| Perfil | Correo | Funciones |
|---|---|---|
| Cliente | `cliente@ecoraee.local` | Catálogo, pedido, solicitud de crédito y consulta de sus propias cuotas |
| Ventas | `ventas@ecoraee.local` | Pedidos, ventas de contado, generadores, recepción de canjes y traslado al taller |
| Técnico | `tecnico@ecoraee.local` | Diagnóstico, clasificación de piezas, evidencias y consulta de trazabilidad |
| Inventario | `inventario@ecoraee.local` | Productos, entradas/salidas, ensamble y destinos de componentes |
| Finanzas | `finanzas@ecoraee.local` | Aprobar/rechazar créditos, consultar cuotas y registrar abonos |
| Administrador | `admin@ecoraee.local` | Todas las áreas, creación de usuarios y auditoría |

El administrador puede crear cuentas del personal, editar sus datos/perfil y activar o desactivar su acceso. Los cambios invalidan sesiones anteriores y no se permite modificar la propia cuenta desde esa pantalla. Las cuentas demo no son identidades reales ni credenciales para servicios externos.

Alternativa manual desde la carpeta raíz (dos terminales):

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

```powershell
cd frontend
npm install
npm run dev
```

Para detenerlos, usa Ctrl+C en cada terminal. Si un puerto está ocupado, detén la otra instancia antes de iniciar. El frontend espera la API en 8000 mediante el proxy de Vite.

## Organización del código

```text
frontend/src/
  componentes/atomos/      Botones, etiquetas y esqueletos de carga
  componentes/moleculas/   Campos, indicadores y estados vacíos
  componentes/organismos/  Menú, tablas, carrito y formularios
  componentes/plantillas/  Composición de la tienda del cliente
  paginas/                 Pantallas de clientes y departamentos
  servicios/api.js         Peticiones HTTP y manejo de errores
  hooks/usarRecurso.js      Carga y actualización de información
  utilidades/              Formatos, dinero, permisos y carrito
  inicio.jsx               Monta React en el navegador
  Aplicacion.jsx           Sesión, navegación y panel del personal
  estilos.css              Estilos generales
  negocio.css              Estilos de departamentos
  tienda.css               Estilos de la tienda y el carrito
  tema-galeria.css         Tema visual: gris, negro y amarillo, inspirado en Woset
  tema-crayones.css        Revisión de color: papel crema y acentos tipo crayón
backend/app/
  principal.py             Crea FastAPI y registra rutas y errores
  main.py                  Entrada compatible con el comando de arranque
  rutas.py                 Endpoints de recepción y trazabilidad RAEE
  validaciones.py          Validaciones de datos RAEE
  servicios.py             Reglas del diagnóstico y cierre
  base_datos.py            Conexión, transacciones y datos de prueba
  seguridad.py             Registro, contraseñas, sesiones y permisos
  rutas_negocio.py         Endpoints de ventas, productos y usuarios
  validaciones_negocio.py  Validaciones de los módulos comerciales
  servicios_negocio.py     Ventas, cuotas, pagos y existencias
backend/tests/             Pruebas con almacenamiento temporal
database/esquema.sql       Tablas de recepción y trazabilidad
database/negocio.sql       Tablas comerciales y de seguridad
```

Atomic Design organiza las piezas de la interfaz por composición. `componentes/plantillas/PlantillaTienda.jsx` compone la tienda y `Aplicacion.jsx` organiza el panel del personal. Las páginas utilizan átomos, moléculas y organismos compartidos. El código usa funciones, hooks básicos y SQL parametrizado, sin gestores de estado adicionales.

Puedes mantener el formato legible del frontend ejecutando `npm run format` dentro de `frontend`.

La fuente Inter se empaqueta localmente y los productos usan ilustraciones SVG del propio proyecto. El carrito se abre desde la cabecera en una ventana. `tema-galeria.css` define la estructura visual y `tema-crayones.css` añade la paleta de colores y las texturas.

## Cómo seguir el código

| Flujo | Archivos para empezar | Qué ocurre |
| --- | --- | --- |
| Compra de contado | [Tienda](frontend/src/paginas/Tienda.jsx), [rutas comerciales](backend/app/rutas_negocio.py) y [reglas comerciales](backend/app/servicios_negocio.py) | El checkout crea y confirma el pedido, descuenta existencias y guarda la referencia de demostración. Una clave por intento evita duplicados. |
| Crédito y cuotas | [Pantalla de ventas y finanzas](frontend/src/paginas/VentasFinanzas.jsx) y [reglas comerciales](backend/app/servicios_negocio.py) | Finanzas decide la solicitud y el plazo. Al aprobar, la API confirma el pedido y genera las cuotas. Los abonos se registran sobre una cuota. |
| Canje y trazabilidad | [Rutas comerciales](backend/app/rutas_negocio.py), [rutas RAEE](backend/app/rutas.py) y [reglas de trazabilidad](backend/app/servicios.py) | Ventas recibe el equipo vinculado al pedido. El taller registra el diagnóstico y las piezas, y el expediente conserva el historial y los destinos. |
| Acceso del personal | [Seguridad](backend/app/seguridad.py) y [esquema comercial](database/negocio.sql) | La API comprueba la sesión y el rol antes de ejecutar las operaciones de cada departamento. |

Con el backend iniciado, abre [Swagger UI](http://127.0.0.1:8000/docs) para consultar los parámetros y las respuestas de la API. Para revisar cómo se verifican estos recorridos, empieza con [las pruebas de integración](backend/tests).

## Qué puedes probar

- Visitar la tienda sin cuenta, ver detalles, buscar por categoría/condición, ordenar por precio y formar un carrito con varias líneas.
- Registrarse como cliente sin intervención del administrador. Cada registro crea su ficha independiente.
- Elegir retiro o entrega, indicar contacto y confirmar un pago **de prueba**. La compra se confirma, se genera una referencia y se descuenta stock en la misma transacción.
- Consultar el historial desde el botón opcional **Mis compras**, sin un menú de pedidos separado para el cliente.
- Solicitar crédito con una preferencia de cuotas; finanzas puede definir 3, 6 o 12 al aprobar. Cada cliente solo accede a sus propias compras.
- Confirmar contado desde ventas o aprobar crédito desde finanzas; la confirmación descuenta existencias de forma atómica.
- Rechazar una solicitud con motivo o cancelar un pedido pendiente.
- Consultar el plan mensual, registrar abonos o pagos completos y revisar saldos e historial de recibos.
- Declarar un equipo usado para canje; ventas confirma su recepción y genera el expediente RAEE vinculado al pedido.
- Crear/editar productos, activar/desactivar su visibilidad y registrar movimientos de stock con motivo.
- Fabricar una unidad reacondicionada consumiendo piezas reutilizables con evidencia, sin reutilizar una pieza consumida.
- Crear/editar usuarios, habilitar/deshabilitar su acceso y consultar resumen general y auditoría desde administración.
- Buscar productos y piezas, identificar existencias bajas y distinguir decisiones de taller: se reutiliza, se repara, se recicla o disposición segura.
- Crear, buscar, editar y eliminar generadores sin equipos asociados.
- Registrar, buscar, filtrar y editar recepciones antes de su envío al taller.
- Eliminar una recepción sin tratamiento ni evidencias; se pide confirmación.
- Enviar equipos al taller y registrar un diagnóstico con varias piezas.
- Clasificar piezas como reutilizables, reparables, reciclables y no recuperables.
- Consultar el inventario y su relación con el equipo de origen.
- Adjuntar PNG, JPG o PDF de hasta 5 MB, guardado localmente.
- Confirmar destinos por componente y cerrar el expediente al completar todos.
- Consultar el historial y los indicadores calculados desde los datos reales.
- Ver skeletons durante cargas, mensajes de error y confirmaciones al guardar.

## Datos y persistencia

Se usa **SQLite**, un motor de base de datos relacional local. No necesitas instalar PostgreSQL para este prototipo. La base se crea en `backend/data/ecoraee.db`; las evidencias están en `backend/uploads`. Se insertan dos generadores, dos equipos RAEE, seis usuarios y cinco productos ficticios al inicializar. Los datos se conservan al reiniciar. La ampliación crea tablas adicionales y conserva las recepciones anteriores. Para respaldar la demo, detén el backend y copia ambas carpetas juntas.

SQLite proporciona la persistencia de esta versión. Una migración futura a otro motor requerirá un esquema de migración y adaptar el SQL específico de SQLite. La conexión está centralizada para facilitar ese trabajo.

## Reglas importantes

Los estados se recorren así: `RECEPCIONADO → EN_EVALUACION → CLASIFICADO → CERRADO`.

Un equipo puede generar varias piezas con destinos distintos. El diagnóstico y la creación de piezas se guardan en una misma transacción. No se permite repetir diagnóstico, saltar estados, borrar equipos procesados ni borrar generadores relacionados. El cierre requiere destino, responsable y una evidencia en el expediente. Cada cambio relevante genera un evento con fecha UTC.

Los precios, importes y saldos se almacenan como centavos enteros para evitar errores de coma flotante. Al aprobar crédito, las diferencias de redondeo se distribuyen entre las primeras cuotas para que la suma coincida exactamente con el total. Las cuotas vencen cada mes desde la aprobación; se ajusta al último día del mes cuando corresponde.

Los pedidos pendientes **no reservan existencias**. Se verifica el stock nuevamente al confirmar. Si falta un producto, toda la operación hace rollback. No se admiten pagos superiores al saldo ni referencias de recibo duplicadas. Solo las piezas reutilizables, aún sin destino y con evidencia en su expediente, se pueden consumir en un ensamble. Este agrega exactamente una unidad a un producto reacondicionado.

Las contraseñas se guardan con PBKDF2 y salt aleatorio, las sesiones se guardan como hashes y el navegador recibe una cookie HttpOnly con SameSite estricto (duración de ocho horas). Los permisos se validan en el backend. Los responsables de diagnósticos y entregas se toman de la sesión, no de un nombre libre escrito por el usuario. Las evidencias requieren un perfil autorizado, incluso al abrir su URL directamente.

«Clientes y remitentes» reemplaza el nombre de interfaz «Generadores»: es la ficha de quien compra, de quien entrega un equipo usado o de ambos. El nombre técnico de la tabla `clients` se conserva. Ventas también registra que el cliente recibió su compra, distinguiendo lo pendiente de entrega.

El checkout usa una clave por intento para que repetir la misma solicitud no cree otra compra ni descuente stock dos veces. El carrito se conserva en `sessionStorage` de la pestaña mientras el visitante se registra; se limpia al cerrar sesión o completar la compra.

## Validación

Desde la raíz:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v
cd frontend
npm run build
```

Las nueve pruebas de integración verifican RAEE, permisos, aislamiento entre clientes, registro público, checkout sin duplicación, entrega, cuentas desactivadas, cuotas definidas por finanzas, pagos, canjes, ventas, productos y rollback de una venta o ensamble fallidos. Utilizan una base temporal, sin modificar los datos de demostración.

## Límites de esta primera versión

Es un prototipo personal de un solo espacio local, con usuarios ficticios y aprobación manual de créditos sin interés. No procesa cobros bancarios, no evalúa solvencia, no calcula impuestos/intereses/mora y no emite comprobantes fiscales. Los precios son importes finales de demostración. El canje registra la entrega física y su trazabilidad; **no descuenta un valor monetario del pedido**. El almacenamiento y los archivos permanecen en la computadora. No es una versión de producción.

El ensamble representa el consumo de piezas en una unidad, sin recetas ni planificación industrial. Los destinos de residuos se registran como texto y su adecuación debe revisarse por el operador; conviene incorporar después un catálogo de gestores autorizados. No se incluyen recuperación de contraseñas, correo de verificación ni devoluciones/reversos de ventas confirmadas. La entrega a domicilio no calcula costo de transporte. El archivo `.gitignore` excluye base, evidencias, dependencias y entornos.
