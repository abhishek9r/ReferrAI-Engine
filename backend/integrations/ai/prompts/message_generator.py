def message_generator_prompt(context: str) -> str:
    return f"""
Write a professional and concise referral or outreach message based on the following context. 
Keep it under 150 words. Be polite, direct, and highlight relevant strengths if provided.

Context:
{context}
"""
