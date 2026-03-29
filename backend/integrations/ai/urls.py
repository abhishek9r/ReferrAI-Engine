from django.urls import path
from integrations.ai.views import ParseJobView, GenerateMessageView, TailorResumeView, GenerateResumeFieldView

urlpatterns = [
    path('parse-job/', ParseJobView.as_view(), name='ai-parse-job'),
    path('generate-message/', GenerateMessageView.as_view(), name='ai-generate-message'),
    path('tailor-resume/', TailorResumeView.as_view(), name='ai-tailor-resume'),
    path('generate-resume-field/', GenerateResumeFieldView.as_view(), name='ai-generate-resume-field'),
]
