"""
Recipe storage and retrieval endpoints.
"""
from fastapi import APIRouter, HTTPException

from schemas import SaveRequest
from recipes import save_recipe_file, list_recipe_files, get_recipe_file

router = APIRouter()


@router.post("/save")
async def save_recipe(request: SaveRequest):
    """
    Save the extracted recipe to a Markdown file.
    """
    try:
        filename, filepath = save_recipe_file(
            markdown=request.markdown,
            title=request.title,
            short_description=request.short_description,
            source_url=request.source_url
        )
        
        return {
            "success": True,
            "filename": filename,
            "path": str(filepath)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/recipes")
async def list_recipes():
    """
    List all saved recipes with metadata.
    """
    recipes = list_recipe_files()
    return {"recipes": recipes}


@router.get("/recipes/{filename}")
async def get_recipe(filename: str):
    """
    Get a single recipe by filename.
    """
    recipe = get_recipe_file(filename)
    
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    return recipe
