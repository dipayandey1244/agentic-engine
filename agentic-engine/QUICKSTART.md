# 🚀 Quick Start Guide

Get the Reviewer-Correction Loop running in 5 minutes!

## Step 1: Install Dependencies

```bash
cd agentic-engine
pip install -r requirements.txt
```

## Step 2: Configure API (Optional for Testing)

The system works without an API key using template-based generation. To use LLM API:

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here
```

## Step 3: Run the System

```bash
python src/main.py
```

## What Happens

1. **Initialization**: System creates state with technical specs
2. **Writer Node**: Generates initial validation document
3. **Critic Node**: Reviews the document
4. **Loop**: If FAIL, goes back to Writer with feedback
5. **Completion**: Stops when PASS or max iterations reached

## Example Output

```
🤖 Agentic Engine - Reviewer-Correction Loop
============================================================

📋 Creating initial state...
State Summary:
- Iteration: 0/5
- Status: IN_PROGRESS
...

============================================================
WRITER NODE - Iteration 1
============================================================
Generating draft document...
✅ Draft generated (1234 characters)

============================================================
CRITIC NODE - Reviewing Iteration 1
============================================================
Reviewing document...
📊 Verdict: FAIL
📝 Feedback: Missing sections: methodology...

🔄 Document failed review. Looping back to Writer...

============================================================
WRITER NODE - Iteration 2
============================================================
...

✅ Document passed review! Finalizing...
```

## Testing Without API

The system includes fallback template generation, so you can test the entire loop without an API key. The logic and state management work identically.

## Run Tests

```bash
pytest tests/ -v
```

## Customize

Edit `src/main.py` to change:
- Technical specifications
- Max iterations
- Model settings

## Next Steps

- Add your OpenAI API key for LLM-powered generation
- Customize prompts in `src/nodes/writer.py` and `src/nodes/critic.py`
- Extend the graph with additional nodes
- Add monitoring and logging

---

**Ready to start?** Run `python src/main.py` now! 🎉

