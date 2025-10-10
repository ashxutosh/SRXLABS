from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('about/', views.about, name='about'),
    path('services/', views.services, name='services'),
    path('courses/', views.courses, name='courses'),
    path('blogs/', views.blogs, name='blogs'),
    path('blogs/<slug:slug>/', views.blogs_detail, name='blogs_detail'),
    path('careers/', views.careers, name='careers'),
    path('contact/', views.contact, name='contact'),
    path('privacy-policy/', views.privacy_policy, name='privacy_policy'),
    path('terms-of-service/', views.terms_of_service, name='terms_of_service'),
    
    # URLs for specific service pages
    path('services/cybersecurity/', views.cybersecurity, name='cybersecurity'),
    path('services/solar/', views.solar, name='solar'),
    path('services/web-development/', views.web_development, name='web_development'),
    path('services/software-testing/', views.software_testing, name='software_testing'),
    path('services/ed-tech/', views.ed_tech, name='ed_tech'),
    path('services/cloud-solutions/', views.cloud_solutions, name='cloud_solutions'),
]
