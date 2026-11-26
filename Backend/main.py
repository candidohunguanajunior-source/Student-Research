from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from research import research_question

# Create the server application
app = FastAPI()


# Shape of the data the website must send
class ResearchRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


# Answer one research question clean it, double check it and run the research
@app.post("/research")
def get_research(request: ResearchRequest):
    # Remove outer spaces so they are not counted by the length rule
    question = request.question.strip()
    # Reject questions that are too short after trimming
    if len(question) < 3:
        raise HTTPException(
            400, "Enter a question with at least 3 characters.")
    try:
        return research_question(question)
    except Exception:
        # Generic message so private provider details never reach the browser
        raise HTTPException(
            502, "Research failed. Check your quota and connection."
        ) from None


# The website lives in the Frontend folder, one level above Backend
frontend = Path(__file__).parent.parent / "Frontend"
# Mounted last: it matches every address, so it must come after /research
app.mount("/", StaticFiles(directory=frontend, html=True), name="website")
