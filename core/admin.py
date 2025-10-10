from django.contrib import admin
from .models import Stat, Course, Testimonial , TeamMember , BlogPost, BlogCategory , ContactSubmission , TrainingInquiry ,CyberSecurityInquiry , WebDevInquiry , SolarPanelInquiry, SoftwareTestingInquiry , CloudSolutionInquiry

@admin.register(Stat)
class StatAdmin(admin.ModelAdmin):
    list_display = ('title', 'value', 'order')
    list_editable = ('order',)

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('title', 'price', 'original_price', 'rating', 'is_featured', 'enrollment_link')
    list_filter = ('is_featured',)
    search_fields = ('title', 'description')
    list_editable = ('is_featured',)

@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ('name', 'title', 'rating', 'is_active', 'created_at')
    list_filter = ('is_active', 'rating')
    search_fields = ('name', 'quote')
    list_editable = ('is_active', 'rating')


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ('name', 'title')



@admin.register(BlogCategory)
class BlogCategoryAdmin(admin.ModelAdmin):
    list_display = ('name',)

@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'category', 'created_at')
    list_filter = ('category', 'author', 'created_at')
    search_fields = ('title', 'content')
    prepopulated_fields = {'slug': ('title',)}



@admin.register(ContactSubmission)
class ContactSubmissionAdmin(admin.ModelAdmin):
    list_display = ('subject', 'first_name', 'last_name', 'email', 'submitted_at')
    list_filter = ('submitted_at',)
    search_fields = ('first_name', 'last_name', 'email', 'subject', 'message')
    readonly_fields = ('submitted_at',)



@admin.register(TrainingInquiry)
class TrainingInquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'company_name', 'email', 'inquired_at')
    list_filter = ('inquired_at',)
    search_fields = ('name', 'company_name', 'email', 'project_details')


@admin.register(CloudSolutionInquiry)
class CloudSolutionInquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'company_name', 'email', 'inquired_at')
    list_filter = ('inquired_at',)
    search_fields = ('name', 'company_name', 'email', 'project_details')


@admin.register(CyberSecurityInquiry)
class CyberSecurityInquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'company_name', 'email', 'inquired_at')
    list_filter = ('inquired_at',)
    search_fields = ('name', 'company_name', 'email', 'project_details')


@admin.register(WebDevInquiry)
class WebDevInquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'company_name', 'email', 'inquired_at')
    list_filter = ('inquired_at',)
    search_fields = ('name', 'company_name', 'email', 'project_details')


@admin.register(SoftwareTestingInquiry)
class SoftwareTestingInquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'company_name', 'email', 'inquired_at')
    list_filter = ('inquired_at',)
    search_fields = ('name', 'company_name', 'email', 'project_details')


@admin.register(SolarPanelInquiry)
class SolarPanelInquiryAdmin(admin.ModelAdmin):
    list_display = ('name', 'company_name', 'email', 'inquired_at')
    list_filter = ('inquired_at',)
    search_fields = ('name', 'company_name', 'email', 'project_details')