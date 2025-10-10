from django.shortcuts import render , get_object_or_404 ,redirect
from django.contrib import messages
from .models import Stat, Course, Testimonial , TeamMember , BlogPost, BlogCategory , ContactSubmission , TrainingInquiry ,CyberSecurityInquiry , WebDevInquiry , SolarPanelInquiry, SoftwareTestingInquiry , CloudSolutionInquiry ,ContactSubmission # Make sure to import your model

# Each function renders a specific page and passes a context variable 
# to highlight the active link in the navigation bar.


def home(request):
    # Fetch data for all three sections
    stats = Stat.objects.all()
    featured_courses = Course.objects.filter(is_featured=True)[:3] # Show up to 3 featured courses
    testimonials = Testimonial.objects.filter(is_active=True).order_by('-created_at')

    context = {'active_page': 'home',
        'stats': stats,
        'featured_courses': featured_courses,
        'testimonials': testimonials,
    }
    return render(request, 'home.html', context)

def about(request):
    """Renders the about us page."""
    # FIX 1: Variable name changed to lowercase 'team_members' for consistency.
    team_members = TeamMember.objects.all()
    
    context = {
        'active_page': 'about',
        # FIX 2: Context key changed to lowercase 'team_members' to match the template.
        'team_members': team_members
    }
    return render(request, 'about.html', context)

def services(request):
    """Renders the main services page."""
    context = {'active_page': 'services'}
    return render(request, 'services.html', context)


def courses(request):
    """Renders the courses page by fetching all course objects."""
    all_courses = Course.objects.all()  # Fetches all courses from the database
    context = {
        'active_page': 'courses',
        'courses': all_courses,       # Passes the courses to the template
    }
    return render(request, 'courses.html', context)
def courses(request):
    """Renders the courses page by fetching all course objects."""
    all_courses = Course.objects.all()  # Fetches all courses from the database
    context = {
        'active_page': 'courses',
        'courses': all_courses,       # Passes the courses to the template
    }
    return render(request, 'courses.html', context)

def blogs(request):
    """
    Renders the main blog page, showing a list of all posts.
    """
    blog_posts = BlogPost.objects.all()
    context = {
        'active_page': 'blogs',
        'blog_posts': blog_posts,
    }
    return render(request, 'blogs.html', context)

def blogs_detail(request, slug):
    """
    Renders the detail page for a single blog post, identified by its slug.
    """
    post = get_object_or_404(BlogPost, slug=slug)
    context = {
        'active_page': 'blogs',  # Keep the 'blogs' link active in the nav
        'post': post,
    }
    return render(request, 'blogs_detail.html', context)

def careers(request):
    """Renders the careers page."""
    context = {'active_page': 'careers'}
    return render(request, 'careers.html', context)
# your_app/views.py

from django.shortcuts import render, redirect
from django.contrib import messages
from .models import ContactSubmission # Make sure to import your model

def contact(request):
    """
    Renders the contact page and handles form submission.
    """
    # This block handles the form submission (POST request)
    if request.method == 'POST':
        # 1. Get the data from the form
        first_name = request.POST.get('first-name')
        last_name = request.POST.get('last-name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        subject = request.POST.get('subject')
        message_text = request.POST.get('message')

        # 2. Save the data to the database
        ContactSubmission.objects.create(
            first_name=first_name,
            last_name=last_name,
            email=email,
            phone=phone,
            subject=subject,
            message=message_text
        )

        # 3. Add a success message to show the user
        messages.success(request, 'Message sent! We will contact you in a few days.')

        # 4. Redirect to the same page to prevent re-submission
        return redirect('contact') # 'contact' should be the name from your urls.py

    # This part handles just displaying the page (GET request)
    # Your original code was perfect for this.
    context = {'active_page': 'contact'}
    return render(request, 'contact.html', context)

def privacy_policy(request):
    """Renders the privacy policy page."""
    context = {'active_page': 'privacy'} 
    return render(request, 'privacy_policy.html', context)

def terms_of_service(request):
    """Renders the terms of service page."""
    context = {'active_page': 'terms'}
    return render(request, 'terms_of_service.html', context)

# Specific Service Pages
def cybersecurity(request):
    if request.method == 'POST':
        # Get data from the form
        name = request.POST.get('name')
        company_name = request.POST.get('company-name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        project_details = request.POST.get('project-details')

        # Save to the database
        CyberSecurityInquiry.objects.create(
            name=name,
            company_name=company_name,
            email=email,
            phone=phone,
            project_details=project_details
        )
        
        # Add a success message
        messages.success(request, 'Your inquiry has been submitted! Our specialists will be in touch soon.')
        
        # Redirect to the same page
        return redirect('cybersecurity')
    context = {'active_page': 'cybersecurity'}
    return render(request, 'cybersecurity.html', context)

def solar(request):
    if request.method == 'POST':
        # Get data from the form
        name = request.POST.get('name')
        company_name = request.POST.get('company-name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        project_details = request.POST.get('project-details')

        # Save to the database
        SolarPanelInquiry.objects.create(
            name=name,
            company_name=company_name,
            email=email,
            phone=phone,
            project_details=project_details
        )
        
        # Add a success message
        messages.success(request, 'Your inquiry has been submitted! Our specialists will be in touch soon.')
        
        # Redirect to the same page
        return redirect('solar')
    context = {'active_page': 'solar'}
    return render(request, 'solar.html', context)

def web_development(request):
    if request.method == 'POST':
        # Get data from the form
        name = request.POST.get('name')
        company_name = request.POST.get('company-name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        project_details = request.POST.get('project-details')

        # Save to the database
        WebDevInquiry.objects.create(
            name=name,
            company_name=company_name,
            email=email,
            phone=phone,
            project_details=project_details
        )
        
        # Add a success message
        messages.success(request, 'Your inquiry has been submitted! Our specialists will be in touch soon.')
        
        # Redirect to the same page
        return redirect('web_development')
    context = {'active_page': 'web_development'}
    return render(request, 'web_development.html', context)

def software_testing(request):
    if request.method == 'POST':
        # Get data from the form
        name = request.POST.get('name')
        company_name = request.POST.get('company-name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        project_details = request.POST.get('project-details')

        # Save to the database
        SoftwareTestingInquiry.objects.create(
            name=name,
            company_name=company_name,
            email=email,
            phone=phone,
            project_details=project_details
        )
        
        # Add a success message
        messages.success(request, 'Your inquiry has been submitted! Our specialists will be in touch soon.')
        
        # Redirect to the same page
        return redirect('software_testing')
    context = {'active_page': 'software_testing'}
    return render(request, 'software_testing.html', context)


def ed_tech(request):
    if request.method == 'POST':
        # Get data from the form
        name = request.POST.get('name')
        company_name = request.POST.get('company-name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        project_details = request.POST.get('project-details')

        # Save to the database
        TrainingInquiry.objects.create(
            name=name,
            company_name=company_name,
            email=email,
            phone=phone,
            project_details=project_details
        )
        
        # Add a success message
        messages.success(request, 'Your inquiry has been submitted! Our specialists will be in touch soon.')
        
        # Redirect to the same page
        return redirect('ed_tech')
    context = {'active_page': 'ed_tech'}
    return render(request, 'ed_tech.html', context)

def cloud_solutions(request):
    if request.method == 'POST':
        # Get data from the form
        name = request.POST.get('name')
        company_name = request.POST.get('company-name')
        email = request.POST.get('email')
        phone = request.POST.get('phone')
        project_details = request.POST.get('project-details')

        # Save to the database
        CloudSolutionInquiry.objects.create(
            name=name,
            company_name=company_name,
            email=email,
            phone=phone,
            project_details=project_details
        )
        
        # Add a success message
        messages.success(request, 'Your inquiry has been submitted! Our specialists will be in touch soon.')
        
        # Redirect to the same page
        return redirect('cloud_solutions')
    context = {'active_page': 'cloud_solutions'}
    return render(request, 'cloud_solutions.html', context)