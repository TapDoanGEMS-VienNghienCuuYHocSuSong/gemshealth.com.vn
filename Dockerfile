# ============================================================================
# GEMS HEALTH UNIFIED PRODUCTION DOCKERFILE (Web + Admin + Backend API)
# Chạy trọn bộ trên 1 dịch vụ Google Cloud Run Free Tier (scale-to-zero)
# ============================================================================
FROM node:20-alpine

WORKDIR /app

# Cài dependencies của Backend
COPY backend/package.json backend/package-lock.json* ./backend/
RUN cd backend && npm install --omit=dev

# Copy toàn bộ Backend, Web và Admin
COPY backend/src ./backend/src
COPY backend/supabase ./backend/supabase
COPY backend/scripts ./backend/scripts
COPY web ./web
COPY admin ./admin
COPY cloud-entry.js ./cloud-entry.js

ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

CMD ["node", "cloud-entry.js"]
