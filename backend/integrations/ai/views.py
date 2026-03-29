from rest_framework.views import APIView
from rest_framework.response import Response
from integrations.ai.service import AIService
from notifications.services import create_notification
from notifications.constants import MESSAGE_GENERATED

class ParseJobView(APIView):
    def post(self, request):
        jd_text = request.data.get("text")
        if not jd_text:
            return Response({"error": "text field is required"}, status=400)
        try:
            ai = AIService()
            data = ai.parse_job(jd_text)
            return Response(data)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class GenerateMessageView(APIView):
    def post(self, request):
        context = request.data.get("context")
        if not context:
            return Response({"error": "context field is required"}, status=400)
        try:
            ai = AIService()
            data = ai.generate_message(context)
            
            if request.user and request.user.is_authenticated:
                create_notification(
                    user=request.user,
                    type=MESSAGE_GENERATED,
                    title="Message Generated",
                    message="Your AI draft is ready",
                    related_object_id=None
                )

            return Response({"message": data})
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class TailorResumeView(APIView):
    def post(self, request):
        resume_data = request.data.get("resume_data")
        job_data = request.data.get("job_data")
        if not resume_data or not job_data:
            return Response({"error": "resume_data and job_data fields are required"}, status=400)
        try:
            ai = AIService()
            data = ai.tailor_resume(resume_data, job_data)
            return Response({"tailored_resume": data})
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class GenerateResumeFieldView(APIView):
    def post(self, request):
        field_name = request.data.get("field_name")
        content = request.data.get("content")
        if not field_name or not content:
            return Response({"error": "field_name and content fields are required"}, status=400)
        try:
            ai = AIService()
            data = ai.generate_resume_field(field_name, content)
            return Response({"polished_content": data})
        except Exception as e:
            return Response({"error": str(e)}, status=500)
