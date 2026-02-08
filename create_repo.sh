#!/bin/bash

# Script to create GitHub repository and push code

echo "🚀 GitHub Repository Setup"
echo "========================="
echo ""

# Check if gh is authenticated
if ! gh auth status &>/dev/null; then
    echo "📝 GitHub CLI not authenticated."
    echo "Please run: gh auth login"
    echo "Then run this script again."
    exit 1
fi

# Get repository name
read -p "Enter repository name (e.g., agentic-engine): " REPO_NAME

if [ -z "$REPO_NAME" ]; then
    REPO_NAME="agentic-engine"
    echo "Using default name: $REPO_NAME"
fi

# Get description
read -p "Enter repository description (optional): " REPO_DESC
if [ -z "$REPO_DESC" ]; then
    REPO_DESC="LangGraph-based Reviewer-Correction Loop - Phase 1"
fi

# Ask for visibility
read -p "Make repository public? (y/n) [y]: " IS_PUBLIC
if [ -z "$IS_PUBLIC" ] || [ "$IS_PUBLIC" = "y" ] || [ "$IS_PUBLIC" = "Y" ]; then
    VISIBILITY="--public"
else
    VISIBILITY="--private"
fi

echo ""
echo "Creating repository: $REPO_NAME"
echo "Description: $REPO_DESC"
echo "Visibility: $VISIBILITY"
echo ""

# Create repository
gh repo create "$REPO_NAME" --description "$REPO_DESC" $VISIBILITY --source=. --remote=origin --push

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Repository created and code pushed successfully!"
    echo "🌐 View your repo at: https://github.com/$(gh api user --jq .login)/$REPO_NAME"
else
    echo ""
    echo "❌ Failed to create repository. Please check your authentication."
fi

