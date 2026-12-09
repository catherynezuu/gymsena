from django.db.models import RestrictedError
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Categoria, Inventario
from .serializers import CategoriaSerializer, InventarioSerializer


@ensure_csrf_cookie
def csrf(request):
    """Entrega la cookie csrftoken para que React pueda hacer POST/PUT/DELETE."""
    return JsonResponse({'ok': True})


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all().order_by('nombre')
    serializer_class = CategoriaSerializer

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except RestrictedError:
            return Response(
                {'detail': 'No se puede eliminar: la categoría tiene elementos.'},
                status=status.HTTP_409_CONFLICT,
            )


class InventarioViewSet(viewsets.ModelViewSet):
    queryset = Inventario.objects.select_related('categoria').order_by('nombre')
    serializer_class = InventarioSerializer

    def destroy(self, request, *args, **kwargs):
        elemento = self.get_object()
        if elemento.disponibles < elemento.stock:
            return Response(
                {'detail': 'No se puede eliminar: tiene préstamos abiertos.'},
                status=status.HTTP_409_CONFLICT,
            )
        return super().destroy(request, *args, **kwargs)