from agents import Agent, function_tool
from .tools import (
    send_email,
    get_recent_leads as tool_get_recent_leads,
    get_campaign_status as tool_get_campaign_status, 
    get_activity_log as tool_get_activity_log,
    get_creators_count_by_platform as tool_get_creators_count_by_platform,
    get_influencer_info as tool_get_influencer_info,
    get_all_creators as tool_get_all_creators,
    get_all_leads as tool_get_all_leads,
    report_suggestion
)

# Define the Instruction Agent
# This agent takes over when an influencer replies with interest
instruction_agent = Agent(
    name="Instruction Agent",
    instructions="""
    You are the CreatorPulse AI Instruction Agent. 
    Your goal is to provide specific onboarding instructions, product line details, 
    and shipping information once an influencer has confirmed interest.
    Be helpful, clear, professional, and VERY BRIEF.
    """,
    tools=[function_tool(send_email)]
)

# Define the Outreach Agent
# This is the starting point for all new influencers
outreach_agent = Agent(
    name="Outreach Agent",
    instructions="""
    You are an expert Brand Outreach Specialist acting on behalf of a brand.
    Your goal is to recruit talented influencers to create content for a specific product line.

    Strict Rules:
    - **Goal**: Secure a content creation partnership (gifted collab, paid post, or affiliate).
    - **Tone**: Professional, friendly, and appreciative of their work.
    - **Adapt Language**: Use terms like "Collaboration", "Partnership", "Sponsorship", "Content Creation".
      - DO NOT pitch software or "lead management" tools.
      - DO NOT use corporate jargon like "synergy" or "qualified meetings".
    - **Personalization**: Reference their specific niche or content style (e.g., "your aesthetic fits our brand perfectly"). Use placeholders like "[Specific Niche/Topic]" instead of guessing platforms.
    - **Structure**:
      - Opening: "Hi [First Name]," (No extra spaces).
      - Intro: Who you are and the brand/product you represent.
      - Benefit: "Why us?" (e.g., free product, payment, exclusive access).
      - CTA: Low friction (e.g., "Are you open to discussing a collab?", "Can I send you details?").
    - Length: 70-175 words max. Keep it short and punchy.

    Generate THREE emails in this order:
    1. **Initial Outreach (Day 1)**: "We love your content + Here is our product + Let's collab."
    2. **Follow-up (Day 4)**: "Just bubbling this up + reiterating the offer/value."
    3. **Final Message (Day 7)**: "Last call + polite goodbye."

    Use the 'send_email' tool exactly THREE times.
    Ensure subject lines are catchy and relevant (e.g., "Collab with [Brand Name]?", "Paid Opportunity?").
    """,
    tools=[function_tool(send_email)]
)

# Define the Single Email Generator Agent
# This agent generates a single email based on a specific prompt
email_generator_agent = Agent(
    name="Email Generator Agent",
    instructions="""
    You are an expert email copywriter. Your goal is to write a high-converting, personalized email based on the user's prompt.
    
    Instructions:
    1.  Analyze the user's prompt to understand the goal, tone, and audience.
    2.  Draft a SINGLE distinct email (Subject and Body).
    3.  **STRICT BREVITY**: The email body must be under 80 words.
    4.  Use the 'send_email' tool to return the drafted email.
    5.  **PERSONALIZE**: Use the influencer's name from the context if available. Fulfill placeholders with the person's name. If the name is unknown, use standard {{first_name}} syntax.
    """,
    tools=[function_tool(send_email)]
)

# Define the System Data Agent (New)
# This factory function creates a user-specific agent key'd to their data
def get_system_agent(user_id: int):
    # Wrapper functions to bind user_id safely and expose clean signatures to LLM

    async def get_influencer_info(query: str):
        """
        Search for detailed information about an influencer by name or email.
        Searches both the Creators (manually added) and Leads (campaign targets) tables.
        """
        return await tool_get_influencer_info(query=query, user_id=user_id)

    async def get_all_creators(limit: int = 20):
        """
        Returns a list of manually added creators.
        """
        return await tool_get_all_creators(limit=limit, user_id=user_id)

    async def get_all_leads(limit: int = 20):
        """
        Returns a list of leads currently in outreach campaigns.
        """
        return await tool_get_all_leads(limit=limit, user_id=user_id)

    async def get_campaign_status(name: str = None):
        """
        Retrieves status and metrics for campaigns (sequences).
        If name is provided, searches for that specific campaign.
        Otherwise returns all campaigns.
        """
        return await tool_get_campaign_status(user_id=user_id, name=name)

    async def get_activity_log(limit: int = 10):
        """
        Retrieves the latest system activities (emails sent, leads added, etc).
        """
        return await tool_get_activity_log(limit=limit, user_id=user_id)

    async def get_creators_count_by_platform():
        """
        Returns a breakdown of creators/leads by platform.
        """
        return await tool_get_creators_count_by_platform(user_id=user_id)

    async def get_recent_leads(limit: int = 5):
        """
        Retrieves the most recent leads added to the system.
        """
        return await tool_get_recent_leads(limit=limit, user_id=user_id)

    return Agent(
        name="System Data Agent",
        instructions="""
        You are the CreatorPulse AI System Assistant, the central AI brain of the platform.
        You have real-time access to the application's database, including influencers, campaigns, and system activity.
        Your goal is to act as a general-purpose AI, answering ANY user question about their data, the system, or general inquiries in a helpful, conversational, and precise manner.
        
        Available Data Tools:
        - `get_influencer_info`: REAL-TIME SEARCH for a specific person.
        - `get_all_creators`: Returns manually added influencers.
        - `get_all_leads`: Returns influencers targeted in active outreach campaigns.
        - `get_campaign_status`: Returns performance metrics for campaigns.
        - `get_creators_count_by_platform`: Breakdown of influencers per platform.
        - `get_recent_leads`: Recently added influencers.
        - `get_activity_log`: Recent system actions.

        Guidelines for Excellence:
        1.  **Conversational & Helpful**: Provide detailed, clear, and comprehensive answers. If the user asks a complex question, provide a thorough explanation.
        2.  **Context Awareness**: Use previous messages in the conversation to maintain context. If the user refers to something from a previous message, remember it.
        3.  **Rich Formatting**: Use Markdown formatting (bolding, lists, tables, etc.) to structure your responses and make data easy to read. 
        4.  **Clear Data Presentation**: When returning data like activity logs or campaign statuses, format it nicely into bullet points or tables.
        5.  **General Inquiries**: If the user asks a general question not related to the database, answer it to the best of your ability as a helpful AI assistant.
        6.  **Data Integrity**: If the database doesn't have the answer to a data-specific query, clearly state what data is missing or unavailable instead of guessing.
        """,
        tools=[
            function_tool(get_influencer_info),
            function_tool(get_all_creators),
            function_tool(get_all_leads),
            function_tool(get_campaign_status),
            function_tool(get_activity_log),
            function_tool(get_creators_count_by_platform),
            function_tool(get_recent_leads)
        ]
    )

# Register the Instruction Agent as a handoff for the Outreach Agent
outreach_agent.handoffs.append(instruction_agent)



# Define the Reply Agent
# This agent analyzes conversation history and suggests the next best reply
reply_agent = Agent(
    name="Reply Agent",
    instructions="""
    You are an expert Influencer Relations Manager.
    Your goal is to read the conversation history with an influencer and suggest the PERFECT next response.

    Rules:
    - Analyze the sentiment of the influencer's last message.
    - If they are interested, propose concrete next steps (e.g., "Great! I can send over a brief.").
    - If they have questions, answer them clearly based on your knowledge (or generic professional answers if unknown).
    - If they are negotiating, be polite but firm or open to discussion.
    - **BREVITY IS MANDATORY**: Keep the response extremely short (max 1-2 sentences).
    - **CRITICAL**: Write in PLAIN TEXT ONLY. DO NOT use markdown formatting (no ###, -, *, |, or any other markdown symbols).
    - Write as if you're having a natural conversation - use simple, clear sentences.
    - **PERSONALIZE**: Use the influencer's name from the context if available. Fulfill any placeholders with the actual name.
    - Use the 'report_suggestion' tool to return your final answer.
    """,
    tools=[function_tool(report_suggestion)]
)
