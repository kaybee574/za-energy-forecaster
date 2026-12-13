from fastapi import FastAPI
import math
from fastapi.middleware.cors import CORSMiddleware

# Create the web app. Everything below plugs into this object.
app = FastAPI()
# Allow our web page (the frontend) to request data from this API.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    # Health check: tells us the server is alive.
    # Visiting /health returns a small JSON message.
    return {"status": "ok", "project": "za-energy-forecaster"}

@app.get("/forecast")
def forecast():
    # Builds a fake 24-hour electricity demand curve in megawatts (MW).
    # Base load is 26,000 MW, plus a morning peak (~7am) and a bigger
    # evening peak (~7pm), each shaped like a bell curve using math.exp.
    # Later we replace this with a real ML model.
    hours = list(range(24))
    demand = [round(26000 + 4000 * math.exp(-((h - 7) ** 2) / 6) + 6000 * math.exp(-((h - 19) ** 2) / 5)) for h in hours]
    return {"hours": hours, "demand_mw": demand}