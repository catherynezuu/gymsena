import datetime
from django.contrib.auth.models import User
from django.test import TestCase
from .models import Categoria, Inventario, Usuarios, Transacciones


class PrestamosTests(TestCase):
    def setUp(self):
        User.objects.create_user('tester', password='clave12345')
        self.client.login(username='tester', password='clave12345')
        cat = Categoria.objects.create(nombre='pesas')
        self.item = Inventario.objects.create(
            codigo=1, nombre='mancuerna', categoria=cat, stock=5, disponibles=5)
        Usuarios.objects.create(cedula=1234567, nombre='ana', formacion='ADSO')
        self.fecha = (datetime.date.today() + datetime.timedelta(days=3)).isoformat()

    def prestar(self, cantidad):
        return self.client.post('/prestamo/', {
            'cedula_usuario': 1234567,
            'nombre_elemento': self.item.id,
            'cantidad': cantidad,
            'fecha_estimada': self.fecha,
        })

    def test_prestamo_descuenta_disponibles(self):
        self.prestar(2)
        self.item.refresh_from_db()
        self.assertEqual(self.item.disponibles, 3)
        self.assertEqual(Transacciones.objects.count(), 1)

    def test_no_presta_mas_de_lo_disponible(self):
        self.prestar(10)
        self.item.refresh_from_db()
        self.assertEqual(self.item.disponibles, 5)
        self.assertEqual(Transacciones.objects.count(), 0)

    def test_devolucion_restaura_disponibles(self):
        self.prestar(2)
        self.client.post('/devolucion/', {
            'cedula_usuario': 1234567,
            'codigo_inventario': self.item.id,
            'observaciones': 'ok',
        })
        self.item.refresh_from_db()
        self.assertEqual(self.item.disponibles, 5)

    def test_home_requiere_login(self):
        self.client.logout()
        self.assertEqual(self.client.get('/').status_code, 302)