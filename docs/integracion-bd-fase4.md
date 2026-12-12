# Integración de la base aprobada de Fase 4

La entrega del Grupo 4 usa SQL Server. AWStore integra el modelo mediante las migraciones 7 y 8 al arrancar la API, en SQLite o en un PostgreSQL de AWStore previamente inicializado. Las 30 tablas y los once scripts de la entrega original siguen siendo evidencia del laboratorio de SQL Server.

| Entrega aprobada | Implementación en AWStore | Dónde se comprueba |
| --- | --- | --- |
| Organizaciones y usuarios | El catálogo organizations registra nombre y documento único. users.organization_id permite asignar una organización sin modificar el rol de la cuenta. | Usuarios y accesos → Nueva organización → Nueva cuenta o Editar cuenta |
| Traslado y tratamiento | La reserva de un equipo clasificado registra En traslado. La confirmación hacia reciclaje o disposición inicia En tratamiento. La cancelación recupera el estado anterior. | Centros y traslados y detalle de Trazabilidad |
| Recepción y lote | La tabla receipts enlaza cada equipo nuevo con el centro de recepción, operador, lote y canal. El lote mantiene su vínculo con la solicitud y el canje con el pedido. | Trazabilidad, detalle del equipo |
| Historial y auditoría del estado | Triggers de base registran INSERT y cambios efectivos de estado, incluso si la operación llega por SQL. La API atribuye las operaciones que realiza a la cuenta autenticada en la misma transacción. | Trazabilidad, sección Estados registrados en la base de datos |
| Técnico relacionado con el diagnóstico | evaluations.technician_id referencia al usuario que ejecuta el diagnóstico. El nombre existente se conserva como texto histórico. | Detalle del equipo, evaluación |
| Inventario actual y pendientes | Las vistas vw_device_current, vw_inventory_center_status y vw_pending_evaluation consultan equipos, centros y diagnósticos operativos. | Consultas SQL de la defensa |
| Tratamiento por componente | vw_component_treatments presenta el destino, tipo y fecha de cada pieza cerrada. La vista deriva de los registros vigentes de componentes. | Detalle de componentes y consulta SQL |
| Resultados por arista | flow_results guarda las unidades por arista para cada ejecución y complementa la instantánea de flow_runs. | Centros y traslados, análisis de capacidad y consulta SQL |

Los expedientes anteriores conservan su historial descriptivo. La nueva bitácora distingue el estado observado al migrar de las transiciones registradas después. Un responsable inexistente en el dato histórico queda sin asignar. Para recepciones antiguas, el centro se toma del lote si consta allí. La migración conserva pedidos, pagos, cuentas, evidencias y rutas.

## Demostración

1. En la aplicación local, registra un equipo nuevo o recibe un lote. Anota el código del equipo.
2. Abre Trazabilidad y ese expediente. Debe figurar su canal de recepción y un único estado inicial.
3. Envía el equipo a taller y registra un diagnóstico. Adjunta evidencia y confirma los destinos de los componentes. Abre **Estados registrados en la base de datos** para ver el historial y los responsables.
4. En **Centros y traslados**, ejecuta un análisis de capacidad. La respuesta incluye el identificador de ejecución y los flujos por arista se pueden contrastar en SQL.

~~~sql
SELECT device_id, center_id, received_by, batch_id, channel
FROM receipts ORDER BY device_id DESC;

SELECT device_id, old_status, new_status, responsible_id, origin
FROM device_state_history ORDER BY id DESC;

SELECT scenario_id, edge_id, units
FROM flow_results ORDER BY scenario_id DESC, edge_id;
~~~

## Flujo para la defensa

- Como administrador, crea una organización y asígnala a una cuenta. Los usuarios anteriores mantienen su acceso y quedan sin organización hasta que se asigne una.
- Evalúa un equipo y reserva su transferencia a un centro de reciclaje. Mientras espera confirmación aparece **En traslado**. Si se cancela, el equipo conserva su centro de origen y recupera su estado anterior.
- Adjunta evidencia y confirma la recepción en el centro de reciclaje o disposición. El expediente pasa a **En tratamiento**. También se puede iniciar el tratamiento desde **Trazabilidad** si ya está clasificado y no tiene una reserva activa.
- El cierre requiere todos los componentes con destino y evidencia. Un envío al taller para diagnóstico sigue siendo posible antes de clasificar. Esa recepción temprana conserva el estado de diagnóstico del expediente, aunque tenga una transferencia administrativa.
- Los registros de laboratorio 6, 10 y 11 de SQL Server permanecen en el entregable académico. Esta integración no carga el conjunto sintético de 5 030 equipos en AWStore.

## Evidencia de migración

En PostgreSQL 16.16 se inicializó una base sintética separada y se ejecutaron dos arranques de la API. Se compararon las filas en las columnas originales de 33 tablas preexistentes. Los resultados coincidieron en ambos arranques y la versión final fue 8. En el mismo motor se ejecutaron pruebas de organización, permisos, historial, rollback, análisis por arista y traslado con cancelación, confirmación y cierre. Esta prueba corresponde a PostgreSQL local. RDS y las mediciones de rendimiento de SQL Server tienen sus propias evidencias.

La verificación final pasó 33 pruebas en SQLite y 11 pruebas en PostgreSQL, incluidas compra, pagos, catálogo, canje y entrega. Para mantener la compatibilidad se corrigió la preparación del catálogo en PostgreSQL y se registró el manejador de restricciones antes de iniciar la API.
