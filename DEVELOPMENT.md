# Development Guide

This document provides detailed information for developers working on the Neighborhood Library System.

## Development Environment Setup

### Prerequisites

- Docker and Docker Compose (for containerized development)
- Python 3.9+ (for backend and proxy development)
- Node.js 16+ (for frontend development)

### Component Setup

#### Backend (gRPC Server)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python server.py
```

#### API Gateway (FastAPI)

```bash
cd proxy
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

#### Frontend (React)

```bash
cd frontend
npm install
npm start
```

You can also use the provided script to start the frontend in development mode:

```bash
./start-frontend-dev.sh
```

## Frontend Development

The frontend is built with React, TypeScript, and Material UI.

### Technology Stack

- **React**: A JavaScript library for building user interfaces
- **TypeScript**: For type-safe code
- **Material UI**: For modern, responsive UI components
- **React Router**: For navigation between pages
- **Axios**: For API communication
- **Formik & Yup**: For form handling and validation

### Frontend Structure

- `src/components`: Reusable UI components
- `src/pages`: Page components for different routes
- `src/services`: API services and utility functions
- `src/types`: TypeScript interfaces and types

### Frontend Development Workflow

```bash
# Install dependencies
npm install

# Start development server
npm start

# Create production build
npm run build
```

## Code Quality and Linting

This project uses pre-commit hooks to ensure code quality and consistency across the codebase. The following linting tools are configured:

- **Python**: Black, Ruff, and isort
- **JavaScript/TypeScript**: ESLint and Prettier
- **Docker**: Hadolint
- **Markdown**: markdownlint

### Setting Up Pre-commit Hooks

To set up the pre-commit hooks, run the setup script:

```bash
pre-commit install --install-hooks
```

This script will:

1. Install the required Python packages
2. Install pre-commit hooks
3. Install frontend dependencies

Once installed, the hooks will automatically run when you commit code, ensuring that all code follows the project's standards.

### Running Linters Manually

#### Python Linting

```bash
# Format Python code with Black
black backend/

# Check imports with isort
isort backend/

# Run Ruff for linting
ruff check backend/
```

#### JavaScript/TypeScript Linting

```bash
# Navigate to frontend directory
cd frontend

# Run ESLint
npm run lint

# Fix ESLint issues
npm run lint:fix

# Format with Prettier
npm run format
```

#### Docker Linting

```bash
# Navigate to docker directory
# Run Hadolint
hadolint Dockerfile
```

#### Markdown Linting

```bash
# Navigate to the README directory
# Run markdownlint
markdownlint README.md
```

## Advanced Development Workflows

### Working with Protocol Buffers

When modifying the protocol buffer definitions in `proto/library.proto`, you need to regenerate the gRPC code:

```bash
cd backend
python generate_proto.py
```

### Environment Variables

The application components use environment variables for configuration. Key environment variables include:

- `DATABASE_URL`: Database connection string
- `GRPC_SERVER_ADDRESS`: Address of the gRPC server (used by the proxy)
- `PORT`: Port for services to listen on

For development, you can create `.env` files in the respective component directories.
