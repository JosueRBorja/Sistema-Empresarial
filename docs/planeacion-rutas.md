# Planeación de rutas dirigidas en EcoRAEE

En **Centros y traslados → Planificación de rutas**, cada centro es un vértice y cada conexión de origen a destino es un arco. La duración estimada en minutos es el peso del arco. Los centros pueden representar puntos de entrega, talleres, centros de acopio o destinos de distribución. Para habilitar el regreso, registra el arco inverso con su propia duración.

## Demostración integrada

En **Centros y traslados → Planificación de rutas → Demostración con ubicaciones de Quito**, selecciona un escenario y pulsa **Ejecutar escenario**. La demostración calcula con el mismo algoritmo que la red operativa. Los lugares son referencias públicas y los minutos son datos sintéticos. La pantalla distingue los arcos disponibles de los elegidos y ofrece enlaces a Google Maps para cada tramo.

| Escenario | Arcos determinantes | Resultado |
| --- | --- | --- |
| A → C con escala | A → B (10), B → C (12), A → C (30) | A → B → C, 22 min |
| C → A sin regreso | C no tiene arcos salientes | No hay camino |
| C → A con regreso | Se añade C → A (35) | C → A, 35 min |
| A → C con trayecto directo más rápido | A → C baja a 18, la alternativa pasa por B en 22 | A → C, 18 min |

La simulación no guarda centros, pesos ni reservas. Para practicar con la configuración operativa, usa la siguiente guía en una base de demostración.

## Configurar una red de práctica

1. Inicia el backend y el frontend con los comandos del README. Ingresa como administrador.
2. Crea tres centros de demostración con capacidad 100. Usa estos nombres y guarda las ubicaciones en el planificador. Son referencias públicas de Quito para practicar el uso del mapa.

| Centro | Dirección de referencia |
| --- | --- |
| A · Acopio | Parque La Carolina, Quito, Ecuador |
| B · Taller | Parque El Ejido, Quito, Ecuador |
| C · Distribución | Plaza Grande, Quito, Ecuador |

3. En **Nueva conexión**, registra A → B, B → C y A → C. Usa capacidad 20 equipos al mes para cada arco.
4. En **Duración de la conexión**, asigna 10, 12 y 30 minutos respectivamente. Los tiempos son sintéticos para que el resultado sea reproducible.
5. Busca A → C. Debe aparecer A → B → C con **22 min**, frente a los 30 min del arco directo. Pulsa los enlaces de los dos tramos para abrir indicaciones de conducción en Google Maps.
6. Busca C → A. Debe aparecer el mensaje de ruta inexistente. Registra C → A con 35 minutos y repite. El resultado debe ser C → A con **35 min**.
7. Cambia A → C a 18 minutos. Al repetir la búsqueda, debe elegirse el tramo directo.

Google Maps calcula sus propias indicaciones de calle para cada par de ubicaciones. La estimación interna proviene de los tiempos guardados. Esta integración usa [Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) y funciona sin clave de API. Una dirección ambigua puede resolverse guardando las coordenadas verificadas en Google Maps. Si falta una ubicación se conserva el cálculo y se indica qué tramo carece de información para navegar.

## Relación con los ejercicios de clase

| Concepto | Interpretación en EcoRAEE |
| --- | --- |
| Sucesores y grados, ejercicios 9.18–9.22 | Los sucesores son los destinos que se pueden alcanzar por un arco directo. El grado de salida cuenta conexiones salientes y el grado de entrada cuenta las entrantes. Una fuente tiene grado de entrada cero y un sumidero tiene grado de salida cero. |
| Adyacencia y alcanzabilidad, figura 9-30a | Si el orden es v1, v2, v3, v4, las filas de adyacencia son 0110, 0011, 0001 y 0000. Hay dos recorridos de longitud 2 de v1 a v4 y uno de longitud 3. El grafo es unilateralmente conexo. |
| Matriz ponderada, figura 9-31b | La matriz esperada de costos mínimos se comprueba para los 16 pares. En orden X, Y, S, T, sus filas son (0,7,9,14), (3,0,2,7), (9,6,0,5) y (4,1,3,0). |
| Menos escalas frente a menor costo, ejercicios 9.37–9.38 | Con peso 1 por arco se minimizan los tramos. Con el peso en minutos se minimiza su suma. El ejemplo A → C muestra por qué el resultado puede cambiar. |

La aplicación usa Dijkstra para una consulta origen-destino. Todos los pesos configurables son positivos. La figura 9-31b permite contrastar los resultados con el método de Floyd–Warshall del ejercicio. El análisis existente de flujo máximo mide equipos por mes. El planificador mide minutos estimados y trabaja con centros activos y arcos con duración configurada. Las reservas por mes continúan en la operación de transferencias.

## Pruebas

Desde la raíz, ejecuta `.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -p test_planeacion.py -v`. Incluye la matriz de la figura 9-31b, la direccionalidad de la figura 9-30a y un caso de API con permisos, pesos inválidos, ubicaciones y selección de la ruta más corta.

El planificador calcula una ruta entre dos centros. Para una futura planificación de varias entregas en un solo recorrido habría que definir las paradas obligatorias, la capacidad del vehículo y las ventanas horarias. Para calcular los pesos con tiempos viales de Google, la integración correspondiente es [Routes API](https://developers.google.com/maps/documentation/routes/quick-reference).

## Rutas con tráfico en Quito

La sección **Rutas con tráfico en Quito** usa como origen AWStore en la UIDE, campus matriz Quito. Permite elegir entre CEGAM Manuela Sáenz y CEGAM Eloy Alfaro e incluir el taller de Los Retoños, La Armenia, como parada obligatoria. La dirección del taller es una referencia a la urbanización hasta disponer del acceso exacto. Los CEGAM son puntos municipales externos que reciben electrónicos según [Quito Informa](https://www.quitoinforma.gob.ec/2022/06/17/recicla-tus-residuos-electronicos-y-recarga-de-vida-al-planeta/).

- El enlace de Google Maps abre el itinerario con o sin la parada intermedia y funciona sin clave.
- Para mostrar tiempos dentro de AWStore, habilita **Routes API** con facturación en Google Cloud, restringe la clave a ese servicio y configura la variable de entorno privada **GOOGLE_ROUTES_API_KEY** antes de iniciar el backend local. No la agregues al frontend ni al repositorio.
- El backend consulta la hora de salida actual en modo conducción y solicita optimización con tráfico. Para un trayecto directo elige el menor tiempo entre las alternativas devueltas por Google. Con parada obligatoria usa el recorrido que Google calcula pasando por el taller.
- El planificador de la red operativa y los escenarios de clase mantienen sus pesos propios.
