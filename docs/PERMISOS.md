# Perfiles y permisos locales

La cookie de sesión identifica al usuario; el backend devuelve 401 si no hay sesión y 403 si el perfil no tiene permiso. Ocultar el menú es una ayuda de interfaz, no el control de seguridad principal.

| Operación | Perfiles habilitados además de administrador |
|---|---|
| Ver catálogo público `/api/catalog` | Visitantes sin sesión |
| Registrarse `/api/auth/register` | Visitantes; crea únicamente una cuenta cliente |
| Consultar catálogo activo | Todos |
| Ver pedidos | Ventas, finanzas; cliente solo los de su generador |
| Crear pedido | Cliente para sí mismo; ventas selecciona un cliente |
| Confirmar compra con pago de prueba `/api/checkout` | Solo cliente; sin cobro real y con control de duplicación |
| Registrar entrega de compra confirmada | Ventas |
| Cancelar pendiente | Cliente propietario, ventas |
| Confirmar contado | Ventas |
| Aprobar o rechazar crédito | Finanzas |
| Registrar pagos de cuotas | Finanzas |
| Recibir canje de venta confirmada | Ventas |
| Consultar/editar generadores | Ventas; finanzas solo consulta |
| Crear/editar recepción y enviar al taller | Ventas |
| Consultar equipos, piezas e historial | Ventas, técnico, inventario |
| Registrar diagnóstico | Técnico |
| Confirmar destino de componente | Inventario |
| Subir/leer evidencias | Ventas, técnico, inventario |
| Crear/editar productos y movimientos | Inventario |
| Consumir piezas en ensamble | Inventario |
| Crear/editar/desactivar usuarios y consultar auditoría/resumen | Solo administrador |

Las cuentas cliente se vinculan a una entidad `clients`. Varias cuentas asociadas al mismo generador comparten sus pedidos. Un usuario cliente no puede elegir el identificador de otro generador al hacer una solicitud: el servidor usa el de su propia sesión. Ante una consulta de pedido ajeno se responde 404.

En finanzas la interfaz se concentra en créditos. La API permite consultar pedidos comerciales, pero únicamente finanzas o administración pueden aprobar un crédito; ventas solo resuelve contado.

Las cuentas públicas de demostración son para esta práctica local. La aplicación escucha únicamente en `127.0.0.1` y no utiliza servicios externos.

El acceso normal de la tienda admite cuentas cliente. El acceso avanzado admite personal con credenciales asignadas. La separación se valida también en `/api/auth/login` mediante el portal solicitado. No se permite autorregistro de empleados ni elegir un rol al registrarse. Desactivar o editar una cuenta revoca sus sesiones. Administración no puede modificar su propia cuenta desde gestión de usuarios y se protege la existencia de al menos un administrador activo.
