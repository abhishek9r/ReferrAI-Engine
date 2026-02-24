# ReferrAI-Engine
ReferrAl Engine  is a full-stack AI-powered job application and outreach management system designed for technical professionals who want structured, data-driven job search operations.
Below is a complete, production-style project description followed by a full README file.
---

The system centralizes:

• Job application tracking
• Referral outreach management
• AI-generated personalized messages
• Follow-up scheduling
• Analytics and conversion tracking
• Resume version management
• Career website application logging
• CSV import/export

Unlike simple trackers or spreadsheets, ApplyForge functions as a lightweight personal CRM and analytics engine tailored specifically for job hunting workflows.

Problem Statement

Job applications are typically managed using scattered spreadsheets, email threads, LinkedIn messages, and manual reminders. This leads to:

• Lost follow-ups
• No performance tracking
• Poor personalization
• Low response rates
• No measurable conversion metrics

ApplyForge solves this by introducing a structured workflow system backed by analytics and AI-assisted personalization.

Core Objectives

1. Centralize all job-related activities in one system.
2. Improve outreach quality using AI-generated personalization.
3. Track application funnel metrics.
4. Enable structured follow-ups.
5. Maintain resume and message version control.
6. Provide exportable structured data.

System Architecture

Client (React or Django Templates)
→ Django REST API
→ PostgreSQL
→ Celery (async tasks)
→ Redis (task queue + caching)
→ OpenAI API (message generation)

Technology Stack

Backend:

* Python 3.11+
* Django
* Django REST Framework
* PostgreSQL
* Celery
* Redis

Frontend:

* React (recommended) or Django Template Engine
* Axios
* Tailwind or Material UI

AI Integration:

* OpenAI API (for dynamic message generation)

Deployment:

* Docker
* Nginx
* Railway / Render / VPS
---
## Features

### 1. Application Tracking

* Track job applications by company and role
* Status pipeline (Saved, Applied, OA, Interview, Rejected, Offer)
* Kanban-style workflow support
* Resume version tagging
* Notes and attachments

### 2. Company & Contact Management

* Store company profiles
* Track tech stacks
* Manage recruiter and engineer contacts
* Log last interaction date
* Referral mapping

### 3. AI Message Generation

* Generate referral messages
* Generate cold emails
* Generate follow-up emails
* Editable drafts before sending
* Context-aware personalization using:

  * Company tech stack
  * Role description
  * User profile
  * Project highlights

### 4. Career Website Logging

* Log applications submitted through:

  * Company portals
  * Workday
  * Naukri
  * Indeed
  * Walk-ins
* Add proof or notes
* Schedule follow-ups

### 5. Follow-Up System

* Set follow-up dates
* Dashboard reminders
* Auto-generate follow-up draft
* Email send option (manual trigger)

### 6. Analytics Dashboard

* Total applications
* Response rate
* Interview conversion %
* Offer conversion %
* Source performance
* Weekly/monthly trend graphs

### 7. CSV Import / Export

Export:

* Applications
* Companies
* Contacts
* Analytics summary

Import:

* Job leads
* Company list
* Contact data

---

## System Architecture

Frontend → Django REST API → PostgreSQL
Celery → Redis (Async Task Queue)
OpenAI API → AI Message Engine

---

## Database Schema (Core Models)

User

* id
* name
* email
* password

Company

* id
* name
* industry
* website
* tech_stack
* location
* notes

JobPosting

* id
* company (FK)
* role
* job_link
* source
* salary_range
* location
* description
* date_posted

Application

* id
* job (FK)
* status
* applied_via
* date_applied
* follow_up_date
* resume_version
* notes

Contact

* id
* company (FK)
* name
* designation
* email
* linkedin_url
* relationship_type
* last_contacted

GeneratedMessage

* id
* application (FK)
* contact (FK)
* generated_text
* edited_text
* status

EmailLog

* id
* application
* subject
* body
* sent_at
* status

---

## Installation

### 1. Clone Repository

git clone [https://github.com/yourusername/applyforge.git](https://github.com/yourusername/applyforge.git)
cd applyforge

### 2. Create Virtual Environment

python -m venv venv
source venv/bin/activate  (Windows: venv\Scripts\activate)

### 3. Install Dependencies

pip install -r requirements.txt

### 4. Setup Environment Variables

Create .env file:

DEBUG=True
SECRET_KEY=your_secret_key
DATABASE_URL=postgresql://user:password@localhost:5432/applyforge
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=your_openai_key

### 5. Run Migrations

python manage.py migrate

### 6. Create Superuser

python manage.py createsuperuser

### 7. Start Server

python manage.py runserver

### 8. Start Celery Worker

celery -A applyforge worker --loglevel=info

---

## API Endpoints (Example)

GET /api/applications
POST /api/applications
GET /api/companies
POST /api/messages/generate
POST /api/export/csv

---

## AI Message Generation Flow

1. User selects application + contact
2. System builds structured prompt:

   * Role
   * Company
   * Tech stack
   * User projects
3. Prompt sent to OpenAI
4. Draft message returned
5. User edits
6. User copies or sends email

---

## Security Considerations

* API keys stored in environment variables
* JWT authentication
* CSRF protection
* Rate limiting AI calls
* File validation for CSV uploads
* Email credentials encrypted

---

## Future Enhancements

* Chrome extension to import jobs directly
* Resume keyword matching engine
* Job description similarity scoring
* Rejection analytics dashboard
* SaaS multi-user mode
* Interview question tracking
* Offer comparison module
---

Choose the next step and we proceed systematically.
