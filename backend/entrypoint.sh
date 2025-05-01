#!/bin/bash
set -e

# Start the server
echo "Starting server..."
exec python -u server.py
