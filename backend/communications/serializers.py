from rest_framework import serializers
from .models import GeneratedMessage
from companies.models import Company
from applications.models import JobPosting, Application

class GeneratedMessageSerializer(serializers.ModelSerializer):
    application_status = serializers.CharField(source='application.status', read_only=True)
    resume_name = serializers.SerializerMethodField()
    
    class Meta:
        model = GeneratedMessage
        fields = [
            'id', 'user', 'recipient', 'company', 'role', 
            'resume', 'resume_name', 'content', 'prompt_used', 
            'message_type', 'is_sent', 'application', 'application_status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'application', 'application_status', 'created_at', 'updated_at']

    def get_resume_name(self, obj):
        if obj.resume:
            # Get the filename from the file field
            import os
            return os.path.basename(obj.resume.original_file_path.name)
        return "No Resume Attached"

    def create(self, validated_data):
        user = self.context['request'].user
        validated_data['user'] = user
        message = super().create(validated_data)
        
        # If this is a referral or outreach, create a JobPosting and Application record
        if message.message_type in ['referral', 'outreach']:
            company_name = message.company
            role_title = message.role
            
            # 1. Get or create Company
            company, _ = Company.objects.get_or_create(name=company_name)
            
            # 2. Create JobPosting
            job = JobPosting.objects.create(
                company=company,
                role_title=role_title,
                source='mail' # Set source to mail if from here
            )
            
            # 3. Create Application
            app = Application.objects.create(
                user=user,
                job=job,
                status='applied' if message.is_sent else 'saved',
                applied_via='referral' if message.message_type == 'referral' else 'email'
            )
            
            # 4. Link back to message
            message.application = app
            message.save()
            
        return message
