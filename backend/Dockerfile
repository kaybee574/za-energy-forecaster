# Start from a small official Python image.
FROM python:3.12-slim

# Work inside /app in the container.
WORKDIR /app

# Install packages first (Docker caches this step).
# Explicit timeout/retries so slow or flaky networks do not fail the build.
COPY requirements.txt .
RUN pip install --no-cache-dir --timeout 120 --retries 10 -r requirements.txt

# Copy our code in and start the API on port 8000.
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]