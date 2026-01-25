"""
Recipe file storage and retrieval.
"""
from datetime import datetime
from pathlib import Path
from typing import Optional

from config import RECIPES_DIR


def parse_frontmatter(content: str) -> dict:
    """
    Parse YAML frontmatter from recipe content.

    Args:
        content: The full file content

    Returns:
        Dict with source_url, date, title, short_description, and markdown
    """
    result = {
        "source_url": None,
        "date": None,
        "title": None,
        "short_description": None,
        "markdown": content,
    }

    if content.startswith("---"):
        parts = content.split("---", 2)
        if len(parts) >= 3:
            frontmatter = parts[1]
            result["markdown"] = parts[2].strip()
            for line in frontmatter.strip().split("\n"):
                if line.startswith("source:"):
                    result["source_url"] = line.split(":", 1)[1].strip()
                elif line.startswith("date:"):
                    result["date"] = line.split(":", 1)[1].strip()
                elif line.startswith("title:"):
                    result["title"] = line.split(":", 1)[1].strip()
                elif line.startswith("short_description:"):
                    result["short_description"] = line.split(":", 1)[1].strip()

    return result


def save_recipe_file(
    markdown: str,
    title: Optional[str] = None,
    short_description: Optional[str] = None,
    source_url: Optional[str] = None
) -> tuple[str, Path]:
    """
    Save a recipe to a Markdown file.

    Args:
        markdown: The recipe content in Markdown
        title: Optional title for the filename
        short_description: Optional short description for preview cards
        source_url: Optional source URL to store in frontmatter

    Returns:
        Tuple of (filename, filepath)
    """
    # Ensure recipes directory exists
    RECIPES_DIR.mkdir(parents=True, exist_ok=True)

    # Extract title from first H1 heading if not provided
    if not title:
        for line in markdown.split("\n"):
            if line.startswith("# "):
                title = line[2:].strip()
                break

    # Extract SHORT_DESC from footer if not provided and remove from markdown
    cleaned_markdown = markdown
    if "SHORT_DESC:" in markdown:
        lines = markdown.split("\n")
        new_lines = []
        found_separator = False
        for i, line in enumerate(lines):
            if line.strip() == "---" and i > 0:
                # Check if next non-empty line is SHORT_DESC
                remaining = "\n".join(lines[i + 1 :]).strip()
                if remaining.startswith("SHORT_DESC:"):
                    found_separator = True
                    if not short_description:
                        short_description = remaining.split("SHORT_DESC:", 1)[1].strip()
                    # Remove trailing empty lines before separator
                    while new_lines and not new_lines[-1].strip():
                        new_lines.pop()
                    break
            new_lines.append(line)
        if found_separator:
            cleaned_markdown = "\n".join(new_lines)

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

    # Build frontmatter
    frontmatter_lines = []
    frontmatter_lines.append(f"source: {source_url}" if source_url else "source: ")
    frontmatter_lines.append(f"date: {datetime.now().isoformat()}")
    if title:
        frontmatter_lines.append(f"title: {title}")
    if short_description:
        frontmatter_lines.append(f"short_description: {short_description}")

    frontmatter = "---\n" + "\n".join(frontmatter_lines) + "\n---\n"

    # Write the file
    content = frontmatter + "\n" + cleaned_markdown
    filepath.write_text(content, encoding='utf-8')

    return filename, filepath


def list_recipe_files() -> list[dict]:
    """
    List all saved recipes with metadata.

    Returns:
        List of recipe dictionaries with filename, title, source_url, date, short_description
    """
    recipes = []

    if not RECIPES_DIR.exists():
        return []

    for filepath in RECIPES_DIR.glob("*.md"):
        content = filepath.read_text(encoding='utf-8')
        parsed = parse_frontmatter(content)

        # Use frontmatter title if present, fallback to filename
        title = parsed["title"] or filepath.stem.replace("_", " ").title()

        recipes.append({
            "filename": filepath.name,
            "title": title,
            "source_url": parsed["source_url"],
            "date": parsed["date"],
            "short_description": parsed["short_description"],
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
    parsed = parse_frontmatter(content)

    # Use frontmatter title if present, fallback to filename
    title = parsed["title"] or filepath.stem.replace("_", " ").title()

    return {
        "filename": filename,
        "title": title,
        "source_url": parsed["source_url"],
        "date": parsed["date"],
        "short_description": parsed["short_description"],
        "markdown": parsed["markdown"],
    }
