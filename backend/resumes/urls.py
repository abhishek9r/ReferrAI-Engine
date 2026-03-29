from django.urls import path
from . import views

urlpatterns = [
    path('list/', views.list_resumes, name='list-resumes'),
    path('profile/', views.get_profile, name='get-profile'),
    path('upload/', views.upload_resume, name='upload-resume'),
    path('save-manual/', views.save_manual_resume, name='save-manual-resume'),
    path('delete/<uuid:pk>/', views.delete_resume, name='delete-resume'),
    path('metadata/<uuid:pk>/', views.update_resume_metadata, name='update-resume-metadata'),
    path('create-version/', views.create_resume_version, name='create-resume-version'),
]
