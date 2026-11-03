# Guion de video · máximo cinco minutos

Distribuyan las intervenciones según los aportes reales. Todos deben explicar brevemente su trabajo; no atribuyan módulos que no realizaron.

| Tiempo orientativo | Demostración |
|---|---|
| 0:00–0:20 | Presentación y terminales de React/FastAPI ejecutándose localmente |
| 0:20–1:00 | Tienda: ver productos sin cuenta, registrarse y solicitar crédito con equipo para canje |
| 1:00–1:45 | Finanzas: aprobar, mostrar cuotas y registrar un abono |
| 1:45–2:25 | Ventas: recibir canje desde el pedido, abrir expediente y enviar al taller |
| 2:25–3:15 | Técnico: diagnosticar motor reutilizable y batería no recuperable; adjuntar evidencia |
| 3:15–4:05 | Inventario: consumir motor en ensamble y confirmar destino de batería; mostrar historial |
| 4:05–4:30 | Recargar y consultar SQLite para mostrar persistencia y descuento de existencias |
| 4:30–4:50 | Intervenciones restantes sobre aportes e integración |
| 4:50–5:00 | Margen para cerrar sin exceder el límite |

Antes de grabar, preparen una foto o acta ficticia (PNG/JPG/PDF de menos de 5 MB) y prueben el recorrido. Usen nombres y documentos sintéticos.

Ensayen los cambios de perfil y repartan las explicaciones mientras ejecutan cada paso para respetar los cinco minutos. El personal entra por Acceso avanzado; las cuentas demo están en README. Para cliente usen Regístrate o Iniciar sesión en la tienda. En una compra de contado se puede demostrar el pago de prueba, sin cobro real. En crédito, finanzas define las cuotas finales antes de aprobar. El ensamble requiere un producto reacondicionado activo y piezas reutilizables aún sin destino; no confirmen el motor por separado antes de consumirlo en fabricación. El canje no aplica descuento monetario en este boceto.

Para mostrar persistencia con SQL desde otra terminal, ejecuten desde la raíz:

```powershell
.\.venv\Scripts\python.exe -c "import sqlite3; db=sqlite3.connect('backend/data/ecoraee.db'); print(db.execute('SELECT code, model, status FROM devices ORDER BY id DESC').fetchall()); db.close()"
```

Puede usarse también un visor de SQLite instalado localmente. Mostrar un resultado de SQL junto con el registro de la interfaz evidencia que el dato está en la base. Reiniciar el backend y volver a consultar demuestra que no depende de la memoria de React.
