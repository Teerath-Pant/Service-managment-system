# The user app is a TanStack Start SSR build: dist/client (static) + dist/server
# (fetch handler). It needs Node at runtime, so there is no nginx stage here.
FROM node:24-slim
RUN npm install -g pnpm
WORKDIR /app
ENV SKIP_ENV_VALIDATION=1

COPY . .
RUN --mount=type=cache,target=/pnpm-store pnpm install --store-dir /pnpm-store

ARG VITE_SERVER_URL
ENV VITE_SERVER_URL=${VITE_SERVER_URL}
ARG VITE_PARTNER_URL
ENV VITE_PARTNER_URL=${VITE_PARTNER_URL}
ENV NODE_ENV=production
RUN cd apps/user && pnpm run build

ENV PORT=80
EXPOSE 80
WORKDIR /app/apps/user
CMD ["node", "serve.mjs"]
