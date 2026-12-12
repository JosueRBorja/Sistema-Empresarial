"""Camino de menor duración en la red dirigida de centros."""
from heapq import heappop, heappush


def shortest_route(source, target, edges):
    successors = {}
    for edge in edges:
        successors.setdefault(edge['source_id'], []).append(edge)
    costs = {source: 0}
    previous = {}
    queue = [(0, source)]
    while queue:
        cost, node = heappop(queue)
        if cost != costs[node]:
            continue
        if node == target:
            route = [target]
            while route[-1] != source:
                route.append(previous[route[-1]])
            return {'minutes': cost, 'center_ids': list(reversed(route))}
        for edge in successors.get(node, ()):
            neighbor = edge['target_id']
            candidate = cost + edge['minutes']
            if candidate < costs.get(neighbor, float('inf')):
                costs[neighbor] = candidate
                previous[neighbor] = node
                heappush(queue, (candidate, neighbor))
    return None


def describe_route(source, target, edges, centers):
    path = shortest_route(source, target, edges)
    if path is None:
        return None
    ids = path['center_ids']
    weights = {(edge['source_id'], edge['target_id']): edge['minutes'] for edge in edges}
    return {
        'minutes': path['minutes'],
        'stops': [centers[id] for id in ids],
        'legs': [
            {'source_id': origin, 'target_id': destination, 'minutes': weights[origin, destination]}
            for origin, destination in zip(ids, ids[1:])
        ],
    }


def initialize_routing(db):
    db.execute("""CREATE TABLE IF NOT EXISTS routing_locations (
        center_id INTEGER PRIMARY KEY REFERENCES centers(id) ON DELETE CASCADE,
        location TEXT NOT NULL
    )""")
    db.execute("""CREATE TABLE IF NOT EXISTS routing_weights (
        edge_id INTEGER PRIMARY KEY REFERENCES network_edges(id) ON DELETE CASCADE,
        minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 10080)
    )""")
