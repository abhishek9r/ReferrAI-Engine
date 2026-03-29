from rest_framework import viewsets, permissions
from .models import GeneratedMessage
from .serializers import GeneratedMessageSerializer

class GeneratedMessageViewSet(viewsets.ModelViewSet):
    serializer_class = GeneratedMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return GeneratedMessage.objects.filter(user=self.request.user)
