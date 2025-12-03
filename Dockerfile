# Multi-stage build để tối ưu kích thước
FROM node:18-alpine AS build

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build React app
RUN npm run build

# Production stage với Nginx
FROM nginx:alpine

# Copy built React app
COPY --from=build /app/build /usr/share/nginx/html

# Copy Nginx config
COPY src/docker/nginx.conf /etc/nginx/conf.d/nginx.conf

# Copy SSL certificates (sẽ được mount từ host)
RUN mkdir -p /etc/letsencrypt/live/chuky.vttu.edu.vn

# Expose port
EXPOSE 3210

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
