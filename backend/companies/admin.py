from django.contrib import admin
from .models import Company
# Register your models here.
admin.site.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ("name", "industry", "location", "created_at")
    search_fields = ("name", "industry", "location")