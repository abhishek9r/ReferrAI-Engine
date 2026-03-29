from django.contrib import admin
from .models import IntegrationLog

@admin.register(IntegrationLog)
class IntegrationLogAdmin(admin.ModelAdmin):
    list_display = ('id', 'source', 'processed', 'created_at')
    list_filter = ('source', 'processed')
    search_fields = ('extracted_company', 'extracted_role')