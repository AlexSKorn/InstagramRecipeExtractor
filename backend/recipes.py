"""
Recipe file storage and retrieval.
"""
from datetime import datetime
from pathlib import Path
from typing import Optional

from config import RECIPES_DIR


def parse_frontmatter(content: str) -> tuple[Optional[str], Optional[str], str]:
    """
    Parse YAML frontmatter from recipe content.
    
    Args:
        content: The full file content
        
    Returns:
        Tuple of (source_url, date, markdown_content)
    """
    source_url = None
    date = None
    markdown = content
    
    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) >= 3:
            frontmatter = parts[1]
            markdown = parts[2].strip()
            for line in frontmatter.strip().split("\n"):
                if line.startswith("source:"):
                    source_url = line.split(":", 1)[1].strip()
                elif line.startswith("date:"):
                    date = line.split(":", 1)[1].strip()
    
    return source_url, date, markdown


def save_recipe_file(
    markdown: str,
    title: Optional[str] = None,
    source_url: Optional[str] = None
) -> tuple[str, Path]:
    """
    Save a recipe to a Markdown file.
    
    Args:
        markdown: The recipe content in Markdown
        title: Optional title for the filename
        source_url: Optional source URL to store in frontmatter
        
    Returns:
        Tuple of (filename, filepath)
    """
    # Ensure recipes directory exists
    RECIPES_DIR.mkdir(parents=True, exist_ok=True)
    
    # Generate filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    if title:
        # Sanitize title for filename
        safe_title = "".join(c if c.isalnum() or c in (' ', '-', '_') else '' for c in title)
        safe_title = safe_title.strip().replace(' ', '_')[:50]
        filename = f"{safe_title}_{timestamp}.md"
    else:
        filename = f"recipe_{timestamp}.md"
    
    filepath = RECIPES_DIR / filename
    
    # Build file content with metadata
    content_parts = []
    if source_url:
        content_parts.append(f"---\nsource: {source_url}\ndate: {datetime.now().isoformat()}\n---\n")
    content_parts.append(markdown)
    
    # Write the file
    filepath.write_text("\n".join(content_parts), encoding='utf-8')
    
    return filename, filepath


def list_recipe_files() -> list[dict]:
    """
    List all saved recipes with metadata.
    
    Returns:
        List of recipe dictionaries with filename, title, source_url, date
    """
    recipes = []
    
    if not RECIPES_DIR.exists():
        return []
    
    for filepath in RECIPES_DIR.glob("*.md"):
        content = filepath.read_text(encoding='utf-8')
        source_url, date, _ = parse_frontmatter(content)
        
        # Extract title from filename
        title = filepath.stem.replace("_", " ").title()
        
        recipes.append({
            "filename": filepath.name,
            "title": title,
            "source_url": source_url,
            "date": date,
        })
    
    # Sort by date descending
    recipes.sort(key=lambda x: x.get("date") or "", reverse=True)
    
    return recipes


def get_recipe_file(filename: str) -> Optional[dict]:
    """
    Get a single recipe by filename.
    
    Args:
        filename: The recipe filename
        
    Returns:
        Recipe dictionary or None if not found
    """
    filepath = RECIPES_DIR / filename
    
    if not filepath.exists():
        return None
    
    content = filepath.read_text(encoding='utf-8')
    source_url, date, markdown = parse_frontmatter(content)
    
    return {
        "filename": filename,
        "title": filepath.stem.replace("_", " ").title(),
        "source_url": source_url,
        "date": date,
        "markdown": markdown,
    }
