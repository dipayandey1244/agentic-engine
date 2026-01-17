"""
LangGraph Definition - Reviewer-Correction Loop.

This module defines the graph structure and routing logic.
It demonstrates state management and conditional routing in LangGraph.
"""

from langgraph.graph import StateGraph, END
from typing import Dict
from src.state import ReviewerState, should_continue
from src.nodes.writer import writer_node
from src.nodes.critic import critic_node


def should_loop_back(state: Dict) -> str:
    """
    Routing function: Determines if we should loop back or finish.
    
    This is the core logic for the reviewer-correction loop:
    - If status is FAIL and iterations remain → loop back to Writer
    - If status is PASS → go to END
    - If max iterations reached → go to END (with current draft)
    
    Args:
        state: Current ReviewerState
        
    Returns:
        "writer" to loop back, "end" to finish
    """
    # If we passed, we're done!
    if state["status"] == "PASS":
        print("\n✅ Document passed review! Finalizing...")
        return "end"
    
    # If we've hit max iterations, stop (even if not passed)
    if state["iteration"] >= state["max_iterations"]:
        print(f"\n⚠️  Max iterations ({state['max_iterations']}) reached. Stopping.")
        return "end"
    
    # If we failed and have iterations left, loop back
    if state["status"] == "FAIL":
        print(f"\n🔄 Document failed review. Looping back to Writer (Iteration {state['iteration'] + 1}/{state['max_iterations']})...")
        return "writer"
    
    # Default: continue
    return "end"


def create_reviewer_correction_graph():
    """
    Create the LangGraph for the reviewer-correction loop.
    
    Graph Structure:
        START
          ↓
        [Writer] → Generates/Revises Draft
          ↓
        [Critic] → Reviews Draft
          ↓
        [Router] → PASS → END
                 → FAIL → Writer (loop)
    
    Returns:
        Compiled LangGraph
    """
    print("Building Reviewer-Correction Graph...")
    
    # Create the graph
    workflow = StateGraph(ReviewerState)
    
    # Add nodes
    workflow.add_node("writer", writer_node)
    workflow.add_node("critic", critic_node)
    
    # Define the flow
    # Start with Writer
    workflow.set_entry_point("writer")
    
    # Writer always goes to Critic
    workflow.add_edge("writer", "critic")
    
    # Critic goes to Router (conditional)
    workflow.add_conditional_edges(
        "critic",
        should_loop_back,
        {
            "writer": "writer",  # Loop back if FAIL
            "end": END           # Finish if PASS or max iterations
        }
    )
    
    # Compile the graph
    graph = workflow.compile()
    
    print("✅ Graph compiled successfully!")
    print("\nGraph Structure:")
    print("  START → Writer → Critic → [Router]")
    print("                           ├─→ Writer (if FAIL)")
    print("                           └─→ END (if PASS)")
    
    return graph


def run_graph(graph, initial_state: Dict) -> Dict:
    """
    Run the reviewer-correction graph with the given initial state.
    
    Args:
        graph: Compiled LangGraph
        initial_state: Initial ReviewerState
        
    Returns:
        Final state after graph execution
    """
    print("\n" + "="*60)
    print("STARTING REVIEWER-CORRECTION LOOP")
    print("="*60)
    
    # Run the graph
    final_state = graph.invoke(initial_state)
    
    print("\n" + "="*60)
    print("LOOP COMPLETED")
    print("="*60)
    print(f"Final Status: {final_state['status']}")
    print(f"Total Iterations: {final_state['iteration']}")
    print(f"Final Draft Length: {len(final_state['draft'])} characters")
    
    return final_state

