// Central API base URL.
// - Opened directly from disk (file://): talk straight to local FastAPI.
// - Served by Nginx (Docker / Codespaces): use relative /api (proxied to backend).
const API_BASE =
  window.location.protocol === "file:" ? "http://127.0.0.1:8000" : "/api";
