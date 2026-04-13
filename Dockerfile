# Dockerfile for Coagulation Buddy (BCB) Application
# Multi-stage build using Alpine for both stages

FROM node:20-alpine AS builder
WORKDIR /app

# Install build dependencies
RUN apk add --no-cache libc6-compat openssl

# Install all dependencies
COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

# Generate Prisma client for Alpine
RUN npx prisma generate

# Debug: Check schema and generated types
RUN echo "=== SCHEMA CHECK ===" && \
    cat prisma/schema.prisma | grep -A 3 "type AnticoagulantWorkflow" && \
    echo "=== GENERATED TYPES ===" && \
    cat node_modules/.prisma/client/index.d.ts | grep -B 2 -A 8 "allowTesting:" | head -15

# Build the Next.js application
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
RUN rm -rf .next tsconfig.tsbuildinfo node_modules/.cache
RUN npm run build

# Production image
FROM node:20-alpine AS runner
WORKDIR /app

# Install runtime dependencies for Prisma
RUN apk add --no-cache libc6-compat openssl libssl3

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy necessary files
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy package files and install production dependencies
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
RUN npm ci --only=production

# Copy Prisma files and regenerate for Alpine Linux runtime
COPY --from=builder /app/prisma ./prisma
RUN npx prisma generate

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
