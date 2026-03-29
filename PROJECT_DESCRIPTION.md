# ReferrAI-Engine
## AI-Powered Job Application & Outreach Management System

> A centralized outreach CRM tailored for tech job hunting — combiniDng application tracking, referral management, AI-assisted message generation, automated import from multiple sources (Chrome Extension, Telegram Bot), resume tailoring, and analytics into a single system.

---

## Objective

Design and build a full-fledged web system that centralizes job applications, referral outreach, message generation, tracking, analytics, and export capabilities.

> **Note:** LinkedIn messaging will **not** be automated. The system provides AI-assisted message generation and integrates with Gmail scheduling for manual outreach only.

---

## High-Level System Architecture

The architecture separates core business logic from external integration via a modular design pattern.

```text
       External Clients
------------------------------
| Chrome Extension (local)   |
| Telegram Bot               |
| Manual Dashboard Entry     |
------------------------------
             ↓
      Django REST API
             ↓
    Core Business Layer  <--- App Logic, Analytics, Tracking
             ↓
    PostgreSQL Database
             ↓
   File Storage (Local/Cloud)
             ↓
  Dashboard (React Frontend)
```

**Asynchronous Layer:**
- **Celery Worker & Redis Broker:** Handles heavy processing (Resume parsing, AI generation).

**AI & File Processing Layer:**
- **OpenAI API:** Powers message generation and resume tailoring.
- **`python-docx`, `pdfplumber`, `WeasyPrint`:** Handles document parsing and PDF generation.

**Deployment Architecture (Flexible):**
- **Local:** Localhost, SQLite/Local Postgres, Local Redis, `ngrok` for Telegram Webhook.
- **Production:** Railway / Render (PostgreSQL plugin, Redis plugin). Environment-driven config via `.env`. No architectural rewrite needed between local and prod.

---

## Core Backend Architecture (Django)

**Structure:**
```
ReferrAI-Engine/
├── core/
├── applications/
├── companies/
├── contacts/
├── resumes/
├── integrations/
│   ├── base_handler.py
│   ├── telegram/
│   └── future_whatsapp/
├── notifications/
├── analytics/
└── utils/
```

**Separation Principle:** The integration layer is isolated. Telegram/Chrome inputs flow through `/api/integrations/` and generate a unified `IntegrationLog` before hitting core models, allowing easy future adoption of WhatsApp, Slack, or email parsing.

---

## Integration Architecture

### 1. Telegram Bot
- **Tech:** `python-telegram-bot` or `aiogram`, Webhook-based.
- **Flow:** User sends JD text/link → Webhook endpoint → Stores in `IntegrationLog` → Parses via OpenAI → Creates `JobPosting` & `Notification`.
- **Local Dev:** Handled via `ngrok` tunneling to `localhost:8000`.

### 2. Chrome Extension (Local First)
- **Tech:** Manifest V3, pure JS, Fetch API.
- **Cost:** Free development and local deployment.
- **Flow:** User clicks extension on job page → `content.js` extracts details → POST to `/api/import-job/` → Stores in `IntegrationLog` → Creates `JobPosting` & `Notification`.
- **Config:** `BASE_URL` managed via `chrome.storage.sync` (Localhost vs Production).

---

## Resume Tailoring Engine & Email Scheduling

### Resume Engine Flow
1. Base Resume Upload → Extracted by `pdfplumber`.
2. Stored as structured `ResumeProfile`.
3. Job Description parsed from Application link.
4. AI Optimizer generates tailored content via OpenAI.
5. `ResumeVersion` instance created (links to PDF file paths in `MEDIA_ROOT` or S3).

### Email Scheduling
**Strategy:** Free and highly reliable Gmail integration.
- System generates email draft via AI.
- System opens Gmail compose window via mailto/API link.
- User manually reviews and clicks "Schedule Send" in Gmail.
- *Why?* Avoids complex SMTP servers, cron jobs, and 24/7 server requirements on free hosting tiers. Database only stores the `GeneratedMessage` draft.

---

## Database Design

The database is divided into logical modules. Optimization includes UUID primary keys, JSONFields for unstructured data (`tech_stack`, parsed resumes, bot payloads), and specific indexes for quick filtering.

### 1. Core User & Auth Module

#### `User` (Custom Django Auth Model)
| Field                       | Type      | Notes  |
| --------------------------- | --------- | ------ |
| `id`                        | UUID / PK |        |
| `email`                     | string    | Unique |
| `full_name`                 | string    |        |
| `password`                  | string    | Hashed |
| `is_active`                 | boolean   |        |
| `created_at` / `updated_at` | datetime  |        |

### 2. Company & Job Module

#### `Company`
| Field                               | Type      | Notes     |
| ----------------------------------- | --------- | --------- |
| `id`                                | UUID / PK |           |
| `name`                              | string    | *Indexed* |
| `industry` / `website` / `location` | string    |           |
| `tech_stack`                        | JSONField |           |
| `notes`                             | text      |           |
| `created_at`                        | datetime  |           |

#### `JobPosting`
| Field                     | Type                | Notes                                                           |
| ------------------------- | ------------------- | --------------------------------------------------------------- |
| `id`                      | UUID / PK           |                                                                 |
| `company_id`              | FK → Company        | *Indexed*                                                       |
| `role_title` / `location` | string              |                                                                 |
| `job_link`                | URL                 |                                                                 |
| `job_type`                | enum                | full_time / internship / contract                               |
| `salary_range`            | string              |                                                                 |
| `description`             | text                |                                                                 |
| `source`                  | enum                | telegram / chrome / manual / linkedin / career_site. *Indexed*. |
| `raw_import_id`           | FK → IntegrationLog | Nullable                                                        |
| `created_at`              | datetime            | *Indexed*                                                       |

### 3. Application Tracking Module

#### `Application` (Core Funnel)
| Field                       | Type               | Notes                                                           |
| --------------------------- | ------------------ | --------------------------------------------------------------- |
| `id`                        | UUID / PK          |                                                                 |
| `user_id`                   | FK → User          |                                                                 |
| `job_id`                    | FK → JobPosting    |                                                                 |
| `status`                    | enum               | saved / applied / oa / interview / rejected / offer. *Indexed*. |
| `applied_via`               | enum               | career_site / referral / email / walkin                         |
| `date_applied`              | date               | *Indexed*                                                       |
| `follow_up_date`            | date               | *Indexed*                                                       |
| `response_date`             | date               |                                                                 |
| `resume_version_id`         | FK → ResumeVersion | Nullable                                                        |
| `notes`                     | text               |                                                                 |
| `created_at` / `updated_at` | datetime           |                                                                 |

### 4. Resume Engine Module

#### `ResumeProfile`
| Field                | Type      | Notes                    |
| -------------------- | --------- | ------------------------ |
| `id`                 | UUID / PK |                          |
| `user_id`            | FK → User |                          |
| `original_file_path` | string    |                          |
| `parsed_data`        | JSONField | Structure extracted text |
| `created_at`         | datetime  |                          |

#### `ResumeVersion`
| Field                 | Type             | Notes            |
| --------------------- | ---------------- | ---------------- |
| `id`                  | UUID / PK        |                  |
| `application_id`      | FK → Application | 1:1 relationship |
| `version_name`        | string           |                  |
| `tailored_for_role`   | string           |                  |
| `generated_file_path` | string           |                  |
| `ai_summary`          | text             |                  |
| `created_at`          | datetime         |                  |

### 5. AI Messaging Module

#### `MessageTemplate`
| Field                                | Type      | Notes                            |
| ------------------------------------ | --------- | -------------------------------- |
| `id`                                 | UUID / PK |                                  |
| `template_type`                      | enum      | referral / cold_email / followup |
| `subject_template` / `body_template` | text      |                                  |
| `created_at`                         | datetime  |                                  |

#### `GeneratedMessage`
| Field                                        | Type             | Notes                            |
| -------------------------------------------- | ---------------- | -------------------------------- |
| `id`                                         | UUID / PK        |                                  |
| `application_id`                             | FK → Application |                                  |
| `contact_name` / `contact_email`             | string           |                                  |
| `subject` / `generated_body` / `edited_body` | text             |                                  |
| `message_type`                               | enum             | referral / cold_email / followup |
| `status`                                     | enum             | draft / copied / sent_manual     |
| `created_at`                                 | datetime         |                                  |

*(Note: Scheduling data is intentionally excluded as the system defers to Gmail scheduling to minimize server overhead).*

### 6. Integration Module (External Ingestion)

#### `IntegrationLog`
| Field                                  | Type            | Notes                               |
| -------------------------------------- | --------------- | ----------------------------------- |
| `id`                                   | UUID / PK       |                                     |
| `source`                               | enum            | telegram / chrome / future_whatsapp |
| `raw_payload`                          | JSONField       | Raw incoming data                   |
| `processed`                            | boolean         |                                     |
| `extracted_company` / `extracted_role` | string          |                                     |
| `linked_job_id`                        | FK → JobPosting | Nullable                            |
| `created_at`                           | datetime        |                                     |

### 7. Notification & Contact Modules

#### `Notification`
| Field               | Type        | Notes                                                              |
| ------------------- | ----------- | ------------------------------------------------------------------ |
| `id`                | UUID / PK   |                                                                    |
| `user_id`           | FK → User   |                                                                    |
| `type`              | enum        | job_imported / followup_due / resume_generated / message_generated |
| `title` / `message` | string/text |                                                                    |
| `related_object_id` | UUID        | Polymorphic link                                                   |
| `is_read`           | boolean     | Dashboard bell icon flag                                           |
| `created_at`        | datetime    |                                                                    |

#### `Contact` (Referral Targets)
| Field                                             | Type         | Notes                               |
| ------------------------------------------------- | ------------ | ----------------------------------- |
| `id`                                              | UUID / PK    |                                     |
| `company_id`                                      | FK → Company |                                     |
| `name` / `email` / `linkedin_url` / `designation` | string       |                                     |
| `relationship_type`                               | enum         | recruiter / engineer / hr / manager |
| `last_contacted`                                  | datetime     |                                     |
| `created_at`                                      | datetime     |                                     |

---

## Complete Technology Map

| Domain                 | Tools                                              |
| ---------------------- | -------------------------------------------------- |
| **Backend Framework**  | Django, Django REST Framework, Python 3.11+        |
| **Database**           | PostgreSQL                                         |
| **Async / Task Queue** | Celery, Redis                                      |
| **Frontend**           | React, Axios, Tailwind / MUI                       |
| **AI Integration**     | OpenAI API                                         |
| **File Processing**    | `pdfplumber`, `python-docx`, `WeasyPrint`          |
| **Bot Integration**    | `python-telegram-bot` / `aiogram`, `ngrok` (local) |
| **Browser Extension**  | Chrome / Manifest v3, JS Fetch API                 |
| **Auth & Config**      | JWT (SimpleJWT), `python-dotenv`                   |
| **DevOps / Hosting**   | Docker, Railway / Render, GitHub                   |
| **Dev Tools**          | Pyright, Black, Ruff                               |
