from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import IntegrationLog
from .services import process_integration_payload
from companies.models import Company
from notifications.services import create_notification
from notifications.constants import JOB_IMPORTED

@api_view(['POST'])
def import_job(request):
    data = request.data

    # Pass payload to the service layer for processing
    job = process_integration_payload(data, user=request.user)

    if request.user and request.user.is_authenticated:
        create_notification(
            user=request.user,
            type=JOB_IMPORTED,
            title="New Job Imported",
            message=f"{job.role_title} at {job.company.name}",
            related_object_id=job.id
        )

    return Response({
        "message": "Job imported successfully",
        "job_id": str(job.id)
    }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
def telegram_webhook(request):
    data = request.data

    log = IntegrationLog.objects.create(
        source="telegram",
        raw_payload=data,
        processed=False
    )

    # call handler
    from integrations.telegram.handler import handle_telegram_message
    handle_telegram_message(log)

    return Response({"status": "received"})