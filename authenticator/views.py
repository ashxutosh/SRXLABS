from django.shortcuts import render
from .models import Certificate
from django.core.exceptions import ValidationError  # Import ValidationError

def verify_certificate(request):
    """
    Handles the certificate verification logic.

    - On a POST request, it retrieves the 'certificate_id' from the form.
    - It searches the database for a certificate with that ID.
    - It passes the result (certificate object, or an error/not-found message)
      to the template.
    """
    certificate = None
    error_message = None
    searched = False  # This flag tracks if a valid search was performed

    if request.method == 'POST':
        searched = True
        cert_id = request.POST.get('certificate_id', '').strip()
        
        if cert_id:
            try:
                # This is the database query to find the certificate.
                # It will now handle both invalid UUID formats and non-existent IDs.
                certificate = Certificate.objects.get(certificate_id=cert_id)
            except (Certificate.DoesNotExist, ValidationError):
                # If the ID is not found OR if the format is not a valid UUID,
                # the 'certificate' variable remains None.
                # The template will then show the "No certificate available" message.
                pass 
        else:
            # If the user clicks "Verify" with an empty input box
            error_message = "Please enter a Certificate ID."
            searched = False # An empty submission is not considered a valid search

    context = {
        'active_page': 'verify',
        'certificate': certificate,
        'error_message': error_message,
        'searched': searched,
    }
    return render(request, 'verify_certificate.html', context)

