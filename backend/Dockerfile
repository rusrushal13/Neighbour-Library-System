FROM python:3.9-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy proto files first
COPY proto/library.proto proto/

# Generate gRPC code directly in the container
RUN python -m grpc_tools.protoc \
    -I./proto \
    --python_out=. \
    --grpc_python_out=. \
    ./proto/library.proto

# Make sure the proto files are in the Python path
ENV PYTHONPATH="${PYTHONPATH}:/app"

# Now copy the rest of the application code
COPY backend/server.py .
COPY backend/models/ models/
COPY backend/services/ services/
COPY backend/entrypoint.sh .

# Set Python path to include the app directory
ENV PYTHONPATH=/app

# Expose gRPC port
EXPOSE 50051

# Make entrypoint script executable
RUN chmod +x entrypoint.sh

# Use our custom entrypoint script
CMD ["./entrypoint.sh"]
