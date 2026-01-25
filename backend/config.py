"""
Configuration constants for the backend.
"""
import os
from pathlib import Path

# Recipes output directory
RECIPES_DIR = Path(__file__).parent.parent / "recipes"

# Ollama configuration
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")

# LLM Model - configurable via environment variable
LLM_MODEL = os.getenv("LLM_MODEL", "llama3.2")

# System prompt for recipe extraction
SYSTEM_PROMPT = """You are a recipe extraction assistant. Extract the recipe from the provided text.

Output a properly formatted Markdown recipe with:
1. A title (H1 heading with #)
2. A descriptive paragraph about the dish (2-4 sentences)
3. Ingredients as a Markdown checklist using '- [ ]' format
4. Instructions as a numbered list
5. A short description line at the end for preview cards (1-2 sentences)

Format:
# Recipe Title

A descriptive paragraph about the dish, its origins, or why it's special.

## Ingredients
- [ ] ingredient 1
- [ ] ingredient 2

## Instructions
1. Step one
2. Step two

---
SHORT_DESC: A brief 1-2 sentence summary for preview cards.

No conversational filler. No extra commentary. Just the recipe."""
