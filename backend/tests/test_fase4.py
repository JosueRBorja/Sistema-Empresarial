import unittest
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.base_datos import connection
from test_flujo import app
from test_negocio import login


class Phase4Tests(unittest.TestCase):
    def test_database_records_initial_state_and_rolls_back_history(self):
        with TestClient(app), connection() as db:
            client = db.execute('SELECT min(id) FROM clients').fetchone()[0]
            device = db.execute("""INSERT INTO devices(code,model,category,client_id)
                VALUES ('FASE4-SQL','Equipo de prueba','Computadoras',?)""", (client,)).lastrowid
            db.execute("UPDATE devices SET status='RECEPCIONADO' WHERE id=?", (device,))
            db.execute('SAVEPOINT phase4_test')
            db.execute("UPDATE devices SET status='EN_EVALUACION' WHERE id=?", (device,))
            db.execute('ROLLBACK TO phase4_test')
            db.execute('RELEASE phase4_test')
            rows = db.execute("""SELECT old_status,new_status FROM device_state_history
                WHERE device_id=? ORDER BY id""", (device,)).fetchall()
            self.assertEqual([(row[0], row[1]) for row in rows], [(None, 'RECEPCIONADO')])
            db.execute('DELETE FROM devices WHERE id=?', (device,))

    def test_scenario_stores_relational_results_matching_the_snapshot(self):
        with TestClient(app) as client:
            login(client, 'inventario')
            with connection() as db:
                edge = db.execute('SELECT source_id,target_id FROM network_edges ORDER BY id LIMIT 1').fetchone()
            response = client.post('/api/network/analyze', json={
                'source_id': edge['source_id'], 'sink_id': edge['target_id'],
                'scenario': 'Prueba Fase 4', 'period': '2026-12',
            })
            self.assertEqual(response.status_code, 201, response.text)
            result = response.json()
            with connection() as db:
                saved = db.execute('SELECT edge_id,units FROM flow_results WHERE scenario_id=?',
                                   (result['id'],)).fetchall()
            self.assertTrue(saved)
            self.assertEqual({row['edge_id']: row['units'] for row in saved},
                             {edge['id']: edge['flow'] for edge in result['edges']})

    def test_organization_assignment_and_full_treatment_workflow(self):
        marker = uuid4().hex[:10]
        with TestClient(app) as client:
            login(client, 'ventas')
            org = {'name': 'Organización sintética', 'document': 'FASE4-' + marker}
            self.assertEqual(client.post('/api/organizations', json=org).status_code, 403)
            login(client, 'admin')
            response = client.post('/api/organizations', json=org)
            self.assertEqual(response.status_code, 201, response.text)
            org_id = response.json()['id']
            self.assertEqual(client.post('/api/organizations', json=org).status_code, 409)
            user = {'name': 'Técnico de prueba', 'email': marker + '@test.local',
                    'password': 'Temporal123!', 'role': 'technician', 'organization_id': org_id}
            response = client.post('/api/users', json=user)
            self.assertEqual(response.status_code, 201, response.text)
            user_id = response.json()['id']
            self.assertEqual(next(row for row in client.get('/api/users').json() if row['id'] == user_id)
                             ['organization_id'], org_id)
            client_id = client.get('/api/clients').json()[0]['id']
            response = client.post('/api/devices', json={'model': 'Equipo ' + marker,
                                   'category': 'Computadoras', 'client_id': client_id})
            self.assertEqual(response.status_code, 201, response.text)
            device_id = response.json()['id']
            path = f'/api/devices/{device_id}'
            center = client.post('/api/centers', json={'name': 'Reciclaje ' + marker,
                                 'kind': 'RECICLAJE', 'capacity': 10}).json()['id']
            edge = client.post('/api/network/edges', json={'source_id': response.json()['center_id'],
                               'target_id': center, 'capacity': 2}).json()['id']
            transfer = {'edge_id': edge, 'period': '2026-12', 'device_ids': [device_id]}
            self.assertEqual(client.post('/api/transfers', json=transfer).status_code, 422)
            self.assertEqual(client.post(path + '/workshop').status_code, 200)
            diagnosis = {'technician': 'Técnico de prueba', 'notes': 'Diagnóstico sintético',
                         'components': [{'name': 'Placa', 'classification': 'RECICLABLE', 'voltage': 0}]}
            self.assertEqual(client.post(path + '/evaluation', json=diagnosis).status_code, 201)

            reservation = client.post('/api/transfers', json=transfer)
            self.assertEqual(reservation.status_code, 201, reservation.text)
            movement = '/api/transfers/' + str(reservation.json()['id'])
            self.assertEqual(client.get(path).json()['status'], 'EN_TRASLADO')
            self.assertEqual(client.post(movement + '/confirm').status_code, 409)
            self.assertEqual(client.get(path).json()['status'], 'EN_TRASLADO')
            self.assertEqual(client.post(movement + '/cancel').status_code, 200)
            self.assertEqual(client.get(path).json()['status'], 'CLASIFICADO')
            upload = client.post(path + '/evidence', content=b'%PDF-1.4\n%%EOF',
                                 headers={'content-type': 'application/pdf'})
            self.assertEqual(upload.status_code, 201, upload.text)
            reservation = client.post('/api/transfers', json=transfer)
            self.assertEqual(reservation.status_code, 201, reservation.text)
            movement = '/api/transfers/' + str(reservation.json()['id'])
            self.assertEqual(client.post(movement + '/confirm').status_code, 200)
            detail = client.get(path).json()
            self.assertEqual((detail['status'], detail['center_id']), ('EN_TRATAMIENTO', center))
            component = detail['components'][0]['id']
            closed = client.post(f'/api/components/{component}/close', json={
                'destination': 'Gestor de prueba', 'destination_type': 'RECICLAJE',
                'responsible': 'Cuenta de demostración',
            })
            self.assertEqual(closed.status_code, 200, closed.text)
            detail = client.get(path).json()
            self.assertEqual([row['new_status'] for row in detail['state_history']],
                             ['RECEPCIONADO', 'EN_EVALUACION', 'CLASIFICADO', 'EN_TRASLADO',
                              'CLASIFICADO', 'EN_TRASLADO', 'EN_TRATAMIENTO', 'CERRADO'])
            self.assertTrue(all(row['responsible_id'] for row in detail['state_history']))
