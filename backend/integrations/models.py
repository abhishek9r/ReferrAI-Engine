import uuid
from django.db import models # pyre-ignore[21]

class IntegrationLog(models.Model):
    SOURCE_CHOICES = [
        ('telegram', 'Telegram'),
        ('chrome', 'Chrome Extension'),
        ('manual', 'Manual'),
        ('whatsapp', 'WhatsApp'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    source = models.CharField(max_length=20, choices=SOURCE_CHOICES, default='manual')

    raw_payload = models.JSONField()

    processed = models.BooleanField(default=False)

    extracted_company = models.CharField(max_length=255, null=True, blank=True)
    extracted_role = models.CharField(max_length=255, null=True, blank=True)

    linked_job = models.ForeignKey(
        'applications.JobPosting',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.source} | {self.created_at}"