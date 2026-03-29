def job_parser_prompt(text: str) -> str:
    return f"""
Extract structured data from the following job description.

Job Description:
{text}

Return JSON strictly matching this schema, without any markdown formatting or explanations:
{{
  "company": "string",
  "role": "string",
  "location": "string",
  "skills": ["string", "string"]
}}
"""
