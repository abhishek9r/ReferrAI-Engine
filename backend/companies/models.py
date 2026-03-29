import uuid
from django.db import models # pyre-ignore[21]
from core.models import User
# Create your models here.
class Company(models.Model):
    id = models.UUIDField(primary_key = True, default = uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, db_index=True)
    industry = models.CharField(max_length=255)
    website = models.URLField(blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, null=True)
    tech_stack = models.JSONField(blank=True, null=True)  
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)   

    def __str__(self):
        return self.name

    