"""Rutas viales para la sede académica y los puntos municipales de Quito."""
import json
import os
import re
from typing import Literal
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from fastapi import HTTPException

Destination = Literal['manuela-saenz', 'eloy-alfaro']
BASE = {'id': 'uide', 'name': 'AWStore · UIDE campus matriz', 'location': 'Universidad Internacional del Ecuador Campus Matriz, Av. Simón Bolívar y Jorge Fernández, Quito, Ecuador'}
WORKSHOP = {'id': 'los-retonos', 'name': 'Taller · Los Retoños', 'location': 'Urbanización Los Retoños, La Armenia, Quito, Ecuador'}
DESTINATIONS = {
    'manuela-saenz': {'id': 'manuela-saenz', 'name': 'CEGAM Manuela Sáenz', 'location': 'CEGAM Manuela Sáenz, Av. 24 de Mayo y Pichincha, Quito, Ecuador'},
    'eloy-alfaro': {'id': 'eloy-alfaro', 'name': 'CEGAM Eloy Alfaro', 'location': 'CEGAM Eloy Alfaro, Amancay OE7-71 y Cuarta Transversal, barrio La Santiago, Quito, Ecuador'},
}


def places():
    return {'base': BASE, 'workshop': WORKSHOP, 'destinations': list(DESTINATIONS.values())}


def duration_seconds(value):
    if not isinstance(value, str) or not re.fullmatch(r'\d+(?:\.\d+)?s', value):
        raise HTTPException(502, 'Google Maps devolvió una duración no válida.')
    return float(value[:-1])


def traffic_route(destination: Destination, via_workshop: bool):
    key = os.getenv('GOOGLE_ROUTES_API_KEY', '').strip()
    if not key:
        raise HTTPException(503, 'Falta configurar Google Routes en el servidor. Puedes abrir el itinerario directamente en Google Maps.')
    stops = [BASE, WORKSHOP, DESTINATIONS[destination]] if via_workshop else [BASE, DESTINATIONS[destination]]
    payload = {
        'origin': {'address': stops[0]['location']},
        'destination': {'address': stops[-1]['location']},
        'travelMode': 'DRIVE',
        'routingPreference': 'TRAFFIC_AWARE_OPTIMAL',
        'computeAlternativeRoutes': not via_workshop,
        'regionCode': 'ec',
    }
    if via_workshop:
        payload['intermediates'] = [{'address': WORKSHOP['location']}]
    request = Request(
        'https://routes.googleapis.com/directions/v2:computeRoutes',
        method='POST',
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'X-Goog-Api-Key': key,
                 'X-Goog-FieldMask': 'routes.duration,routes.legs.duration,fallbackInfo'},
    )
    try:
        with urlopen(request, timeout=15) as response:
            result = json.load(response)
    except HTTPError as error:
        raise HTTPException(502, f'Google Routes rechazó la consulta (HTTP {error.code}).') from None
    except (URLError, TimeoutError, ValueError):
        raise HTTPException(502, 'No se pudo obtener una respuesta válida de Google Routes.') from None
    if result.get('fallbackInfo'):
        raise HTTPException(502, 'Google Maps no pudo calcular la ruta con la preferencia de tráfico solicitada.')
    routes = result.get('routes', [])
    if not routes:
        raise HTTPException(404, 'Google Maps no encontró una ruta para ese itinerario.')
    best = min(routes, key=lambda route: duration_seconds(route.get('duration')))
    legs = best.get('legs', [])
    if len(legs) != len(stops) - 1:
        raise HTTPException(502, 'Google Maps devolvió un itinerario incompleto.')
    return {
        'minutes': round(duration_seconds(best['duration']) / 60, 1),
        'stops': stops,
        'legs': [{'minutes': round(duration_seconds(leg.get('duration')) / 60, 1)} for leg in legs],
    }
