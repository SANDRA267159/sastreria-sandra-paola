from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from .models import Pedido
from .serializers import PedidoSerializer


class PedidoViewSet(viewsets.ModelViewSet):
    queryset = Pedido.objects.all().order_by("-fecha_pedido")
    serializer_class = PedidoSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]