# Stage 1: Build stage
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

# Install all dependencies
RUN npm ci --omit=dev

# Stage 2: Production stage
FROM node:18-alpine

WORKDIR /usr/src/app

# Set environment to production
ENV NODE_ENV=production

# Copy dependencies from builder
COPY --from=builder /usr/src/app/node_modules ./node_modules

# Copy application source
COPY . .

# Expose application port
EXPOSE 8090

# Non-root user for security
USER node

# Start the application
CMD ["npm", "start"]
