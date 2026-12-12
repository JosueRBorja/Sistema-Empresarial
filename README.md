# Sistema Empresarial · EcoRAEE Cloud (AWStore)

Aplicación con React y FastAPI para vender tecnología, gestionar inventario y crédito de demostración y conservar la trazabilidad de equipos recuperados. Usa SQLite en la ejecución local habitual y cuenta con soporte PostgreSQL validado en local. AWStore es un proyecto académico con sede de referencia en la UIDE, campus matriz Quito. La marca y el catálogo son ficticios y los pagos son simulados. El despliegue en AWS está preparado en el repositorio y pendiente de ejecución.

## Vista de la tienda

El inicio público presenta AWStore y explica cómo comprar tecnología, entregar equipos en desuso o acceder al plan canje. Los visitantes pueden abrir la tienda desde esa página y explorar el catálogo sin cuenta. Al iniciar sesión, los clientes entran directamente a la tienda y el personal accede a su área de trabajo.

El diseño aplica la paleta inspirada en la UIDE, iconos descriptivos y una interfaz adaptable a celular y escritorio. La tienda incorpora filtros, fotos, favoritos, un carrito accesible durante el desplazamiento y un dock de navegación móvil. Los paneles operativos usan tarjetas, estados e iconos acordes a cada función. El modo claro u oscuro se elige desde el perfil y se conserva por cuenta en el mismo navegador.

### Página de inicio

![Portada de AWStore con acceso a la tienda y presentación del proyecto](docs/awstore-inicio.jpg)

### Catálogo de productos

![Catálogo de AWStore con categorías, filtros, fotos de productos y carrito](docs/awstore-catalogo.jpg)

### Programa circular

La entrega de un equipo en desuso se solicita de forma independiente desde la tienda. Tras la aprobación de Ventas se registra la recepción. El plan canje se tramita desde una compra y conserva el vínculo con el pedido. El personal puede recibir equipos de forma individual o por lote, registrar un diagnóstico técnico y confirmar el destino de cada componente con evidencia.

![Sección Cómo funciona con la opción Entregar un equipo y los pasos de solicitud, entrega y seguimiento](docs/awstore-entrega-equipos.jpg)

## Arquitectura

### Entorno local

```mermaid
flowchart LR
    Browser["Navegador"] --> Web["Tienda y panel en React"]
    Web -->|"/api mediante Vite"| API["API REST en FastAPI"]
    API --> DB[("SQLite")]
    API --> Files["Fotos y evidencias en archivos locales"]
```

### Arquitectura objetivo en AWS

```mermaid
flowchart LR
    Browser["Navegador"] -->|"HTTPS"| CF["CloudFront y WAF"]
    CF -->|"React"| Site["S3 privado para la web"]
    CF -->|"/api/* y /uploads/*"| ALB["ALB interno"]
    ALB --> API["FastAPI en EC2 Auto Scaling"]
    API -->|"TLS"| DB[("RDS PostgreSQL Multi-AZ")]
    API --> Media["S3 privado para fotos y evidencias"]
    API -->|"HTTPS por NAT"| Routes["Google Routes"]
    API --> CW["CloudWatch y SNS"]
    Trail["CloudTrail"] --> Audit["S3 privado para auditoría"]
```

La infraestructura preparada incluye una VPC de dos zonas, subredes privadas, reglas de red, políticas IAM y flujos manuales de GitHub Actions con OIDC. CloudTrail tiene un bucket de auditoría propio, separado del almacenamiento de la aplicación. Consulta la [guía de despliegue](infrastructure/despliegue-defensa.md), el [diseño y presupuesto](docs/arquitectura-aws-estimacion.md) y la [arquitectura del proyecto](docs/arquitectura.md).

## Ejecutar en Visual Studio Code (Windows)

Requisitos: Python 3.11+ y Node.js 20.19+ o 22.12+. Abre esta carpeta en VS Code. Si tu terminal ya termina en `Sistema-Empresarial`, no vuelvas a ejecutar `cd Sistema-Empresarial`.

Detén los servidores anteriores con Ctrl+C. Desde la raíz del repositorio, instala o actualiza dependencias:

```powershell
.\preparar.bat
```

Espera el mensaje «Preparacion completa» y pulsa una tecla. En esa terminal:

```powershell
.\iniciar-backend.bat
```

En otra terminal abierta en la misma carpeta:

```powershell
.\iniciar-frontend.bat
```

Tienda: http://127.0.0.1:5173 · API: http://127.0.0.1:8000/docs.

Alternativa manual sin activar el entorno:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-lock.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

## Inicio de sesión único

El mismo formulario admite todas las cuentas. Tras verificar el correo y la contraseña, el servidor obtiene el rol y abre el área correspondiente. El registro público crea cuentas de cliente. Desde **Usuarios y accesos**, el administrador puede gestionar cuentas y asignarlas a una organización. La afiliación a una organización es opcional e independiente de los permisos del rol.

Se conservan los correos demo originales para que el cambio de marca no invalide cuentas ni relaciones. Contraseña local de las siguientes cuentas: `Demo12345!`.

| Rol | Correo |
|---|---|
| Administrador | admin@ecoraee.local |
| Cliente | cliente@ecoraee.local |
| Ventas | ventas@ecoraee.local |
| Técnico | tecnico@ecoraee.local |
| Inventario | inventario@ecoraee.local |
| Finanzas | finanzas@ecoraee.local |

## Qué probar

- **Inicio y tienda.** Recorre «Acerca de nosotros» y «Cómo funciona». Abre el catálogo sin iniciar sesión, filtra por categoría y condición, guarda favoritos y comprueba el carrito en celular.
- **Compra y crédito.** Agrega productos, elige retiro o entrega y revisa el pedido. El checkout valida el teléfono, admite prefijos internacionales y ofrece una confirmación interactiva para las compras de contado de demostración. Finanzas revisa las solicitudes de crédito y registra abonos.
- **Productos y bodega.** Crea o edita productos, fotos y características. Registra movimientos de stock y ensambles con piezas reutilizables.
- **Perfil y organizaciones.** Cambia la foto y el tema visual desde el perfil. Como administrador, crea una organización y asígnala a una cuenta desde **Usuarios y accesos**.
- **Entrega y plan canje.** Registra una solicitud de entrega de un equipo y consulta su estado. Comprueba por separado el canje vinculado a una compra. Los reintentos conservan la misma solicitud procesada.
- **Trazabilidad de Fase 4.** Recibe un equipo individual o por lote, envíalo a evaluación y adjunta evidencia. En **Centros y traslados**, reserva la transferencia de un equipo clasificado y confirma su recepción en el destino. En **Trazabilidad**, revisa los estados **En traslado** y **En tratamiento**. El expediente se cierra cuando todos los componentes tienen un destino confirmado y existe evidencia.
- **Capacidad de la red.** Selecciona origen, sumidero y mes. Calcula flujo máximo y corte mínimo, revisa los resultados por arista y compara escenarios guardados.
- **Planificación de rutas.** Compara trayectos del grafo dirigido por duración. Ejecuta los cuatro escenarios didácticos desde **Centros y traslados → Planificación de rutas**. En **Rutas con tráfico en Quito**, usa la UIDE como origen, elige un punto municipal de reciclaje y añade, si corresponde, la parada del taller en Los Retoños, La Armenia. Los enlaces a Google Maps funcionan sin clave. Para mostrar el tráfico estimado dentro de AWStore, configura `GOOGLE_ROUTES_API_KEY` en el backend. [Guía de rutas](docs/planeacion-rutas.md)

Fotos PNG/JPG/WebP de hasta 5 MB y 16 megapíxeles. El servidor normaliza el contenido a JPEG y elimina metadatos. Sin foto se muestra una ilustración tecnológica o avatar. Las evidencias RAEE se adjuntan por separado; una foto comercial no sustituye la evidencia de cierre.

## Cómo seguir el código

| Flujo | Archivos para empezar | Qué ocurre |
| --- | --- | --- |
| Compra de contado | [Tienda](frontend/src/paginas/Tienda.jsx), [rutas comerciales](backend/app/rutas_negocio.py) y [reglas comerciales](backend/app/servicios_negocio.py) | El checkout crea y confirma el pedido, descuenta existencias y guarda la referencia de demostración. Una clave por intento evita duplicados. |
| Crédito y cuotas | [Pantalla de ventas y finanzas](frontend/src/paginas/VentasFinanzas.jsx) y [reglas comerciales](backend/app/servicios_negocio.py) | Finanzas decide la solicitud y el plazo. Al aprobar, la API confirma el pedido y genera las cuotas. Los abonos se registran sobre una cuota. |
| Canje y trazabilidad | [Rutas comerciales](backend/app/rutas_negocio.py), [rutas RAEE](backend/app/rutas.py) y [reglas de trazabilidad](backend/app/servicios.py) | Ventas recibe el equipo vinculado al pedido. El taller registra el diagnóstico y las piezas, y el expediente conserva el historial y los destinos. |
| Acceso del personal | [Seguridad](backend/app/seguridad.py) y [esquema comercial](database/negocio.sql) | La API comprueba la sesión y el rol antes de ejecutar las operaciones de cada departamento. |
| Trazabilidad de Fase 4 | [Migraciones de trazabilidad](backend/app/fase4.py), [organizaciones y estados](backend/app/fase4_flujo.py) y [red circular](backend/app/logistica.py) | La API vincula recepciones y responsables, registra cambios de estado y guarda los resultados de flujo por arista. |
| Planificación y Google Maps | [Planificador](frontend/src/componentes/organismos/PlanificadorRutas.jsx), [grafo dirigido](backend/app/planeacion.py) y [rutas de Quito](backend/app/google_rutas.py) | Dijkstra calcula la duración mínima con los pesos operativos. Google Routes devuelve tiempos con tráfico para el itinerario de Quito cuando hay una clave configurada. |

Con el backend iniciado, abre [Swagger UI](http://127.0.0.1:8000/docs) para consultar los parámetros y las respuestas de la API. Para revisar cómo se verifican estos recorridos, empieza con [las pruebas de integración](backend/tests).


## Datos existentes y migraciones

La marca comercial no determina los nombres de tablas. Se conservan PK, FK, cuentas, pedidos, stock y precios existentes. La primera migración de una base anterior crea `ecoraee.before-awstore.db` antes de modificar el esquema. Solo las muestras originales reconocibles cambian de nombre/categoría; los nuevos productos demo se agregan una vez. No se borran registros propios.

Las migraciones 7 y 8 de Fase 4 incorporan recepciones, historial de estados, organizaciones y resultados por arista. Se comprobó su aplicación en SQLite y PostgreSQL local con datos de prueba. La base conserva los expedientes anteriores y distingue su estado al migrar de las transiciones posteriores. [Integración de Fase 4](docs/integracion-bd-fase4.md)

Persistencia local en `backend/data/ecoraee.db`, `backend/uploads` y `backend/media`. Respalda los tres elementos juntos y mantenlos fuera de Git. En AWS, la configuración preparada usa RDS para los datos y S3 privado para fotos y evidencias. [Datos y seguridad](docs/datos-y-seguridad.md) · [Script de respaldo](scripts/respaldo.py)

## Validación reproducible

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v
.\.venv\Scripts\python.exe -m scripts.validar_modelo
.\.venv\Scripts\python.exe -m scripts.validar_sql
.\.venv\Scripts\python.exe -m scripts.validar_local
.\.venv\Scripts\python.exe -m scripts.documentar_datos
```

Dentro de `frontend`: `npm.cmd run build`. Los tests y scripts de medición usan almacenamiento sintético independiente. La medición ASGI no equivale a una prueba de red ni de AWS. Los resultados están en `evidence/`.

## Preparar el despliegue en AWS

Desde la raíz, con las dependencias del frontend instaladas:

```powershell
.\infrastructure\desplegar-aws.ps1 -UseInstalledDependencies
```

Este comando compila React y empaqueta FastAPI en local. Para aprovisionar el entorno se requiere ejecutar el script con `-Apply`, un perfil AWS autorizado y la IPv4 operativa en formato `/32`. La guía detalla los valores opcionales, los flujos de publicación y cómo comprobar CloudTrail, CloudWatch y la conectividad con RDS después del despliegue. [Guía de despliegue](infrastructure/despliegue-defensa.md)

## Documentación

- `docs/cumplimiento.md`: estado y evidencia por requisito, con pendientes explícitos.
- `docs/arquitectura.md` y `docs/proceso.bpmn`: contexto, AS-IS/TO-BE, procesos, brechas y gobierno propuesto.
- `docs/datos-y-seguridad.md`, `docs/diccionario.md` y `database/relaciones.mmd`: datos, reglas y seguridad.
- [Red de ejemplo](math/manual-network.json) y [resultados de capacidad](evidence/math-scenarios.json): datos sintéticos, flujo máximo y corte mínimo.
- `innovation/analisis.md` y `innovation/pitch-en.md`: intervención responsable y guion en inglés.
- [Fase 4](docs/integracion-bd-fase4.md) y [rutas de Quito](docs/planeacion-rutas.md): migraciones, trazabilidad, pruebas y demostraciones.
- [Arquitectura y presupuesto AWS en PDF](docs/AWStore-arquitectura-y-presupuesto-AWS.pdf) y [CSV exportado de AWS Pricing Calculator](docs/estimacion-aws-calculator.csv).

## Alcance actual

La aplicación está verificada en local con datos ficticios. Las plantillas de despliegue y los flujos de publicación están preparados. Queda por validar en AWS la operación con RDS, la entrega de logs de CloudTrail a S3, la conectividad, las alarmas y el acceso por rol. La entrega académica también mantiene pendientes las pruebas participativas de usabilidad e impacto. Las credenciales de demostración son para uso local.
