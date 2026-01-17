"""
Unit Tests for Reviewer-Correction Loop.

Tests state management, node functions, and graph routing.
"""

import pytest
from src.state import (
    create_initial_state,
    validate_state,
    should_continue,
    ReviewerState
)
from src.nodes.writer import writer_node, generate_template_draft
from src.nodes.critic import critic_node, parse_critic_response, rule_based_review
from src.graph import should_loop_back, create_reviewer_correction_graph


class TestStateManagement:
    """Tests for state management functions."""
    
    def test_create_initial_state(self):
        """Test initial state creation."""
        state = create_initial_state("Test specs", max_iterations=5)
        
        assert state["draft"] == ""
        assert state["feedback"] == ""
        assert state["iteration"] == 0
        assert state["max_iterations"] == 5
        assert state["status"] == "IN_PROGRESS"
        assert state["technical_specs"] == "Test specs"
        assert state["history"] == []
    
    def test_validate_state(self):
        """Test state validation."""
        valid_state = create_initial_state("Test", max_iterations=5)
        assert validate_state(valid_state) is True
        
        invalid_state = create_initial_state("Test", max_iterations=5)
        invalid_state["iteration"] = 10  # Exceeds max
        assert validate_state(invalid_state) is False
    
    def test_should_continue(self):
        """Test continuation logic."""
        state = create_initial_state("Test", max_iterations=5)
        
        # Should continue when IN_PROGRESS
        assert should_continue(state) is True
        
        # Should not continue when PASS
        state["status"] = "PASS"
        assert should_continue(state) is False
        
        # Should not continue when max iterations reached
        state["status"] = "IN_PROGRESS"
        state["iteration"] = 5
        assert should_continue(state) is False


class TestWriterNode:
    """Tests for Writer node."""
    
    def test_generate_template_draft(self):
        """Test template-based draft generation."""
        state = create_initial_state("Test specifications", max_iterations=5)
        draft = generate_template_draft(state, is_revision=False)
        
        assert len(draft) > 0
        assert "Introduction" in draft
        assert "Methodology" in draft
        assert "Results" in draft
        assert "Test specifications" in draft
    
    def test_writer_node_updates_state(self):
        """Test that writer node updates state correctly."""
        state = create_initial_state("Test specs", max_iterations=5)
        updated = writer_node(state)
        
        assert "draft" in updated
        assert updated["iteration"] == state["iteration"] + 1
        assert updated["status"] == "IN_PROGRESS"
        assert len(updated.get("draft", "")) > 0


class TestCriticNode:
    """Tests for Critic node."""
    
    def test_parse_critic_response_pass(self):
        """Test parsing PASS verdict."""
        response = """VERDICT: PASS
        
        FEEDBACK:
        The document looks good."""
        verdict, feedback = parse_critic_response(response)
        
        assert verdict == "PASS"
        assert "document" in feedback.lower()
    
    def test_parse_critic_response_fail(self):
        """Test parsing FAIL verdict."""
        response = """VERDICT: FAIL
        
        FEEDBACK:
        Missing sections."""
        verdict, feedback = parse_critic_response(response)
        
        assert verdict == "FAIL"
        assert len(feedback) > 0
    
    def test_rule_based_review(self):
        """Test rule-based review logic."""
        state = create_initial_state("Test", max_iterations=5)
        state["draft"] = "Short draft"  # Too short, should fail
        
        review = rule_based_review(state)
        
        assert "VERDICT" in review
        assert "FEEDBACK" in review
    
    def test_critic_node_updates_state(self):
        """Test that critic node updates state correctly."""
        state = create_initial_state("Test specs", max_iterations=5)
        state["draft"] = generate_template_draft(state, False)
        
        updated = critic_node(state)
        
        assert "feedback" in updated
        assert "status" in updated
        assert updated["status"] in ["PASS", "FAIL"]


class TestGraphRouting:
    """Tests for graph routing logic."""
    
    def test_should_loop_back_pass(self):
        """Test routing when status is PASS."""
        state = create_initial_state("Test", max_iterations=5)
        state["status"] = "PASS"
        
        result = should_loop_back(state)
        assert result == "end"
    
    def test_should_loop_back_fail(self):
        """Test routing when status is FAIL."""
        state = create_initial_state("Test", max_iterations=5)
        state["status"] = "FAIL"
        state["iteration"] = 2
        
        result = should_loop_back(state)
        assert result == "writer"
    
    def test_should_loop_back_max_iterations(self):
        """Test routing when max iterations reached."""
        state = create_initial_state("Test", max_iterations=5)
        state["status"] = "FAIL"
        state["iteration"] = 5  # Max reached
        
        result = should_loop_back(state)
        assert result == "end"
    
    def test_create_graph(self):
        """Test graph creation."""
        graph = create_reviewer_correction_graph()
        assert graph is not None


if __name__ == "__main__":
    pytest.main([__file__, "-v"])

