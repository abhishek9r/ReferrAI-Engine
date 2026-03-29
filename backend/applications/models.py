import uuid
from django.db import models # pyre-ignore[21]
from companies.models import Company # pyre-ignore[21]
from django.conf import settings # pyre-ignore[21]
# Create your models here.
class JobPosting(models.Model):
    JOB_TYPE_CHOICES = [
        ('full-time', 'Full-time'),
        ('part-time', 'Part-time'),
        ('internship', 'Internship'),
    ]
    SOURCE_CHOICES = [
        ("telegram", "Telegram"),
        ("chrome", "Chrome"),
        ("manual", "Manual"),
        ("linkedin", "LinkedIn"),
        ("career_site", "Career Site"),
    ]
    id = models.UUIDField(primary_key = True, default = uuid.uuid4, editable=False)
    company = models.ForeignKey(Company, on_delete = models.CASCADE, related_name = 'jobs')
    role_title = models.CharField(max_length = 255) 
    job_link = models.URLField(blank = True, null = True)
    location = models.CharField(max_length = 255, blank = True, null = True)
    job_type = models.CharField(max_length = 255, blank = True, null = True)
    salary_range = models.CharField(max_length = 255, blank = True, null = True)
    description = models.TextField(blank = True, null = True)
    external_job_id = models.CharField(max_length=255, blank=True, null=True)
    experience_required = models.CharField(max_length=255, blank=True, null=True)
    skills = models.JSONField(default=list, blank=True)
    source = models.CharField(max_length = 255, blank = True, null = True)
    raw_import_id = models.ForeignKey(
        'integrations.IntegrationLog',
        on_delete = models.SET_NULL,
        null = True,
        blank = True
        )
    created_at = models.DateTimeField(auto_now_add = True)
    updated_at = models.DateTimeField(auto_now = True)

    class Meta:
        indexes = [
            models.Index(fields = ['company']),
            models.Index(fields = ['source']),
            models.Index(fields = ['created_at']),
        ]

    def __str__(self):
        return f"{self.role_title} at {self.company.name}"


class Application(models.Model):

    STATUS_CHOICES = [
        ("saved", "Saved"),
        ("applied", "Applied"),
        ("oa", "Online Assessment"),
        ("interview", "Interview"),
        ("rejected", "Rejected"),
        ("offer", "Offer"),
    ]

    APPLIED_VIA_CHOICES = [
        ("career_site", "Career Site"),
        ("referral", "Referral"),
        ("email", "Email"),
        ("walkin", "Walk-in"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="applications"
    )

    job = models.ForeignKey(
        "JobPosting",
        on_delete=models.CASCADE,
        related_name="applications"
    )

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="saved")

    applied_via = models.CharField(max_length=20, choices=APPLIED_VIA_CHOICES, null=True, blank=True)

    date_applied = models.DateField(null=True, blank=True)
    follow_up_date = models.DateField(null=True, blank=True)
    response_date = models.DateField(null=True, blank=True)

    resume_version = models.ForeignKey(
        "resumes.ResumeVersion",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+"
    )

    resume_profile = models.ForeignKey(
        "resumes.ResumeProfile",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="applications"
    )

    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["date_applied"]),
            models.Index(fields=["follow_up_date"]),
        ]

    def __str__(self):
        return f"{self.user} - {self.job} ({self.status})"