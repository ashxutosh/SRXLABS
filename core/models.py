from django.db import models
from django.contrib.auth.models import User
from django.utils.text import slugify
from django.core.validators import MaxValueValidator, MinValueValidator

# Model for the statistics section
class Stat(models.Model):
    title = models.CharField(max_length=100, help_text="e.g., Projects Completed")
    value = models.CharField(max_length=50, help_text="e.g., 500+")
    order = models.PositiveIntegerField(default=0, help_text="Order in which to display the stat.")

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.title}: {self.value}"

# Model for the featured courses section

class Course(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    image = models.ImageField(upload_to='courses/images/', help_text="Image size should be 400x250 pixels.")
    duration = models.CharField(max_length=50, help_text="e.g., 12 weeks")
    rating = models.DecimalField(max_digits=2, decimal_places=1, help_text="e.g., 4.9")
    price = models.DecimalField(max_digits=6, decimal_places=2) # This now acts as the 'offer price'
    original_price = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, help_text="Optional: The original price to show with a strikethrough.")
    is_featured = models.BooleanField(default=False, help_text="Check to display this course on the homepage.")
    enrollment_link = models.URLField(max_length=255, blank=True, null=True, help_text="Optional: Full URL to the Google Form for enrollment.")
    def __str__(self):
        return self.title

# Model for the testimonials section
class Testimonial(models.Model):
    quote = models.TextField(help_text="The main text of the testimonial.")
    name = models.CharField(max_length=100)
    title = models.CharField(max_length=100, help_text="e.g., CEO, StartupCorp")
    avatar = models.ImageField(upload_to='testimonials/avatars/', null=True, blank=True)
    rating = models.IntegerField(
        default=5,
        validators=[MaxValueValidator(5), MinValueValidator(1)]
    )
    is_active = models.BooleanField(default=True, help_text="Only active testimonials will be shown on the site.")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Testimonial by {self.name}"



class TeamMember(models.Model):
    name = models.CharField(max_length=100)
    title = models.CharField(max_length=100, help_text="e.g., Co-Founder & CEO")
    avatar = models.ImageField(upload_to='team_avatars/', help_text="Image of the team member")
    linkedin_url = models.URLField(blank=True, help_text="Optional: Full URL to LinkedIn profile")
    twitter_url = models.URLField(blank=True, help_text="Optional: Full URL to Twitter/X profile")
    

    
    def __str__(self):
        return self.name



class BlogCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Blog Categories"

class BlogPost(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True, help_text="Leave blank to auto-generate from title.")
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blog_posts')
    category = models.ForeignKey(BlogCategory, on_delete=models.SET_NULL, null=True, blank=True)
    image = models.ImageField(upload_to='blog_images/', help_text="Featured image for the blog post.")
    excerpt = models.CharField(max_length=255, help_text="A short summary of the post.")
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)


class ContactSubmission(models.Model):
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True) # Optional field
    subject = models.CharField(max_length=200)
    message = models.TextField()
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Message from {self.first_name} {self.last_name} - {self.subject}'



class TrainingInquiry(models.Model):
    name = models.CharField(max_length=100)
    company_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    project_details = models.TextField()
    inquired_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Inquiry from {self.name} ({self.company_name})'
    

class CyberSecurityInquiry(models.Model):
    name = models.CharField(max_length=100)
    company_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    project_details = models.TextField()
    inquired_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Inquiry from {self.name} ({self.company_name})'
    

class WebDevInquiry(models.Model):
    name = models.CharField(max_length=100)
    company_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    project_details = models.TextField()
    inquired_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Inquiry from {self.name} ({self.company_name})'
    

class SolarPanelInquiry(models.Model):
    name = models.CharField(max_length=100)
    company_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    project_details = models.TextField()
    inquired_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Inquiry from {self.name} ({self.company_name})'
    


class CloudSolutionInquiry(models.Model):
    name = models.CharField(max_length=100)
    company_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    project_details = models.TextField()
    inquired_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Inquiry from {self.name} ({self.company_name})'
    


class SoftwareTestingInquiry(models.Model):
    name = models.CharField(max_length=100)
    company_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True)
    project_details = models.TextField()
    inquired_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Inquiry from {self.name} ({self.company_name})'