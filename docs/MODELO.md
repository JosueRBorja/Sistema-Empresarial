# Modelo local y decisiones

## Entidades

| Tabla | Propósito | Relación principal |
|---|---|---|
| clients | Generadores de equipos | Un generador tiene varios equipos |
| devices | Recepciones con código único | Pertenece a un generador |
| evaluations | Diagnóstico técnico | Un diagnóstico por equipo |
| components | Piezas y clasificación individual | Varias por equipo |
| events | Historial cronológico | Varios eventos por equipo |
| evidence | Referencias a archivos locales | Varias por equipo |
| settings | Control de inicialización | Evita repetir datos de prueba |
| users / sessions | Cuentas y sesiones de acceso | El cliente se asocia a un generador |
| products | Catálogo y existencias | Se referencia en ventas y movimientos |
| orders / order_items | Pedido y líneas con precio histórico | Cliente, usuario y productos |
| order_tradeins | Vínculo de canje físico | Un pedido tiene como máximo un equipo recibido |
| installments / payments | Plan y abonos de crédito | Cuotas por pedido; pagos por cuota |
| stock_movements | Entradas y salidas | Producto, usuario y pedido opcional |
| assemblies / component_consumptions | Unidad fabricada y piezas usadas | Cada componente se consume como máximo una vez |
| business_events | Auditoría comercial | Usuario, acción, detalle y fecha |
| checkout_requests | Protección de reintentos de compra | Una clave de intento por usuario apunta a una compra |
| cash_receipts | Referencia de pago simulado | Un recibo de demostración por compra |

El archivo SQL contiene las claves foráneas, restricciones CHECK e índices. Los archivos no se guardan dentro de la base: se almacena un nombre generado por el servidor. Las fechas se guardan en UTC y se muestran en la zona horaria del navegador.

## Separación de responsabilidades

Un formulario React recoge datos y muestra errores. `api.js` realiza la solicitud al backend. FastAPI valida la entrada con `validaciones.py`. `rutas.py` conecta la solicitud con la base; las operaciones con reglas de estados se delegan a `servicios.py`. `base_datos.py` confirma los cambios cuando todo sale bien y hace rollback si una operación falla.

Se evita una capa de repositorios genérica para mantener el código corto y fácil de seguir. La API es la responsable final de validar, incluso cuando la interfaz ya validó.

## API principal

| Método y ruta | Acción |
|---|---|
| GET/POST `/api/clients` | Listar / crear generadores |
| PUT/DELETE `/api/clients/{id}` | Editar / eliminar generador |
| GET/POST `/api/devices` | Listar / recibir equipos |
| GET/PUT/DELETE `/api/devices/{id}` | Expediente / edición / eliminación |
| POST `/api/devices/{id}/workshop` | Trasladar al taller |
| POST `/api/devices/{id}/evaluation` | Registrar diagnóstico y piezas |
| POST `/api/devices/{id}/evidence` | Adjuntar archivo binario local |
| GET `/api/components` | Consultar inventario |
| POST `/api/componentes/{id}/close` | Confirmar destino de una pieza |

La ampliación comercial se encuentra en `database/negocio.sql`. Se aplica al iniciar sin borrar el esquema ni los datos anteriores. El esquema se amplió según las relaciones reales del proceso, en lugar de limitarse a un número fijo de tablas.

## API comercial

| Método y ruta | Acción |
|---|---|
| POST `/api/auth/login`, GET `/api/auth/me`, POST `/api/auth/logout` | Acceso y sesión |
| GET/POST `/api/products`, PUT `/api/products/{id}` | Catálogo y mantenimiento |
| POST `/api/products/{id}/stock` | Movimiento de existencias |
| POST `/api/products/{id}/toggle` | Activar/desactivar catálogo |
| GET `/api/stock-movements` | Historial de entradas y salidas |
| GET/POST `/api/orders`, GET `/api/orders/{id}` | Pedidos y detalle |
| POST `/api/orders/{id}/decision` | Aprobación o rechazo según departamento |
| POST `/api/orders/{id}/cancel` | Cancelar pendiente |
| POST `/api/orders/{id}/receive-tradein` | Registrar recepción de equipo usado |
| POST `/api/installments/{id}/payments` | Registrar abono con referencia única |
| POST `/api/assemblies` | Consumir piezas y sumar una unidad reacondicionada |
| GET/POST `/api/users` | Administración de cuentas |
| GET `/api/business-events` | Auditoría comercial |

`validaciones_negocio.py` valida entradas; `rutas_negocio.py` recibe solicitudes y exige perfiles; `servicios_negocio.py` contiene las reglas de pedidos, inventario, cuotas y pagos. Las escrituras que compiten por stock usan una transacción SQLite `BEGIN IMMEDIATE`: si cualquier paso falla, se revierte la operación completa.

La migración aditiva en `base_datos.py` incorpora el estado activo de usuarios y los datos de entrega de compras existentes. No borra tablas ni registros. `/api/catalog` es público; `/api/auth/register` crea únicamente clientes. `/api/checkout` finaliza una compra de prueba o envía crédito a revisión. Finanzas puede definir el número final de cuotas al aprobar y ventas registra la entrega con `/api/orders/{id}/deliver`.
