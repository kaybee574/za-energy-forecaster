import math
import os
from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient

# Create the web app. Everything below plugs into this object.
app = FastAPI()

# Allow our web page (the frontend) to request data from this API.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# Connect to MongoDB. MONGO_HOST lets Docker point somewhere else later;
# on your PC it defaults to "localhost". "za_energy" is our database name.
client = MongoClient(os.getenv("MONGO_HOST", "localhost"), 27017)
db = client["za_energy"]

@app.get("/health")
def health():
    # Health check: tells us the server is alive.
    return {"status": "ok", "project": "za-energy-forecaster"}

@app.get("/forecast")
def forecast():
    # Builds a fake 24-hour demand curve in megawatts (MW): a base load
    # plus a morning peak (~7am) and a bigger evening peak (~7pm).
    # It also SAVES each forecast to MongoDB with a timestamp.
    hours = list(range(24))
    demand = [round(26000 + 4000 * math.exp(-((h - 7) ** 2) / 6) + 6000 * math.exp(-((h - 19) ** 2) / 5)) for h in hours]
    db.forecasts.insert_one({"created_at": datetime.now(timezone.utc), "hours": hours, "demand_mw": demand})
    return {"hours": hours, "demand_mw": demand}