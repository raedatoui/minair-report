# Images for the local stack (compose.yaml). Firebase Hosting does not use this file.
FROM node:26.15.1-slim AS dependencies
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install --global pnpm@12.31.0
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile

FROM dependencies AS workspace
COPY . .

FROM dependencies AS e2e
RUN pnpm exec playwright install --with-deps --only-shell chromium
COPY . .
ENTRYPOINT ["pnpm", "exec", "playwright", "test"]
