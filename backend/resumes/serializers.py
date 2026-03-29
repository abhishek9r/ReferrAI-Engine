from rest_framework import serializers
from .models import ResumeProfile

class ResumeUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeProfile
        fields = ['id', 'original_file_path', 'name']

class ResumeProfileSerializer(serializers.ModelSerializer):
    application_count = serializers.SerializerMethodField()

    class Meta:
        model = ResumeProfile
        fields = [
            'id', 'user', 'name', 'original_file_path', 'is_manual',
            'parsed_data', 'ats_score', 'resume_projects', 'resume_skills',
            'created_at', 'application_count'
        ]
        read_only_fields = ['user', 'created_at']

    def get_application_count(self, obj):
        # Count applications that reference this resume
        if obj.is_manual:
            return None
        try:
            from applications.models import Application
            return Application.objects.filter(resume=obj).count()
        except Exception:
            return 0
