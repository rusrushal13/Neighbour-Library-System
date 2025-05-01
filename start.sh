#!/bin/bash

# Start the Neighborhood Library System

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo "Docker is not running. Please start Docker and try again."
  exit 1
fi

# Start the services with Docker Compose
echo "Starting all services..."
docker-compose up -d

# Wait for services to be ready
echo "Waiting for services to start..."
sleep 10

# Check if the services are running
echo "Checking services..."
if docker-compose ps | grep -q "Up"; then
  echo "Services are up and running!"
  echo ""
  echo "The following services are available:"
  echo "- REST API: http://localhost:8000"
  echo "- API Documentation: http://localhost:8000/docs"
  echo "- Frontend: http://localhost:3000"
  echo ""
  echo "To stop the services, run: docker-compose down"
else
  echo "One or more services failed to start. Check logs with: docker-compose logs"
fi
