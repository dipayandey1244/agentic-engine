# 🤖 Agentic Engine - Reviewer-Correction Loop

A LangGraph-based system demonstrating state management and iterative document refinement using a Writer-Critic feedback loop.

## 📋 Overview

This project implements a **Reviewer-Correction Loop** that:
- Takes technical specifications as input
- Generates validation documents through iterative refinement
- Uses a Critic to review and provide feedback
- Automatically corrects and improves until quality standards are met

## 🏗️ Architecture

```
Input (Technical Specs)
    ↓
[Writer Node] → Generates Draft Document
    ↓
[Critic Node] → Reviews & Provides Feedback
    ↓
    ├─→ FAIL → Loop back to Writer (with feedback)
    └─→ PASS → Final Document Output
```

## 🔑 Key Concepts

### State Management
- **Draft**: Current version of the document
- **Feedback**: Critic's review and suggestions
- **Iteration Count**: Prevents infinite loops
- **Status**: PASS/FAIL/IN_PROGRESS

### Nodes
1. **Writer Node**: Generates validation documents from specs
2. **Critic Node**: Acts as Senior Auditor, checks quality

## 🚀 Quick Start

### Prerequisites
```bash
pip install langgraph langchain openai python-dotenv
```

### Setup
```bash
# Set up environment
cp .env.example .env
# Add your OpenAI API key to .env

# Run the system
python src/main.py
```

## 📁 Project Structure

```
agentic-engine/
├── src/
│   ├── main.py              # Main entry point
│   ├── state.py             # State definition
│   ├── nodes/
│   │   ├── writer.py        # Writer node
│   │   └── critic.py        # Critic node
│   └── graph.py             # LangGraph definition
├── tests/
│   └── test_loop.py         # Unit tests
└── docs/
    └── architecture.md      # Detailed architecture
```

## 🔄 The Loop

1. **Initial State**: Technical specs provided
2. **Writer**: Generates draft document
3. **Critic**: Reviews draft
4. **Decision**: 
   - If FAIL → Update state with feedback, loop back
   - If PASS → Return final document
5. **Safety**: Max iterations prevent infinite loops

## 📊 State Schema

```python
{
    "draft": str,              # Current document draft
    "feedback": str,           # Critic's feedback
    "iteration": int,          # Current iteration count
    "max_iterations": int,     # Maximum allowed iterations
    "status": str,             # PASS/FAIL/IN_PROGRESS
    "technical_specs": str,    # Original input specs
    "history": List[str]       # History of drafts
}
```

## 🎯 Use Cases

- Technical document validation
- Code review automation
- Quality assurance workflows
- Content refinement pipelines

## 🔧 Configuration

- **Max Iterations**: Default 5 (configurable)
- **LLM Model**: Configurable via environment
- **Temperature**: Adjustable for creativity vs consistency

## 📝 Example Usage

```python
from src.graph import create_reviewer_correction_graph

# Initialize graph
graph = create_reviewer_correction_graph()

# Run with technical specs
result = graph.invoke({
    "technical_specs": "Build a REST API for user management...",
    "max_iterations": 5
})

print(result["draft"])  # Final validated document
```

## 🧪 Testing

```bash
pytest tests/
```

## 📚 Documentation

- [Architecture Details](docs/architecture.md)
- [State Management Guide](docs/state_management.md)
- [LLM Ops Best Practices](docs/llm_ops.md)

---

**Phase 1**: Reviewer-Correction Loop ✅  
**Next Phases**: Multi-agent systems, advanced routing, monitoring

