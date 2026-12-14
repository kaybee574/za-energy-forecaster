# South African Energy Demand Forecaster

A containerised full-stack app that serves 24-hour electricity demand forecasts for South Africa, stores every result in MongoDB, and plots them live in the browser.

> **Status:** MVP. The forecast is currently a simulated demand curve (morning and evening peaks). Replacing it with a trained ML model is the next milestone (see Roadmap).

## Architecture

| Service  | Tech                                   | Role                                                                  |
| -------- | -------------------------------------- | --------------------------------------------------------------------- |
| Backend  | FastAPI (Python)                       | Serves forecasts as JSON and saves each one to the database           |
| Database | MongoDB                                | Stores every forecast with a timestamp                                |
| Frontend | Static HTML, CSS, JavaScript, Chart.js | Three pages (Home, Forecast, History) fetching live data from the API |

## API

- `GET /health` returns the service status.
- `GET /forecast` returns `{ "hours": [...], "demand_mw": [...] }` and stores the result in MongoDB.
- `GET /history` returns the peak and average demand of the 5 most recent forecasts, built with a MongoDB aggregation pipeline.

## Run with Docker Compose

```bash
docker compose up --build
```

Then open http://localhost:8080 (frontend) or http://localhost:8000/docs (API docs).

Nginx serves the frontend on port 8080 and proxies `/api/*` to the backend container, so the frontend uses relative URLs in Docker and `http://127.0.0.1:8000` when opened locally from disk.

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

## Frontend structure

| File            | Purpose                                                        |
| --------------- | -------------------------------------------------------------- |
| `index.html`    | Welcome / landing page with live backend status and dashboard  |
| `forecast.html` | Full-page 24-hour demand chart (Chart.js)                      |
| `history.html`  | Table of the 5 most recent forecasts                           |
| `styles.css`    | Shared responsive stylesheet for all pages                     |
| `script.js`     | Dashboard behaviour, slideshow, validation, and UI controls    |
| `config.js`     | Chooses `http://127.0.0.1:8000` locally or `/api` behind Nginx |
| `nginx.conf`    | Nginx config: static files + `/api` reverse proxy              |

## Tests and formatting

```bash
cd backend
python -m pytest     # unit tests (Arrange-Act-Assert)
python -m black .    # code formatting
```

## Roadmap

- [x] `/history` endpoint using a MongoDB aggregation pipeline
- [x] History page in the frontend showing past forecasts
- [x] Responsive dashboard, forms, tables, and interactive gallery
- [ ] Train a real time-series model (scikit-learn) on South African load data
- [ ] Load-shedding stage as a model feature
- [ ] Deploy online with MongoDB Atlas

## Author

Karabo ([@kaybee574](https://github.com/kaybee574))
