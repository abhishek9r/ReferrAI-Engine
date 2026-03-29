from rest_framework import serializers # pyre-ignore[21]
from .models import JobPosting # pyre-ignore[21]
from .models import Application # pyre-ignore[21]
from companies.models import Company # pyre-ignore[21]

class JobPostingSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(source='company.name', read_only=True)
    company_name_input = serializers.CharField(write_only=True, required=False)
    application_info = serializers.SerializerMethodField()

    class Meta:
        model = JobPosting
        fields = [
            'id', 'company', 'company_name', 'company_name_input', 
            'role_title', 'job_link', 'location', 'job_type', 
            'salary_range', 'description', 'external_job_id',
            'experience_required', 'skills', 'source', 'application_info',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'company', 'created_at', 'updated_at']

    def get_application_info(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            app = Application.objects.filter(job=obj, user=request.user).first()
            if app:
                return {
                    "status": app.status,
                    "date_applied": app.date_applied or app.created_at.date(),
                    "resume_name": app.resume_version.version_name if app.resume_version else (app.resume_profile.name if app.resume_profile else "Standard / Script"),
                    "resume_id": app.resume_profile.id if app.resume_profile else None
                }
        return None

    def create(self, validated_data):
        company_name = validated_data.pop('company_name_input', None)
        if company_name:
            company, _ = Company.objects.get_or_create(name=company_name)
            validated_data['company'] = company
        elif 'company' not in validated_data:
            raise serializers.ValidationError({"company_name_input": "Company name is required"})
            
        return super().create(validated_data)

    def update(self, instance, validated_data):
        company_name = validated_data.pop('company_name_input', None)
        if company_name:
            company, _ = Company.objects.get_or_create(name=company_name)
            validated_data['company'] = company
            
        return super().update(instance, validated_data)

class ApplicationSerializer(serializers.ModelSerializer):
    job_posting_details = serializers.SerializerMethodField()
    resume_name = serializers.CharField(source='resume_version.version_name', read_only=True)
    source = serializers.CharField(source='job.source', read_only=True)

    class Meta:
        model = Application
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at", "user"]

    def get_job_posting_details(self, obj):
        try:
            return {
                "role_title": obj.job.role_title,
                "company_name": obj.job.company.name,
                "job_link": obj.job.job_link
            }
        except Exception:
            return None