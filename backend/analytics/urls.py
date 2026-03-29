from django.urls import path
from .views import AnalyticsSummaryView, TimelineAnalyticsView

urlpatterns = [
    path('summary/', AnalyticsSummaryView.as_view(), name='analytics-summary'),
    path('timeline/', TimelineAnalyticsView.as_view(), name='analytics-timeline'),
]
