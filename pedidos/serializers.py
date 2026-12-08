from rest_framework import serializers
from .models import Pedido


class PedidoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source="producto.nombre", read_only=True)

    class Meta:
        model = Pedido
        fields = [
            "id",
            "cliente",
            "telefono",
            "producto",
            "producto_nombre",
            "pecho",
            "cintura",
            "largo",
            "fecha_pedido",
            "completado",
        ]
        read_only_fields = ["fecha_pedido"]

    def validate(self, attrs):
        for campo in ["pecho", "cintura", "largo"]:
            valor = attrs.get(campo)
            if valor is not None and valor <= 0:
                raise serializers.ValidationError(
                    {campo: f"La medida de {campo} debe ser mayor que 0."}
                )
        return attrs