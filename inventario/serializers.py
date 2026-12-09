from rest_framework import serializers
from .models import Categoria, Inventario


class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ['id', 'nombre']


class InventarioSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    stock = serializers.IntegerField(min_value=0)
    codigo = serializers.IntegerField(min_value=1)

    class Meta:
        model = Inventario
        fields = [
            'id', 'codigo', 'nombre', 'categoria', 'categoria_nombre',
            'stock', 'disponibles', 'descripcion',
        ]
        read_only_fields = ['disponibles']

    def validate_nombre(self, value):
        value = value.strip().lower()
        if len(value) < 2:
            raise serializers.ValidationError('El nombre es muy corto.')
        if value.isnumeric():
            raise serializers.ValidationError('No se permiten nombres solo con números.')
        repetidos = Inventario.objects.filter(nombre__iexact=value)
        if self.instance:
            repetidos = repetidos.exclude(pk=self.instance.pk)
        if repetidos.exists():
            raise serializers.ValidationError('Ya existe un elemento con ese nombre.')
        return value

    def validate_codigo(self, value):
        repetidos = Inventario.objects.filter(codigo=value)
        if self.instance:
            repetidos = repetidos.exclude(pk=self.instance.pk)
        if repetidos.exists():
            raise serializers.ValidationError('Ya existe un elemento con ese código.')
        return value

    def validate(self, data):
        if self.instance and 'stock' in data:
            prestados = self.instance.stock - self.instance.disponibles
            if data['stock'] < prestados:
                raise serializers.ValidationError(
                    {'stock': 'El nuevo stock no puede ser menor a la cantidad prestada.'}
                )
        return data

    def create(self, validated_data):
        validated_data['disponibles'] = validated_data['stock']
        return super().create(validated_data)

    def update(self, instance, validated_data):
        prestados = instance.stock - instance.disponibles
        if 'stock' in validated_data:
            validated_data['disponibles'] = validated_data['stock'] - prestados
        return super().update(instance, validated_data)