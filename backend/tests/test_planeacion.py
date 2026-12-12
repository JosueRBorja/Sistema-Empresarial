import unittest

from backend.app.planeacion import shortest_route
from fastapi.testclient import TestClient
from test_flujo import app
from test_negocio import login


class RoutingTests(unittest.TestCase):
    def test_weighted_matrix_of_figure_9_31b(self):
        nodes = "XYST"
        arcs = [('X', 'Y', 7), ('Y', 'X', 3), ('Y', 'S', 2), ('S', 'T', 5),
                ('T', 'X', 6), ('T', 'Y', 1), ('T', 'S', 4)]
        edges = [dict(source_id=a, target_id=b, minutes=w) for a, b, w in arcs]
        expected = [[0, 7, 9, 14], [3, 0, 2, 7], [9, 6, 0, 5], [4, 1, 3, 0]]
        self.assertEqual([[shortest_route(a, b, edges)['minutes'] for b in nodes]
                          for a in nodes], expected)
        self.assertEqual(shortest_route('T', 'S', edges)['center_ids'], ['T', 'Y', 'S'])

    def test_directed_dag_of_figure_9_30a(self):
        arcs = [(1, 2), (1, 3), (2, 3), (2, 4), (3, 4)]
        edges = [dict(source_id=a, target_id=b, minutes=1) for a, b in arcs]
        self.assertEqual(shortest_route(1, 4, edges)['minutes'], 2)
        self.assertIsNone(shortest_route(4, 1, edges))

    def test_live_demo_examples_do_not_modify_the_network(self):
        with TestClient(app) as client:
            def run(scenario):
                return client.get('/api/network/route-demo', params={'scenario': scenario})

            self.assertEqual(run('via-taller').status_code, 401)
            login(client, 'inventario')
            initial_network = client.get('/api/network').json()
            for scenario, minutes, stops, legs in [
                ('via-taller', 22, [1, 2, 3], [10, 12]),
                ('sin-regreso', None, [], []),
                ('con-regreso', 35, [3, 1], [35]),
                ('via-directa', 18, [1, 3], [18]),
            ]:
                with self.subTest(scenario=scenario):
                    response = run(scenario)
                    self.assertEqual(response.status_code, 200)
                    route = response.json()['route']
                    if minutes is None:
                        self.assertIsNone(route)
                        continue
                    self.assertEqual(route['minutes'], minutes)
                    self.assertEqual([stop['id'] for stop in route['stops']], stops)
                    self.assertEqual([leg['minutes'] for leg in route['legs']], legs)
                    self.assertTrue(all(stop['location'] for stop in route['stops']))
            self.assertEqual(client.get('/api/network').json(), initial_network)

    def test_planning_endpoint_permissions_persistence_and_direction(self):
        with TestClient(app) as admin, TestClient(app) as inventory:
            login(admin, 'admin')
            login(inventory, 'inventario')
            centers = [admin.post('/api/centers', json={
                'name': 'Caso rutas ' + name, 'kind': 'TALLER', 'capacity': 20
            }).json()['id'] for name in 'ABC']
            a, b, c = centers
            for source, target, minutes in [(a, b, 5), (b, c, 6), (a, c, 20)]:
                edge = admin.post('/api/network/edges', json={
                    'source_id': source, 'target_id': target, 'capacity': 10
                }).json()['id']
                path = f'/api/network/weights/{edge}'
                self.assertEqual(inventory.put(path, json={'minutes': 1}).status_code, 403)
                self.assertEqual(admin.put(path, json={'minutes': -1}).status_code, 422)
                self.assertEqual(admin.put(path, json={'minutes': minutes}).status_code, 200)
            path = f'/api/network/locations/{a}'
            self.assertEqual(inventory.put(path, json={'location': 'Quito, Ecuador'}).status_code, 403)
            self.assertEqual(admin.put(path, json={'location': 'Quito, Ecuador'}).status_code, 200)
            planned = inventory.get(f'/api/network/route?source_id={a}&target_id={c}').json()
            self.assertEqual(planned['minutes'], 11)
            self.assertEqual([leg['minutes'] for leg in planned['legs']], [5, 6])
            self.assertEqual([stop['id'] for stop in planned['stops']], centers)
            self.assertEqual(planned['stops'][0]['location'], 'Quito, Ecuador')
            self.assertEqual(inventory.get(f'/api/network/route?source_id={c}&target_id={a}').status_code, 404)
