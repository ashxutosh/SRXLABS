

# Create your models here.
import uuid
from django.db import models

class Certificate(models.Model):
    name = models.CharField(max_length=200, help_text="Full name of the recipient.")
    course_name = models.CharField(max_length=200, help_text="Name of the course completed.")
    certificate_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=True, help_text="Unique ID for the certificate.")
    course_period = models.CharField(max_length=100, help_text="e.g., 'Jan 2024 - Mar 2024'")
    issue_date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.course_name}"
