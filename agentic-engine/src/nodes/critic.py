"""
Critic Node - Reviews Documents as a Senior Auditor.

This node acts as the quality gate in the reviewer-correction loop.
It reviews the draft and provides feedback, determining PASS or FAIL.
"""

from typing import Dict, Literal
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
import os
from dotenv import load_dotenv

load_dotenv()


# Critic Prompt Template
# This prompt instructs the LLM to act as a Senior Auditor
CRITIC_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are a Senior Technical Auditor with 20+ years of experience.
Your role is to review validation documents with extreme scrutiny.

You must check for:
1. **Completeness**: All required sections (Introduction, Methodology, Results) are present
2. **Accuracy**: No hallucinations or incorrect information
3. **Clarity**: Document is clear and well-structured
4. **Relevance**: Content matches the technical specifications
5. **Quality**: Professional standards are met

You must provide:
- A clear PASS or FAIL verdict
- Specific feedback on what's missing or incorrect
- Actionable suggestions for improvement

Be strict but fair. Only PASS if the document truly meets all standards."""),
    
    ("human", """Technical Specifications:
{technical_specs}

Draft Document to Review:
{draft}

Please review this document and provide:
1. Your verdict: PASS or FAIL
2. Detailed feedback explaining your decision
3. Specific issues found (if any)
4. Suggestions for improvement (if needed)

Format your response as:
VERDICT: [PASS/FAIL]

FEEDBACK:
[Your detailed feedback here]
""")
])


def critic_node(state: Dict) -> Dict:
    """
    Critic Node: Reviews the draft and provides feedback.
    
    This node:
    1. Reviews the current draft
    2. Checks for completeness, accuracy, and quality
    3. Provides PASS/FAIL verdict with detailed feedback
    4. Updates state with feedback and status
    
    Args:
        state: Current ReviewerState
        
    Returns:
        Updated state with feedback and status
    """
    print(f"\n{'='*60}")
    print(f"CRITIC NODE - Reviewing Iteration {state['iteration']}")
    print(f"{'='*60}")
    
    try:
        llm = ChatOpenAI(
            model=os.getenv("OPENAI_MODEL", "gpt-4"),
            temperature=0.3,  # Lower temperature for more consistent reviews
            api_key=os.getenv("OPENAI_API_KEY")
        )
        
        # Create prompt
        prompt = CRITIC_PROMPT.format_messages(
            technical_specs=state["technical_specs"],
            draft=state["draft"]
        )
        
        # Get review
        print("Reviewing document...")
        response = llm.invoke(prompt)
        review_text = response.content
        
    except Exception as e:
        # Fallback for when API is not configured
        print(f"⚠️  LLM API not configured: {e}")
        print("Using rule-based review...")
        review_text = rule_based_review(state)
    
    # Parse verdict and feedback
    verdict, feedback = parse_critic_response(review_text)
    
    # Update state
    updated_state = {
        "feedback": feedback,
        "status": verdict
    }
    
    print(f"📊 Verdict: {verdict}")
    print(f"📝 Feedback: {feedback[:200]}...")
    
    return updated_state


def parse_critic_response(response: str) -> tuple[Literal["PASS", "FAIL"], str]:
    """
    Parse the critic's response to extract verdict and feedback.
    
    Args:
        response: Raw response from critic LLM
        
    Returns:
        Tuple of (verdict, feedback)
    """
    response_upper = response.upper()
    
    # Check for PASS verdict
    if "VERDICT: PASS" in response_upper or "PASS" in response_upper[:50]:
        verdict = "PASS"
    elif "VERDICT: FAIL" in response_upper or "FAIL" in response_upper[:50]:
        verdict = "FAIL"
    else:
        # Default: check for key phrases
        if any(phrase in response_upper for phrase in ["MISSING", "INCORRECT", "INCOMPLETE", "NEEDS"]):
            verdict = "FAIL"
        else:
            verdict = "PASS"
    
    # Extract feedback (everything after FEEDBACK: or the full response)
    if "FEEDBACK:" in response:
        feedback = response.split("FEEDBACK:", 1)[1].strip()
    else:
        feedback = response.strip()
    
    return verdict, feedback


def rule_based_review(state: Dict) -> str:
    """
    Rule-based review (fallback when LLM API is not available).
    
    This demonstrates the review logic without requiring API calls.
    
    Args:
        state: Current state
        
    Returns:
        Review text with verdict and feedback
    """
    draft = state["draft"].lower()
    specs = state["technical_specs"].lower()
    
    issues = []
    
    # Check for required sections
    required_sections = ["introduction", "methodology", "results"]
    missing_sections = [section for section in required_sections if section not in draft]
    
    if missing_sections:
        issues.append(f"Missing sections: {', '.join(missing_sections)}")
    
    # Check for relevance to specs
    if len(draft) < 500:
        issues.append("Document is too short and lacks detail")
    
    # Check for generic content
    generic_phrases = ["lorem ipsum", "placeholder", "template"]
    if any(phrase in draft for phrase in generic_phrases):
        issues.append("Document contains placeholder or generic content")
    
    # Determine verdict
    if issues:
        verdict = "FAIL"
        feedback = f"""VERDICT: FAIL

FEEDBACK:
The document does not meet quality standards. Issues found:
{chr(10).join(f'- {issue}' for issue in issues)}

Please revise the document to address these issues."""
    else:
        verdict = "PASS"
        feedback = """VERDICT: PASS

FEEDBACK:
The document meets all quality standards. All required sections are present, 
the content is relevant to the technical specifications, and the structure is appropriate.
The document is ready for use."""
    
    return feedback

