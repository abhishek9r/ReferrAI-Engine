from django.shortcuts import render
from .models import Company
from .serializers import CompanySerializer
from rest_framework.viewsets import ModelViewSet

# Create your views here.
class CompanyViewSet(ModelViewSet):
    queryset = Company.objects.all().order_by("-created_at")
    serializer_class = CompanySerializer