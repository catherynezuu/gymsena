"""
URL configuration for gymsena project.
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from inventario import views
from inventario.api import CategoriaViewSet, InventarioViewSet, csrf

router = DefaultRouter()
router.register('categorias', CategoriaViewSet, basename='api-categorias')
router.register('inventario', InventarioViewSet, basename='api-inventario')

urlpatterns = [
    path('api/csrf/', csrf),
    path('api/', include(router.urls)),
    path('admin/', admin.site.urls),
    path('logout/', views.signout, name='logout'),
    path('signin/', views.signin, name='signin'),
    path('', views.home, name='home'),
    path('prestamo/', views.prestamo, name="prestamo"),
    path('devolucion/', views.devolucion, name='devolucion'),
    path('agregar_usuario/', views.agregar_usuario, name='agregar_usuario'),
    path('inventario/', views.inventario, name='inventario'),
    path('agregar_inventario', views.agregar_inventario, name='agregar_inventario'),
    path('actualizar_inventario', views.actualizar_inventario, name='actualizar_inventario'),
    path('eliminar_inventario', views.eliminar_inventario, name='eliminar_inventario'),
    path('categorias/', views.categorias, name='categorias'),
    path('agregar_categoria/', views.agregar_categoria, name='agregar_categoria'),
    path('eliminar_categoria/', views.eliminar_categoria, name='eliminar_categoria'),
    path('actualizar_categoria/', views.actualizar_categoria, name='actualizar_categoria'),
    path('historial/', views.historial, name='historial'),
]