# Node.js 26 LTS 경량 이미지를 기반으로 하는 멀티 스테이지 Dockerfile입니다.
FROM node:26-alpine AS base
WORKDIR /app

# 의존성 설치 스테이지
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci

# 로컬 개발(docker-compose)용 스테이지
FROM deps AS dev
COPY . .
CMD ["npm", "run", "dev"]

# 프로덕션 빌드 스테이지
FROM deps AS builder
COPY . .
RUN npm run build && npm prune --omit=dev

# 프로덕션 실행 전용 최소 이미지 스테이지
FROM node:26-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
USER node

COPY --chown=node:node --from=builder /app/package.json ./
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist

CMD ["node", "dist/index.js"]
