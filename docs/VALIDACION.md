# Validación de la primera versión

## Comprobaciones ejecutadas

- `python -m unittest discover -s backend/tests -v`: nueve pruebas de integración aprobadas. Cubren RAEE, permisos, registro público, aislamiento entre clientes, crédito, cuotas definidas por finanzas, checkout repetido, entrega, edición/desactivación de usuarios, venta de contado, catálogo, canjes, ensamble y rollback.
- `npm run build`: compilación React/Vite completada.
- SQLite `PRAGMA integrity_check`: `ok`.
- SQLite `PRAGMA foreign_key_check`: sin violaciones de claves foráneas.
- Navegador local: recepción creada desde React, envío al taller, diagnóstico con dos componentes y consulta de esas piezas en inventario.
- Persistencia: registro recuperado después de una recarga de la interfaz y verificado desde una conexión SQL independiente.

Las pruebas automatizadas usan archivos temporales. La comprobación visual dejó en la base de demostración un “Carrito de prueba de interfaz”, clasificado con motor reutilizable y batería reciclable; sus destinos siguen pendientes para poder practicar el cierre.

También se verificó en navegador el acceso cliente, creación de pedido a crédito, acceso de finanzas, aprobación, generación del plan mensual y registro de un abono. Desde ventas se recibió el canje del pedido, se abrió su expediente vinculado y se envió al taller. El rechazo de acceso por rol y el aislamiento entre clientes se comprueban en las pruebas de API. Las pruebas verifican que una venta sin existencias suficientes y un ensamble con una pieza no recuperable no dejen cambios parciales.

La revisión manual dejó un pedido de demostración de USD 185, aprobado en tres cuotas, con un abono de USD 10 (saldo USD 175). Se descontó una unidad del producto reacondicionado y se recibió un carrito usado para canje, pendiente de diagnóstico. Son registros sintéticos persistentes para explorar la integración.

No se han realizado pruebas de carga, de concurrencia multiusuario simultánea, de accesibilidad exhaustivas ni de despliegue. El cierre RAEE con evidencia se verificó en las pruebas de integración de la API.

En la revisión de la tienda se agregó un producto como visitante, se abrió el registro y se creó una cuenta sintética desde la interfaz. El carrito se conservó. Se confirmó una compra con pago de prueba y se verificó la reducción de una unidad en el catálogo. También se revisaron el resumen de administración, el editor de perfiles, la búsqueda de inventario y la guía de clasificación del taller. La cuenta y compra de esta revisión se conservaron como datos de demostración.
