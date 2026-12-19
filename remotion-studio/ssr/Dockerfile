FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
  chromium \
  ffmpeg \
  python3 \
  python3-pil \
  && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV PYTHON=python3
# Build from repository root: docker build -f remotion-studio/ssr/Dockerfile .
WORKDIR /app

COPY remotion-studio/package*.json ./remotion-studio/
RUN cd remotion-studio && npm ci

COPY review.py ./
COPY plugins/shorts-forge ./plugins/shorts-forge
COPY projects ./projects
COPY shorts-memory ./shorts-memory
COPY remotion-studio ./remotion-studio

WORKDIR /app/remotion-studio
EXPOSE 8080
CMD ["node", "ssr/remote-render-server.mjs"]
