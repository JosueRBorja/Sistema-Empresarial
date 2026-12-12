"""Configuración y consulta de rutas entre centros activos."""
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field

from .base_datos import connection
from .logistica import operator, require_row
from .google_rutas import Destination, places, traffic_route
from .escenarios_rutas import demo_route
from .planeacion import describe_route
from .seguridad import require_roles
from .validaciones import Input

router = APIRouter(prefix='/api/network', tags=['Planeación de rutas'])


class LocationInput(Input):
    location: str = Field(min_length=3, max_length=150)


class WeightInput(Input):
    minutes: int = Field(ge=1, le=10080, strict=True)


@router.put('/locations/{center_id}')
def set_location(center_id: int, data: LocationInput, user=Depends(require_roles())):
    with connection() as db:
        require_row(db, 'centers', center_id)
        db.execute("""INSERT INTO routing_locations(center_id, location) VALUES (?,?)
            ON CONFLICT(center_id) DO UPDATE SET location=excluded.location""",
                   (center_id, data.location))
    return {'location': data.location}


@router.put('/weights/{edge_id}')
def set_weight(edge_id: int, data: WeightInput, user=Depends(require_roles())):
    with connection() as db:
        require_row(db, 'network_edges', edge_id)
        db.execute("""INSERT INTO routing_weights(edge_id, minutes) VALUES (?,?)
            ON CONFLICT(edge_id) DO UPDATE SET minutes=excluded.minutes""",
                   (edge_id, data.minutes))
    return {'minutes': data.minutes}


@router.get('/route-demo')
def plan_demo(scenario: Literal['via-taller', 'sin-regreso', 'con-regreso', 'via-directa'],
              user=Depends(operator)):
    return demo_route(scenario)


@router.get('/route')
def plan_route(source_id: int, target_id: int, user=Depends(operator)):
    with connection() as db:
        centers = {row['id']: dict(row) for row in db.execute("""
            SELECT c.id, c.name, l.location FROM centers c
            LEFT JOIN routing_locations l ON l.center_id=c.id WHERE c.active=1""")}
        edges = [dict(row) for row in db.execute("""
            SELECT e.source_id, e.target_id, w.minutes
            FROM network_edges e JOIN routing_weights w ON w.edge_id=e.id
            JOIN centers s ON s.id=e.source_id AND s.active=1
            JOIN centers t ON t.id=e.target_id AND t.active=1""")]
    if source_id == target_id or source_id not in centers or target_id not in centers:
        raise HTTPException(422, 'Selecciona dos centros activos diferentes.')
    route = describe_route(source_id, target_id, edges, centers)
    if route is None:
        raise HTTPException(404, 'No hay una ruta dirigida con tiempos configurados.')
    return route


@router.get('/quito-places')
def quito_places(user=Depends(operator)):
    return places()


@router.get('/quito-route')
def quito_route(destination: Destination, via_workshop: bool = False, user=Depends(operator)):
    return traffic_route(destination, via_workshop)
