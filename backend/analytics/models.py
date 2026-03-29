from django.db import models
from django.conf import settings

class DailyMetric(models.Model):
    date = models.DateField(auto_now_add=True, unique=True)
    total_applications = models.IntegerField(default=0)
    total_interviews = models.IntegerField(default=0)
    total_offers = models.IntegerField(default=0)
    conversion_rate = models.FloatField(default=0.0)

    def __str__(self):
        return f"Metrics for {self.date}"
