#!/bin/bash

# Script deploy tự động
set -e

# Variables
DOCKER_USERNAME="khangchim"
IMAGE_NAME="fontendchukyemail"
VERSION=${1:-latest}
SERVER_HOST="192.168.1.10"
SERVER_USER="Administrator"

echo "🚀 Building and deploying $IMAGE_NAME:$VERSION"

# Build image
echo "📦 Building Docker image..."
docker build -t $DOCKER_USERNAME/$IMAGE_NAME:$VERSION .

# Push to Docker Hub
echo "⬆️ Pushing to Docker Hub..."
docker push $DOCKER_USERNAME/$IMAGE_NAME:$VERSION

# Deploy to server
echo "🚀 Deploying to server..."
ssh $SERVER_USER@$SERVER_HOST "
    docker pull $DOCKER_USERNAME/$IMAGE_NAME:$VERSION
    docker compose -f docker-compose.prod.yml down
    docker compose -f docker-compose.prod.yml up -d
    docker system prune -f
"

echo "✅ Deployment completed!"
sleep 10