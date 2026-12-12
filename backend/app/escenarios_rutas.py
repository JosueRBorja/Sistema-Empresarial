"""Escenarios sintéticos de Quito para practicar caminos dirigidos."""
from .planeacion import describe_route

CENTERS = {
    1: {'id': 1, 'name': 'A · Acopio', 'location': 'Parque La Carolina, Quito, Ecuador'},
    2: {'id': 2, 'name': 'B · Taller', 'location': 'Parque El Ejido, Quito, Ecuador'},
    3: {'id': 3, 'name': 'C · Distribución', 'location': 'Plaza Grande, Quito, Ecuador'},
}

SCENARIOS = {
    'via-taller': (1, 3, 30, None),
    'sin-regreso': (3, 1, 30, None),
    'con-regreso': (3, 1, 30, 35),
    'via-directa': (1, 3, 18, None),
}


def demo_route(scenario):
    source, target, direct, reverse = SCENARIOS[scenario]
    arcs = [(1, 2, 10), (2, 3, 12), (1, 3, direct)]
    if reverse is not None:
        arcs.append((3, 1, reverse))
    edges = [{'source_id': a, 'target_id': b, 'minutes': cost} for a, b, cost in arcs]
    return {
        'scenario': scenario,
        'source': CENTERS[source],
        'target': CENTERS[target],
        'centers': list(CENTERS.values()),
        'edges': edges,
        'route': describe_route(source, target, edges, CENTERS),
    }
