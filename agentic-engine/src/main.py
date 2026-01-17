"""
Main Entry Point for Agentic Engine - Reviewer-Correction Loop.

This demonstrates the complete workflow with state management.
"""

import os
from dotenv import load_dotenv
from src.graph import create_reviewer_correction_graph, run_graph
from src.state import create_initial_state, get_state_summary

load_dotenv()


def main():
    """
    Main function to run the reviewer-correction loop.
    """
    print("🤖 Agentic Engine - Reviewer-Correction Loop")
    print("=" * 60)
    
    # Example technical specifications
    technical_specs = """
    Build a REST API for user management with the following requirements:
    - User registration with email validation
    - User authentication using JWT tokens
    - Password reset functionality
    - User profile management (CRUD operations)
    - Role-based access control (Admin, User, Guest)
    - API rate limiting (100 requests per minute)
    - Input validation and sanitization
    - Error handling and logging
    - Unit tests with 80%+ coverage
    - API documentation using OpenAPI/Swagger
    """
    
    # Create initial state
    print("\n📋 Creating initial state...")
    initial_state = create_initial_state(
        technical_specs=technical_specs.strip(),
        max_iterations=5
    )
    
    print(get_state_summary(initial_state))
    
    # Create and run the graph
    graph = create_reviewer_correction_graph()
    final_state = run_graph(graph, initial_state)
    
    # Display results
    print("\n" + "=" * 60)
    print("FINAL RESULTS")
    print("=" * 60)
    print(f"\nStatus: {final_state['status']}")
    print(f"Iterations: {final_state['iteration']}/{final_state['max_iterations']}")
    
    if final_state['status'] == 'PASS':
        print("\n✅ Document Validation: PASSED")
    else:
        print("\n⚠️  Document Validation: Did not pass (max iterations reached)")
    
    print("\n" + "-" * 60)
    print("FINAL DRAFT:")
    print("-" * 60)
    print(final_state['draft'])
    
    if final_state.get('feedback'):
        print("\n" + "-" * 60)
        print("FINAL FEEDBACK:")
        print("-" * 60)
        print(final_state['feedback'])
    
    print("\n" + "-" * 60)
    print(f"DOCUMENT HISTORY: {len(final_state.get('history', []))} versions")
    print("-" * 60)
    
    return final_state


if __name__ == "__main__":
    # Check for API key (optional for initial testing)
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        print("⚠️  Warning: OPENAI_API_KEY not set in .env file")
        print("   The system will use template-based generation for testing.")
        print("   To use LLM API, create a .env file with:")
        print("   OPENAI_API_KEY=your_key_here")
        print("   OPENAI_MODEL=gpt-4 (optional)")
        print()
    
    # Run the main loop
    result = main()
    
    print("\n✅ Process completed!")

