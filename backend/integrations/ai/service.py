from integrations.ai.factory import get_ai_provider
from integrations.ai.prompts.job_parser import job_parser_prompt
from integrations.ai.prompts.message_generator import message_generator_prompt
from integrations.ai.prompts.resume_tailor import resume_tailor_prompt
from integrations.ai.prompts.resume_editor import resume_editor_prompt

class AIService:

    def __init__(self):
        self.provider = get_ai_provider()

    def parse_job(self, jd_text: str):
        prompt = job_parser_prompt(jd_text)
        return self.provider.generate_json(prompt)

    def generate_message(self, context: str):
        prompt = message_generator_prompt(context)
        return self.provider.generate_text(prompt)

    def tailor_resume(self, resume_data: str, job_data: str):
        prompt = resume_tailor_prompt(resume_data, job_data)
        return self.provider.generate_text(prompt)

    def generate_resume_field(self, field_name: str, content: str):
        prompt = resume_editor_prompt(field_name, content)
        return self.provider.generate_text(prompt)
