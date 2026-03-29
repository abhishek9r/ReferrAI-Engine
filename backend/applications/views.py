from django.shortcuts import render
from .models import JobPosting
from .serializers import JobPostingSerializer
from rest_framework.viewsets import ModelViewSet
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Application
from .serializers import ApplicationSerializer
from .services import update_application_status
from notifications.services import create_notification
from notifications.constants import APPLICATION_UPDATED, FOLLOWUP_DUE
from datetime import date

# Create your views here.
class JobPostingViewSet(ModelViewSet):
    queryset = JobPosting.objects.all().order_by("-created_at")
    serializer_class = JobPostingSerializer



class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Application.objects.filter(user=self.request.user)
        status = self.request.query_params.get("status")

        if status:
            queryset = queryset.filter(status=status)
        
        queryset = queryset.order_by("-created_at")

        today = date.today()
        for app in queryset:
            if app.follow_up_date == today and app.status not in ["Rejected", "Offer Accepted"]:
                from notifications.models import Notification
                exists = Notification.objects.filter(
                    user=self.request.user, 
                    type=FOLLOWUP_DUE, 
                    related_object_id=app.id,
                    created_at__date=today
                ).exists()
                if not exists:
                    create_notification(
                        user=self.request.user,
                        type=FOLLOWUP_DUE,
                        title="Follow-up Due Today",
                        message=f"Follow-up for {app.job_posting.role_title} at {app.job_posting.company.name}",
                        related_object_id=app.id
                    )

        return queryset

    def perform_create(self, serializer):
        application = serializer.save(user=self.request.user)
        create_notification(
            user=self.request.user,
            type=APPLICATION_UPDATED,
            title="Application Created",
            message="Application added to your tracker",
            related_object_id=application.id
        )

    @action(detail=True, methods=["patch"])
    def update_status(self, request, pk=None):
        application = self.get_object()
        new_status = request.data.get("status")

        try:
            updated_app = update_application_status(application, new_status)
            return Response(self.get_serializer(updated_app).data)
        except ValueError as e:
            return Response({"error": str(e)}, status=400)