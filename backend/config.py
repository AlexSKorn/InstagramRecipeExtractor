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

Output ONLY:
1. A Markdown checklist for ingredients using '- [ ]' format
2. A numbered list for instructions

Format example:
## Ingredients
- [ ] 2 cups flour
- [ ] 1 tsp salt

## Instructions
1. Mix dry ingredients
2. Add wet ingredients

No conversational filler. No extra commentary. Just the recipe in clean Markdown."""
