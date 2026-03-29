from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import ResumeProfile, ResumeVersion
from .serializers import ResumeUploadSerializer, ResumeProfileSerializer
from .utils import extract_text_from_pdf, extract_text_from_docx
from notifications.services import create_notification
from notifications.constants import RESUME_GENERATED
import os

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_resumes(request):
    """
    List resumes. Optional query param: ?is_manual=true|false
    """
    queryset = ResumeProfile.objects.filter(user=request.user).order_by('-created_at')
    is_manual_param = request.query_params.get('is_manual')
    if is_manual_param is not None:
        is_manual = is_manual_param.lower() == 'true'
        queryset = queryset.filter(is_manual=is_manual)
    serializer = ResumeProfileSerializer(queryset, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    """Get the user's single manual profile entry (most recent)."""
    profile = ResumeProfile.objects.filter(user=request.user, is_manual=True).order_by('-created_at').first()
    if not profile:
        return Response(None)
    return Response(ResumeProfileSerializer(profile).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_resume(request):
    serializer = ResumeUploadSerializer(data=request.data)
    if serializer.is_valid():
        resume = serializer.save(user=request.user, is_manual=False)

        if not resume.original_file_path:
            return Response({"error": "No file uploaded"}, status=400)

        file_path = resume.original_file_path.path
        ext = os.path.splitext(file_path)[1].lower()

        if ext == '.pdf':
            text = extract_text_from_pdf(file_path)
        elif ext in ['.doc', '.docx']:
            text = extract_text_from_docx(file_path)
        else:
            text = ""

        resume.parsed_data = {
            "raw_text": text[:10000] if text else "",
        }
        resume.save()

        return Response({
            "message": "Resume uploaded",
            "resume": ResumeProfileSerializer(resume).data
        })
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_manual_resume(request):
    """Create or update the user's manual profile."""
    resume_id = request.data.get('id')
    if resume_id:
        try:
            resume = ResumeProfile.objects.get(id=resume_id, user=request.user)
            serializer = ResumeProfileSerializer(resume, data=request.data, partial=True)
        except ResumeProfile.DoesNotExist:
            return Response({"error": "Profile not found"}, status=404)
    else:
        serializer = ResumeProfileSerializer(data=request.data)

    if serializer.is_valid():
        resume = serializer.save(user=request.user, is_manual=True)
        return Response({
            "message": "Profile saved",
            "resume": ResumeProfileSerializer(resume).data
        })
    return Response(serializer.errors, status=400)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_resume_metadata(request, pk):
    """Update ATS score, projects, and skills for an uploaded PDF resume."""
    try:
        resume = ResumeProfile.objects.get(pk=pk, user=request.user, is_manual=False)
    except ResumeProfile.DoesNotExist:
        return Response({"error": "Resume not found"}, status=404)

    allowed_fields = ['ats_score', 'resume_projects', 'resume_skills', 'name']
    data = {k: v for k, v in request.data.items() if k in allowed_fields}
    serializer = ResumeProfileSerializer(resume, data=data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Metadata updated", "resume": serializer.data})
    return Response(serializer.errors, status=400)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_resume(request, pk):
    try:
        resume = ResumeProfile.objects.get(pk=pk, user=request.user)
        resume.delete()
        return Response({"message": "Resume deleted successfully"})
    except ResumeProfile.DoesNotExist:
        return Response({"error": "Resume not found"}, status=404)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_resume_version(request):
    application_id = request.data.get('application_id')
    if not application_id:
        return Response({"error": "application_id is required."}, status=400)

    version = ResumeVersion.objects.create(
        application_id=application_id,
        version_name="v1",
        tailored_for_role="placeholder",
        ai_summary="Not generated yet"
    )

    create_notification(
        user=request.user,
        type=RESUME_GENERATED,
        title="Resume Ready",
        message="Your tailored resume has been generated",
        related_object_id=version.id
    )

    return Response({
        "message": "Resume version created",
        "version_id": version.id
    })