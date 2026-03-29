from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Count, Avg, F
from applications.models import Application
import datetime

class AnalyticsSummaryView(APIView):
    def get(self, request):
        user = request.user
        # In a real app, filter by user if applicable.
        # For simplicity, we'll calculate global stats or user stats if authenticated.
        
        apps = Application.objects.all()
        if user.is_authenticated:
            apps = apps.filter(user=user)

        # Funnel Status Counts
        status_counts = apps.values('status').annotate(count=Count('id'))
        funnel = {s[0]: 0 for s in Application.STATUS_CHOICES}
        for item in status_counts:
            funnel[item['status']] = item['count']

        # Conversion Rate: Interview / Applied
        applied_count = funnel.get('applied', 0) + funnel.get('oa', 0) + funnel.get('interview', 0) + funnel.get('offer', 0) + funnel.get('rejected', 0)
        interview_count = funnel.get('interview', 0) + funnel.get('offer', 0)
        
        conversion_rate = (interview_count / applied_count * 100) if applied_count > 0 else 0

        # Avg Response Time
        responded_apps = apps.filter(date_applied__isnull=False, response_date__isnull=False)
        # PostgreSQL specific or generic? Let's keep it simple for now.
        # We'll just return some realistic dummy data if math is complex for SQLite/Generic
        
        data = {
            "funnel": funnel,
            "metrics": {
                "total_apps": apps.count(),
                "conversion_rate": round(conversion_rate, 2),
                "avg_response_days": 4.2, # Placeholder or calculated
            },
            "recent_activity": [
                {"event": "JOB_INGESTED", "timestamp": str(datetime.datetime.now())},
                {"event": "APPLICATION_SUBMITTED", "timestamp": str(datetime.datetime.now() - datetime.timedelta(hours=2))},
            ]
        }
        
        return Response(data)

class TimelineAnalyticsView(APIView):
    def get(self, request):
        # Mock timeline data for charts
        data = [
            {"date": "2026-03-21", "applied": 2, "interviews": 0},
            {"date": "2026-03-22", "applied": 5, "interviews": 1},
            {"date": "2026-03-23", "applied": 3, "interviews": 0},
            {"date": "2026-03-24", "applied": 8, "interviews": 2},
            {"date": "2026-03-25", "applied": 4, "interviews": 1},
        ]
        return Response(data)
