"""
State Management for Reviewer-Correction Loop.

This module defines the state schema and validation for the LangGraph system.
State management is crucial for LLM Ops - it tracks the entire workflow.
"""

from typing import TypedDict, List, Literal
from typing_extensions import Annotated
import operator


class ReviewerState(TypedDict):
    """
    State dictionary that tracks the entire reviewer-correction workflow.
    
    This is the core of state management in LangGraph - all nodes read from
    and write to this state.
    """
    # Current draft of the validation document
    draft: str
    
    # Feedback from the Critic node
    feedback: str
    
    # Current iteration number (prevents infinite loops)
    iteration: int
    
    # Maximum allowed iterations (safety mechanism)
    max_iterations: int
    
    # Current status: IN_PROGRESS, PASS, or FAIL
    status: Literal["IN_PROGRESS", "PASS", "FAIL"]
    
    # Original technical specifications (input)
    technical_specs: str
    
    # History of all drafts (for tracking improvements)
    history: Annotated[List[str], operator.add]


def create_initial_state(technical_specs: str, max_iterations: int = 5) -> ReviewerState:
    """
    Create initial state for the reviewer-correction loop.
    
    Args:
        technical_specs: The input technical specifications
        max_iterations: Maximum number of correction iterations
        
    Returns:
        Initialized ReviewerState
    """
    return ReviewerState(
        draft="",
        feedback="",
        iteration=0,
        max_iterations=max_iterations,
        status="IN_PROGRESS",
        technical_specs=technical_specs,
        history=[]
    )


def validate_state(state: ReviewerState) -> bool:
    """
    Validate that the state is in a valid configuration.
    
    This is important for LLM Ops - catching state errors early.
    
    Args:
        state: The state to validate
        
    Returns:
        True if state is valid, False otherwise
    """
    # Check iteration limits
    if state["iteration"] > state["max_iterations"]:
        return False
    
    # Check status is valid
    if state["status"] not in ["IN_PROGRESS", "PASS", "FAIL"]:
        return False
    
    # Check required fields
    if not state["technical_specs"]:
        return False
    
    return True


def should_continue(state: ReviewerState) -> bool:
    """
    Determine if the loop should continue.
    
    This is the core decision logic for the graph routing.
    
    Args:
        state: Current state
        
    Returns:
        True if should continue, False if should stop
    """
    # Stop if we've passed
    if state["status"] == "PASS":
        return False
    
    # Stop if we've exceeded max iterations
    if state["iteration"] >= state["max_iterations"]:
        return False
    
    # Continue if we're still in progress or failed
    return state["status"] in ["IN_PROGRESS", "FAIL"]


def get_state_summary(state: ReviewerState) -> str:
    """
    Get a human-readable summary of the current state.
    
    Useful for debugging and monitoring in LLM Ops.
    
    Args:
        state: Current state
        
    Returns:
        String summary
    """
    return f"""
State Summary:
- Iteration: {state['iteration']}/{state['max_iterations']}
- Status: {state['status']}
- Draft Length: {len(state['draft'])} characters
- Feedback Length: {len(state['feedback'])} characters
- History Entries: {len(state['history'])}
"""

