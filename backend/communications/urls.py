from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import GeneratedMessageViewSet

router = DefaultRouter()
router.register(r'mails', GeneratedMessageViewSet, basename='mail-history')

urlpatterns = [
    path('', include(router.urls)),
]
