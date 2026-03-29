def resume_tailor_prompt(resume_data: str, job_data: str) -> str:
    return f"""
Tailor the following resume data to match the provided job description.
Highlight relevant experience and skills that match the job requirements.

Original Resume Data:
{resume_data}

Job Description Data:
{job_data}

Provide the tailored resume content keeping a professional format.
"""
