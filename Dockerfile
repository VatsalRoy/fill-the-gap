# fill the gap - model API (+ the website as a fallback) in one container.
# Works on Google Cloud Run (and any Docker host). Cloud Run sets $PORT; locally it defaults to 8080.

# 1) build the React site (optional: also served at / if you open the API URL directly)
FROM node:20-slim AS web
WORKDIR /web
COPY web/package*.json ./
RUN npm install --no-audit --no-fund
COPY web/ ./
RUN npm run build

# 2) the Python server
FROM python:3.11-slim
WORKDIR /app
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu
COPY server/requirements.txt server/requirements.txt
RUN pip install --no-cache-dir -r server/requirements.txt
COPY ftg/ ftg/
COPY server/ server/
COPY data/tokenizer/ data/tokenizer/
COPY --from=web /web/dist web/dist

# checkpoints are downloaded from your Hugging Face model repo when the server starts
ENV FTG_HF_REPO=vatsal-roy-29/fill-the-gap \
    HF_HOME=/tmp/hf \
    FTG_COUNTER_FILE=/tmp/counter.json \
    FTG_THREADS=1
CMD ["sh", "-c", "uvicorn server.main:app --host 0.0.0.0 --port ${PORT:-8080}"]