from rest_framework import serializers
from .models import ResumeProfile

class ResumeUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeProfile
        fields = ['id', 'original_file_path']