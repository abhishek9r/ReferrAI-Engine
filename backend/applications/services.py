from datetime import date
from .models import Application

VALID_TRANSITIONS = {
    "saved": ["applied"],
    "applied": ["oa", "interview", "rejected"],
    "oa": ["interview", "rejected"],
    "interview": ["offer", "rejected"],
    "offer": [],
    "rejected": [],
}

def update_application_status(application, new_status):
    if new_status not in VALID_TRANSITIONS[application.status]:
        raise ValueError("Invalid status transition")

    application.status = new_status

    if new_status == "applied":
        application.date_applied = date.today()

    application.save()
    return application