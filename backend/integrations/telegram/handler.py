from companies.models import Company
from applications.models import JobPosting
from notifications.models import Notification
from .parser import parse_job_from_text

# In phase 8, we handle JobPosting using applications App
def handle_telegram_message(log):
    data = log.raw_payload

    try:
        message = data.get("message", {})
        text = message.get("text", "")

        parsed_data = parse_job_from_text(text)
        company_name = parsed_data["company_name"]
        role = parsed_data["role"]

        # Create company
        company, _ = Company.objects.get_or_create(name=company_name)

        # Create job
        job = JobPosting.objects.create(
            company=company,
            role_title=role,
            description=text,
            source="telegram",
            raw_import_id=log.id
        )

        # Create notification
        Notification.objects.create(
            user_id=1,  # replace later with real user mapping
            type="job_imported",
            title="Job Imported from Telegram",
            message=f"{role} at {company_name}",
            related_object_id=job.id
        )

        log.processed = True
        log.linked_job = job
        log.extracted_company = company_name
        log.extracted_role = role
        log.save()

    except Exception as e:
        print("Telegram processing error:", e)
