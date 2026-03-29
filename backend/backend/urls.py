"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from companies.views import CompanyViewSet
from applications.views import JobPostingViewSet, ApplicationViewSet
from django.conf import settings
from django.conf.urls.static import static
from integrations.views import import_job

router = DefaultRouter()
router.register(r'companies', CompanyViewSet)
router.register(r'jobs', JobPostingViewSet)
router.register(r"applications", ApplicationViewSet, basename="application")
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include(router.urls)),
    path('api/import-job/', import_job, name='import-job'),
    path('api/resumes/', include('resumes.urls')),
    path('api/integrations/', include('integrations.urls')),
    path('api/ai/', include('integrations.ai.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/communications/', include('communications.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
