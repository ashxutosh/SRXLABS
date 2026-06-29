

# Register your models here.
from django.contrib import admin
from .models import Certificate

@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ('name', 'course_name', 'certificate_id', 'issue_date')
    search_fields = ('name', 'course_name', 'certificate_id')
    # Make the unique ID readonly in the admin panel
    readonly_fields = ('certificate_id', 'issue_date')
