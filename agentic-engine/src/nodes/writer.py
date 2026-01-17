"""
Writer Node - Generates Validation Documents from Technical Specs.

This node acts as the document generator in the reviewer-correction loop.
It takes technical specifications and generates a structured validation document.
"""

from typing import Dict
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
import os
from dotenv import load_dotenv

load_dotenv()


# Writer Prompt Template
# This prompt instructs the LLM to generate a validation document
WRITER_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert technical writer specializing in validation documents.
Your task is to create comprehensive validation documents that include:

1. **Introduction**: Overview of the system/feature being validated
2. **Methodology**: Detailed approach for validation, including test cases and criteria
3. **Results**: Expected outcomes and validation checkpoints

Guidelines:
- Be thorough and specific
- Use clear, professional language
- Include measurable criteria
- Structure the document logically

{feedback_instruction}"""),
    
    ("human", """Technical Specifications:
{technical_specs}

{previous_feedback}

Please generate a validation document based on the above specifications.
If this is a revision, incorporate the feedback provided above.
""")
])


def writer_node(state: Dict) -> Dict:
    """
    Writer Node: Generates or revises the validation document.
    
    This node:
    1. Takes technical specs (and optional feedback)
    2. Generates a structured validation document
    3. Updates the state with the new draft
    
    Args:
        state: Current ReviewerState
        
    Returns:
        Updated state with new draft
    """
    print(f"\n{'='*60}")
    print(f"WRITER NODE - Iteration {state['iteration'] + 1}")
    print(f"{'='*60}")
    
    # Determine if this is a revision or initial draft
    is_revision = state["iteration"] > 0 and state["feedback"]
    
    # Prepare feedback instruction
    if is_revision:
        feedback_instruction = """
IMPORTANT: This is a revision. You must incorporate the following feedback:
- Address all issues mentioned in the feedback
- Improve sections that were flagged
- Ensure completeness and accuracy
"""
        previous_feedback = f"\nPrevious Feedback:\n{state['feedback']}"
    else:
        feedback_instruction = "This is the initial draft. Create a comprehensive validation document."
        previous_feedback = ""
    
    # Initialize LLM (will be configured when API key is set)
    # For now, we'll use a placeholder that can be easily replaced
    try:
        llm = ChatOpenAI(
            model=os.getenv("OPENAI_MODEL", "gpt-4"),
            temperature=0.7,
            api_key=os.getenv("OPENAI_API_KEY")
        )
        
        # Create prompt with current state
        prompt = WRITER_PROMPT.format_messages(
            feedback_instruction=feedback_instruction,
            technical_specs=state["technical_specs"],
            previous_feedback=previous_feedback
        )
        
        # Generate draft
        print("Generating draft document...")
        response = llm.invoke(prompt)
        new_draft = response.content
        
    except Exception as e:
        # Fallback for when API is not configured
        print(f"⚠️  LLM API not configured: {e}")
        print("Using template-based draft generation...")
        new_draft = generate_template_draft(state, is_revision)
    
    # Update state
    updated_state = {
        "draft": new_draft,
        "iteration": state["iteration"] + 1,
        "status": "IN_PROGRESS"
    }
    
    # Add to history
    if "history" not in state:
        state["history"] = []
    state["history"].append(new_draft)
    
    print(f"✅ Draft generated ({len(new_draft)} characters)")
    print(f"Preview: {new_draft[:200]}...")
    
    return updated_state


def generate_template_draft(state: Dict, is_revision: bool) -> str:
    """
    Template-based draft generation (fallback when LLM API is not available).
    
    This demonstrates the structure without requiring API calls.
    
    Args:
        state: Current state
        is_revision: Whether this is a revision
        
    Returns:
        Template-based draft document
    """
    specs = state["technical_specs"]
    
    draft = f"""# Validation Document

## 1. Introduction

This document validates the implementation of the following technical specifications:

{specs}

The validation process ensures that all requirements are met, functionality works as expected, and quality standards are maintained.

## 2. Methodology

### 2.1 Validation Approach
- Review technical specifications against implementation
- Execute test cases covering all functional requirements
- Verify non-functional requirements (performance, security, etc.)
- Document findings and deviations

### 2.2 Test Cases
1. **Functional Testing**: Verify all specified features work correctly
2. **Integration Testing**: Ensure components work together
3. **Edge Case Testing**: Test boundary conditions and error handling
4. **Performance Testing**: Validate performance requirements

### 2.3 Validation Criteria
- All functional requirements must be met
- Code quality standards must be maintained
- Documentation must be complete and accurate
- Security requirements must be verified

## 3. Results

### 3.1 Validation Status
- **Status**: Pending validation
- **Coverage**: To be determined through testing
- **Issues Found**: To be documented during validation

### 3.2 Expected Outcomes
- Complete validation of all specified requirements
- Documentation of any issues or deviations
- Recommendations for improvements if needed
- Final validation report

### 3.3 Next Steps
1. Execute validation test cases
2. Document findings
3. Address any issues found
4. Finalize validation report
"""
    
    if is_revision:
        draft += f"\n\n## 4. Revisions\n\nThis document has been revised based on feedback:\n{state.get('feedback', 'N/A')}"
    
    return draft

