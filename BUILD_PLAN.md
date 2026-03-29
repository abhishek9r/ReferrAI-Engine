The objective is to build the ReferrAl Engine incrementally while learning Django, the surrounding backend ecosystem, and system architecture. Each phase introduces a limited set of concepts and produces a working component of the system. By the end, the entire architecture you designed will exist.

The development sequence below is ordered so that core Django concepts are learned first, then REST APIs, then integrations, then AI features, and finally infrastructure and deployment.

Phase 0 – Environment and Tooling Foundation
Goal: create a stable development environment and understand the Python/Django tooling stack.

Tasks:

1. Install and configure Python 3.11+.
2. Install PostgreSQL locally.
3. Install Redis locally.
4. Install Node.js (for the React dashboard later).
5. Install Docker (used later for deployment).
6. Install developer tools:

   * black (code formatting)
   * ruff (linting)
   * pyright (type checking)

Project setup tasks:

1. Create a project directory called `applyforge`.
2. Initialize Git.
3. Create a virtual environment.
4. Install core packages:

```
django
djangorestframework
psycopg2-binary
python-dotenv
django-cors-headers
djangorestframework-simplejwt
```

Learning goals in this phase:

* Python virtual environments
* package management
* Git workflow
* environment variables

Deliverable:
A clean Python environment with a blank Django project running.

---

Phase 1 – Core Django Project Setup
Goal: learn Django fundamentals and build the base project structure.

Tasks:

1. Create the Django project

```
django-admin startproject applyforge
```

2. Run the server and verify Django works.

3. Create base apps:

```
python manage.py startapp core
python manage.py startapp companies
python manage.py startapp applications
python manage.py startapp contacts
python manage.py startapp resumes
python manage.py startapp integrations
python manage.py startapp notifications
python manage.py startapp analytics
python manage.py startapp utils
```

4. Register apps in `settings.py`.

5. Configure PostgreSQL in Django.

6. Configure `.env` environment loading.

7. Configure CORS for future React frontend.

8. Setup Django REST Framework.

Learning goals:

* Django project structure
* apps vs project
* settings configuration
* database configuration
* environment variables

Deliverable:
Django server running with PostgreSQL connected and modular apps created.

---

Phase 2 – Custom User System
Goal: implement the authentication foundation.

Concepts learned:

* Django custom user model
* authentication
* JWT

Tasks:

Create custom user model in `core/models.py`.

Fields:

* UUID id
* email
* full_name
* password
* is_active
* timestamps

Steps:

1. Extend `AbstractUser`.
2. Remove username.
3. Use email as login field.

Create migrations and migrate.

Then implement authentication APIs:

Endpoints:

```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
```

Use:

* Django REST Framework
* SimpleJWT

Deliverable:
User registration and login working via API.

---

Phase 3 – Company and Job Module
Goal: implement the job database.

Concepts learned:

* relational models
* foreign keys
* indexes
* serializers
* viewsets

Models:

Company
JobPosting

Fields match the architecture you defined.

Tasks:

1. Implement models.
2. Create migrations.
3. Create serializers.
4. Create viewsets.
5. Register routes.

Endpoints:

```
GET /api/companies
POST /api/companies

GET /api/jobs
POST /api/jobs
GET /api/jobs/{id}
```

Deliverable:
API that can create and list companies and jobs.

---

Phase 4 – Application Tracking Engine
Goal: implement the job application funnel.

Concepts learned:

* relational design
* business logic layer
* status workflows

Model:

Application

Fields:
status
applied_via
date_applied
follow_up_date

Endpoints:

```
POST /api/applications
GET /api/applications
PATCH /api/applications/{id}
```

Add logic:

Status transitions:
saved → applied → interview → offer / rejected

Deliverable:
Application tracking system working.

---

Phase 5 – Resume Engine Foundation
Goal: build resume parsing and versioning.

Concepts learned:

* file uploads
* background tasks later
* structured data extraction

Models:

ResumeProfile
ResumeVersion

Tasks:

1. Implement file upload endpoint.
2. Save file in MEDIA_ROOT.
3. Extract text using `pdfplumber`.
4. Store parsed JSON.

Endpoint:

```
POST /api/resumes/upload
```

Then implement resume version generation placeholder.

Deliverable:
Base resume upload and storage working.

---

Phase 6 – Integration Log System
Goal: implement the ingestion layer used by bots and extensions.

Concepts learned:

* integration design
* audit logs
* decoupled architecture

Model:

IntegrationLog

Fields:
source
raw_payload
processed
linked_job

Endpoints:

```
POST /api/import-job
```

Flow:

Chrome extension → IntegrationLog → JobPosting

Deliverable:
System can ingest raw external data.

---

Phase 7 – Chrome Extension Integration
Goal: connect browser to backend.

Concepts learned:

* Chrome extensions
* content scripts
* REST calls

Tasks:

Create extension:

Files:

manifest.json
background.js
content.js
popup.html
popup.js

Flow:

content.js extracts:

company
role
location
jd_text
url

POST to:

```
/api/import-job
```

Deliverable:
Clicking extension imports a job into the system.

---

Phase 8 – Telegram Bot Integration
Goal: allow job intake through Telegram.

Concepts learned:

* webhooks
* bot architecture
* event driven design

Tools:

python-telegram-bot

Tasks:

1. Create bot.
2. Setup webhook endpoint:

```
/api/integrations/telegram/webhook/
```

3. Store payload in IntegrationLog.
4. Parse message.
5. Create JobPosting.

Local development:

Use:

```
ngrok http 8000
```

Deliverable:
Sending a job description to Telegram creates a job in the database.

---

Phase 9 – AI Layer (OpenAI Integration)
Goal: generate messages and parse job descriptions.

Concepts learned:

* prompt engineering
* structured AI outputs

Features:

1. JD parser
2. Referral message generator
3. Resume tailoring

Endpoints:

```
POST /api/ai/generate-message
POST /api/ai/parse-job
POST /api/ai/tailor-resume
```

Store results in:

GeneratedMessage

Deliverable:
AI message generator working.

---

Phase 10 – Background Processing (Celery + Redis)
Goal: handle heavy AI and parsing tasks asynchronously.

Concepts learned:

* task queues
* distributed workers

Tasks:

Install:

```
celery
redis
django-celery-results
```

Move tasks:

* resume generation
* AI parsing
* message generation

Deliverable:
Async background worker processing tasks.

---

Phase 11 – Notification System
Goal: notify user of system events.

Model:

Notification

Triggers:

* job imported
* resume generated
* followup reminder
* message generated

Endpoints:

```
GET /api/notifications
PATCH /api/notifications/{id}
```

Deliverable:
Notification feed working.

---

Phase 12 – React Dashboard
Goal: build frontend UI.

Pages:

Dashboard
Jobs
Applications
Resume Manager
Messages
Analytics

Tech:

React
Axios
Tailwind

Deliverable:
Full dashboard for interacting with backend.

---

Phase 13 – Analytics Engine
Goal: build insights for applications.

Metrics:

Application funnel

saved → applied → interview → offer

Charts:

* applications per company
* conversion rate
* response time

Deliverable:
Analytics dashboard.

---

Phase 14 – Production Deployment
Goal: deploy the full system.

Tools:

Docker
Railway

Services:

Django API
PostgreSQL
Redis
Celery Worker

Environment variables configured.

Deliverable:
Live production system.

---
