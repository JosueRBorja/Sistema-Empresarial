# Revisión de experiencia por área

## Cliente

La tienda es la entrada pública. Tiene detalles de producto, categorías, condición, búsqueda, orden por precio y carrito. El visitante se registra con nombre/correo/contraseña o entra con su cuenta. El carrito sobrevive al cambio de pantalla. No se utiliza un menú de departamentos para los clientes.

Al comprar se elige retiro o entrega y se indica un teléfono. El pago inmediato es una confirmación de demostración, sin datos bancarios, y produce una compra confirmada con referencia. El crédito se envía a finanzas. «Mis compras» es un botón opcional de la cuenta para consultar estado, cuotas y saldos; no obliga al cliente a gestionar una pantalla administrativa de pedidos.

## Ventas

«Clientes y remitentes» es la ficha común de compradores y personas que entregan equipos usados. Ventas puede buscar compras, filtrar entregas pendientes, registrar la entrega física y recibir un canje desde una compra confirmada. El canje crea su expediente RAEE; se envía al taller desde allí.

## Taller

La evaluación pide una decisión explícita para cada pieza, sin marcar automáticamente que es reutilizable. Las opciones se explican con lenguaje de acción: se reutiliza, se repara, se recicla o disposición segura. Se conserva el vínculo del componente con su equipo, diagnóstico y evidencias.

## Inventario

Productos muestra unidades, existencias bajas, valor a precio de venta y piezas reutilizables pendientes. Permite buscar por nombre/SKU y filtrar activos, desactivados o existencias bajas. Las piezas tienen su propio inventario con clasificación, búsqueda y filtro de destino pendiente/confirmado. Ensamblar consume piezas y agrega una unidad reacondicionada.

## Finanzas

El área revisa solicitudes, aprueba/rechaza con motivo, define 3/6/12 cuotas, previsualiza el monto mensual y consulta el plan exacto generado. En créditos aprobados registra pagos parciales/completos con referencia y consulta saldo. La suma de cuotas coincide con el total en centavos.

## Administración

El inicio muestra ventas confirmadas, deuda, créditos pendientes, existencias y accesos directos a departamentos. Usuarios permite crear cuentas del personal, editar perfil/datos y activar/desactivar con confirmación. Se conserva la auditoría de cambios y se invalidan las sesiones afectadas.

## Comprobación

Se ejecutaron nueve pruebas de integración y la compilación de React. Las pruebas cubren especialmente el registro sin escalamiento de privilegios, el checkout atómico y repetido, cuotas modificadas por finanzas, entrega y revocación de sesiones de usuarios desactivados.
