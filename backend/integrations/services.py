from .models import IntegrationLog # pyre-ignore[21]
from companies.models import Company # pyre-ignore[21]
from applications.models import JobPosting, Application

def process_integration_payload(data, user=None):
    log = IntegrationLog.objects.create(
        source=data.get('source', 'manual'),
        raw_payload=data
    )

    company_name = data.get('company') or 'Unknown Company'
    company, _ = Company.objects.get_or_create(name=company_name)

    job = JobPosting.objects.create(
        company=company,
        role_title=data.get('role'),
        location=data.get('location'),
        description=data.get('description'),
        job_link=data.get('url'),
        external_job_id=data.get('external_job_id'),
        experience_required=data.get('experience_required'),
        skills=data.get('skills', []),
        source=data.get('source', 'manual'),
        raw_import_id=log
    )

    app_status = data.get('status', 'saved')
    if app_status not in ('saved', 'applied'):
        app_status = 'saved'

    date_applied = data.get('date_applied')

    if user and user.is_authenticated:
        app, created = Application.objects.get_or_create(
            user=user,
            job=job,
            defaults={
                'status': app_status,
                'applied_via': 'career_site' if data.get('source') == 'chrome' else 'manual',
                'date_applied': date_applied
            }
        )
        if not created:
            if app_status: app.status = app_status
            if date_applied: app.date_applied = date_applied
            app.save()

    log.processed = True
    log.extracted_company = company.name
    log.extracted_role = data.get('role')
    log.linked_job = job
    log.save()

    return job