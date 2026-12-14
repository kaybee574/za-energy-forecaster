# South African Energy Demand Forecaster

A containerised full-stack app that serves 24-hour electricity demand forecasts for South Africa, stores every result in MongoDB, and plots them live in the browser.

> **Status:** MVP. The forecast is currently a simulated demand curve (morning and evening peaks). Replacing it with a trained ML model is the next milestone (see Roadmap).

## Architecture

| Service  | Tech                       | Role                                                        |
| -------- | -------------------------- | ----------------------------------------------------------- |
| Backend  | FastAPI (Python)           | Serves forecasts as JSON and saves each one to the database |
| Database | MongoDB                    | Stores every forecast with a timestamp                      |
| Frontend | HTML, JavaScript, Chart.js | Fetches the forecast and plots it                           |

## API

- `GET /health` returns the service status.
- `GET /forecast` returns `{ "hours": [...], "demand_mw": [...] }` and stores the result in MongoDB.
- `GET /history` returns the peak and average demand of the 5 most recent forecasts, built with a MongoDB aggregation pipeline.

## Run with Docker Compose

```bash
docker compose up --build
```

Then open http://localhost:8080 (frontend) or http://localhost:8000/docs (API docs).

## Run locally (Windows)

1. Install Python 3.12+ and MongoDB Community Server (running on `localhost:27017`).
2. Start the backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m uvicorn main:app --reload
```

3. Open `frontend/index.html` in your browser.

## Tests and formatting

```bash
cd backend
python -m pytest     # unit tests (Arrange-Act-Assert)
python -m black .    # code formatting
```

## Roadmap

- [x] `/history` endpoint using a MongoDB aggregation pipeline
- [ ] Train a real time-series model (scikit-learn) on South African load data
- [ ] History page in the frontend showing past forecasts
- [ ] Load-shedding stage as a model feature
- [ ] Deploy online with MongoDB Atlas

## Author

Karabo ([@kaybee574](https://github.com/kaybee574))
