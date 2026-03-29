import uuid
from django.db import models
from django.conf import settings

class GeneratedMessage(models.Model):
    MESSAGE_TYPE_CHOICES = [
        ('referral', 'Referral'),
        ('follow_up', 'Follow-up'),
        ('outreach', 'Outreach'),
        ('custom', 'Custom'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="generated_messages"
    )
    
    recipient = models.CharField(max_length=255)
    company = models.CharField(max_length=255)
    role = models.CharField(max_length=255)
    
    # Link to resume used for generation (optional)
    resume = models.ForeignKey(
        "resumes.ResumeProfile",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+"
    )

    # Link to application (optional, created during outreach)
    application = models.ForeignKey(
        "applications.Application",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="messages"
    )
    
    content = models.TextField()
    prompt_used = models.TextField(blank=True, null=True)
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPE_CHOICES, default='referral')
    
    is_sent = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'created_at']),
        ]

    def __str__(self):
        return f"{self.message_type} to {self.recipient} ({self.company})"
