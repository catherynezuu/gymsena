# GymSENA

Sistema web de inventario y préstamos de equipos desarrollado con Django.

## Funcionalidades
- Gestión de categorías e inventario con control de stock y disponibles
- Registro de usuarios por cédula
- Préstamos y devoluciones con validación de existencias
- Marcado de préstamos retrasados
- Historial de transacciones con filtros e impresión
- Acceso con autenticación

## Tecnologías
Python · Django · SQLite / PostgreSQL · JavaScript · HTML · CSS

## Instalación (Windows)
```powershell
git clone https://github.com/catherynezuu/gymsena.git
cd gymsena
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
Abre http://127.0.0.1:8000/ e inicia sesión con el usuario que creaste.

## Base de datos
Por defecto usa SQLite, sin configuración adicional. Para usar PostgreSQL define las variables de entorno `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT`.

## Pruebas
```powershell
python manage.py test
```