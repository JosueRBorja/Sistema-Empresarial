import unittest
from uuid import uuid4

from fastapi.testclient import TestClient

from test_flujo import app
from test_negocio import login


class CustomerFlowsTests(unittest.TestCase):
    def test_delivery_retry_and_tradein_keep_separate_records(self):
        with TestClient(app) as customer, TestClient(app) as sales:
            login(customer, 'cliente')
            login(sales, 'ventas')
            owner = customer.get('/api/auth/me').json()['client_id']
            request = {'description': 'Monitor para programa circular', 'request_key': str(uuid4())}
            first = customer.post('/api/collections', json=request)
            retry = customer.post('/api/collections', json=request)
            self.assertEqual(first.status_code, 201, first.text)
            self.assertEqual(retry.json(), first.json())
            collection_id = first.json()['id']
            self.assertEqual(customer.post('/api/collections', json={
                **request, 'description': 'Otra solicitud con la misma referencia',
            }).status_code, 409)

            network = sales.get('/api/network').json()
            center = next(node for node in network['nodes'] if node['kind'] == 'TALLER')
            self.assertEqual(sales.post(f'/api/collections/{collection_id}/approve').status_code, 200)
            received = sales.post('/api/batches', json={
                'client_id': owner, 'center_id': center['id'], 'collection_id': collection_id,
                'send_to_workshop': True,
                'devices': [{'client_id': owner, 'model': 'Monitor del programa', 'category': 'Monitor'}],
            })
            self.assertEqual(received.status_code, 201, received.text)

            product = next(p for p in customer.get('/api/catalog').json() if p['stock'] > 0)
            checkout = {
                'payment_type': 'CONTADO', 'demo_payment_confirmed': True,
                'items': [{'product_id': product['id'], 'quantity': 1}],
                'request_key': str(uuid4()), 'tradein_model': 'Portátil para canje',
                'delivery_mode': 'ENTREGA', 'delivery_address': 'Calle de prueba 123',
            }
            for invalid in ('', 'abcdefg', '+593123', '-------', '1234567890123456'):
                response = customer.post('/api/checkout', json={**checkout, 'contact_phone': invalid})
                self.assertEqual(response.status_code, 422, response.text)
            purchase = customer.post('/api/checkout', json={
                **checkout, 'contact_phone': '+593 (99) 123-4567',
            })
            self.assertEqual(purchase.status_code, 201, purchase.text)
            order_id = purchase.json()['id']
            tradein = sales.post(f'/api/orders/{order_id}/receive-tradein')
            self.assertEqual(tradein.status_code, 201, tradein.text)
            detail = customer.get(f'/api/orders/{order_id}').json()
            self.assertEqual(detail['contact_phone'], '+593991234567')
            self.assertNotIn(detail['tradein_device_id'], received.json()['device_ids'])
            deliveries = customer.get('/api/collections').json()
            tracked = [item for item in deliveries if item['description'] == request['description']]
            self.assertEqual(len(tracked), 1)
            self.assertEqual(tracked[0]['status'], 'RECIBIDA')
            self.assertEqual([item['model'] for item in tracked[0]['devices']], ['Monitor del programa'])

    def test_two_deliberate_deliveries_with_same_description_are_allowed(self):
        with TestClient(app) as customer:
            login(customer, 'cliente')
            description = 'Monitor del mismo modelo'
            a = customer.post('/api/collections', json={'description': description, 'request_key': str(uuid4())})
            b = customer.post('/api/collections', json={'description': description, 'request_key': str(uuid4())})
            self.assertEqual((a.status_code, b.status_code), (201, 201))
            self.assertNotEqual(a.json()['id'], b.json()['id'])
