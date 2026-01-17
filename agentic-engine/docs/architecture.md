# Architecture: Reviewer-Correction Loop

## Overview

The Reviewer-Correction Loop is a LangGraph-based system that demonstrates state management and iterative refinement in LLM Ops.

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Input Layer                          │
│         (Technical Specifications)                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  State Management                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │  ReviewerState:                                   │  │
│  │  - draft: str                                     │  │
│  │  - feedback: str                                 │  │
│  │  - iteration: int                                │  │
│  │  - status: PASS/FAIL/IN_PROGRESS                 │  │
│  │  - technical_specs: str                          │  │
│  │  - history: List[str]                            │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                    LangGraph                            │
│                                                         │
│  START                                                  │
│    │                                                    │
│    ▼                                                    │
│  ┌──────────┐                                           │
│  │  Writer  │ → Generates/Revises Draft                 │
│  └────┬─────┘                                           │
│       │                                                  │
│       ▼                                                  │
│  ┌──────────┐                                           │
│  │  Critic  │ → Reviews & Provides Feedback            │
│  └────┬─────┘                                           │
│       │                                                  │
│       ▼                                                  │
│  ┌──────────┐                                           │
│  │  Router  │ → Decision Logic                         │
│  └────┬─────┘                                           │
│       │                                                  │
│       ├─→ FAIL → Writer (loop)                          │
│       └─→ PASS → END                                    │
│                                                         │
└─────────────────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  Output Layer                           │
│         (Validated Document)                            │
└─────────────────────────────────────────────────────────┘
```

## State Management

### State Schema

The `ReviewerState` TypedDict tracks the entire workflow:

```python
{
    "draft": str,              # Current document version
    "feedback": str,           # Critic's review
    "iteration": int,          # Current iteration (0-based)
    "max_iterations": int,     # Safety limit
    "status": str,             # PASS/FAIL/IN_PROGRESS
    "technical_specs": str,    # Original input
    "history": List[str]        # All draft versions
}
```

### State Flow

1. **Initialization**: State created with specs, empty draft
2. **Writer Updates**: Adds draft, increments iteration
3. **Critic Updates**: Adds feedback, sets status
4. **Router Decision**: Based on status and iteration count

## Nodes

### Writer Node

**Purpose**: Generate or revise validation documents

**Input**: 
- Technical specifications
- Previous feedback (if revision)

**Output**: 
- Updated draft
- Incremented iteration
- Status set to IN_PROGRESS

**Logic**:
- First iteration: Generate from specs
- Subsequent: Incorporate feedback

### Critic Node

**Purpose**: Review documents as Senior Auditor

**Input**: 
- Current draft
- Technical specifications

**Output**: 
- Feedback
- Status (PASS/FAIL)

**Checks**:
- Completeness (all sections present)
- Accuracy (no hallucinations)
- Clarity (well-structured)
- Relevance (matches specs)
- Quality (professional standards)

### Router Function

**Purpose**: Determine next step

**Logic**:
```python
if status == "PASS":
    return "end"
elif iteration >= max_iterations:
    return "end"
elif status == "FAIL":
    return "writer"  # Loop back
```

## Safety Mechanisms

1. **Max Iterations**: Prevents infinite loops
2. **State Validation**: Ensures state integrity
3. **Error Handling**: Graceful fallbacks
4. **Status Tracking**: Clear workflow state

## LLM Integration

### Current Implementation

- Uses LangChain's ChatOpenAI
- Configurable via environment variables
- Fallback to template-based generation

### API Configuration

```env
OPENAI_API_KEY=your_key
OPENAI_MODEL=gpt-4
```

### Future Enhancements

- Support for multiple LLM providers
- Streaming responses
- Token usage tracking
- Cost optimization

## Error Handling

1. **API Failures**: Fallback to rule-based logic
2. **State Errors**: Validation catches issues early
3. **Parsing Errors**: Robust response parsing
4. **Timeout Handling**: Configurable timeouts

## Monitoring & Observability

- State summaries for debugging
- Iteration tracking
- History preservation
- Status logging

## Performance Considerations

- State is immutable (TypedDict)
- History uses Annotated[List] for efficient appends
- Conditional routing minimizes unnecessary steps
- Max iterations prevent resource exhaustion

## Extensibility

The architecture supports:
- Additional nodes (e.g., Editor, Validator)
- Multiple critics (consensus mechanism)
- Parallel processing
- Custom routing logic

