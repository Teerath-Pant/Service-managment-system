FROM node:24-slim AS builder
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
RUN cd apps/franchise && pnpm run build

FROM nginx:alpine AS runner
COPY --from=builder /app/apps/franchise/dist /usr/share/nginx/html
COPY apps/franchise/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
