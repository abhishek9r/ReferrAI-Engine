import uuid
from django.db import models
from django.conf import settings

class ResumeProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='resumes')
    name = models.CharField(max_length=255, default="Untitled Resume")
    original_file_path = models.FileField(upload_to='resumes/', null=True, blank=True)
    is_manual = models.BooleanField(default=False)
    parsed_data = models.JSONField(default=dict, blank=True)

    # --- PDF Resume Metadata (is_manual=False) ---
    ats_score = models.IntegerField(null=True, blank=True, help_text="ATS compatibility score out of 100")
    resume_projects = models.JSONField(default=list, blank=True, help_text="List of project names included in physical resume")
    resume_skills = models.JSONField(default=list, blank=True, help_text="List of skills/tech stack in the resume")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} - {self.name} ({'Profile' if self.is_manual else 'PDF'})"

class ResumeVersion(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    application = models.ForeignKey('applications.Application', on_delete=models.CASCADE, related_name='resume_versions')
    version_name = models.CharField(max_length=255)
    tailored_for_role = models.CharField(max_length=255)
    generated_file_path = models.FileField(upload_to="resumes/versions/", blank=True, null=True)
    ai_summary = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.version_name} for {self.tailored_for_role}"
