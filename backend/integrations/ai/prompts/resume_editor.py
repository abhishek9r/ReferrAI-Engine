def resume_editor_prompt(field_name, content):
    return f"""
    You are an expert resume writer.
    Polish the following content for the resume field: {field_name}.
    Make it professional, concise, and impact-oriented using action verbs.
    If it's an experience or project description, use bullet points.
    
    Content to polish:
    {content}
    
    Polished Content:
    """
