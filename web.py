import importlib
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

# Try to import existing FastAPI app from common module names (app.py or main.py)
base_app = None
for mod in ("app", "main"):
    try:
        m = importlib.import_module(mod)
        if hasattr(m, "app"):
            base_app = getattr(m, "app")
            break
    except Exception:
        continue

app = base_app or FastAPI(title="Qenani App")

# Mount static & templates
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# Homepage
@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

# Health
@app.get("/health")
def health():
    return {"status": "ok"}
