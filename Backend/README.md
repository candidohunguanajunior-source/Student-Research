# Student Research Assistant

I built this project to help students find sources and get a short AI summary.
It uses Tavily for search and Gemini for summarizing. It shows source links
and can download the research as a text file. AI can make mistakes: users
must read the sources themselves. Search results are not independently verified.

## Run locally
Create a virtual environment. Install requirements with:
python -m pip install -r requirements.txt
Copy .env.example to .env. Add your keys and an available free-tier model ID.
Run: python -m uvicorn main:app --reload --host 127.0.0.1
Open http://127.0.0.1:8000 in a browser.

## Limits
Free quotas and model availability can change. Check provider pricing and
eligibility. Do not enable paid billing unless you want to pay. Do not send
private information. This is a local learning prototype, not a production app.
It is a fixed search-then-summarize workflow, not autonomous tool calling.
