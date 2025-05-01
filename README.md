# Neighborhood Library System

A library management system built with gRPC, PostgreSQL, FastAPI and React.

> **Note**: For detailed development guidelines, testing information, and advanced workflows, see [DEVELOPMENT.md](DEVELOPMENT.md).

## Architecture

The system uses a microservices architecture with the following components:

- **Backend**: gRPC server with PostgreSQL database
- **API Gateway**: FastAPI REST proxy that converts REST calls to gRPC
- **Frontend**: React application with TypeScript and Material UI
- **Database**: PostgreSQL for data persistence

## Project Structure

```bash
.
├── backend/            # gRPC server implementation
├── proto/              # Protocol buffer definitions
├── proxy/              # FastAPI REST proxy
├── frontend/           # React frontend
├── docker/             # Docker configuration files
│   └── postgres/       # PostgreSQL initialization scripts
└── docker-compose.yml  # Docker compose configuration
```

## Setup & Running

### Prerequisites

- Docker and Docker Compose
- Python 3.9+ (for development)
- Node.js 16+ (for frontend development)

### Running with Docker

The recommended way to run the application is using Docker Compose:

- Start all services:

```bash
docker-compose up -d
```

- Stop all services:

```bash
docker-compose down
```

- View logs for a specific service:

```bash
docker-compose logs -f [service_name]  # e.g., docker-compose logs -f backend
```

-g Rebuild services after code changes:

```bash
docker-compose build [service_name]  # e.g., docker-compose build backend
docker-compose up -d
```

### Docker Services Configuration

The Docker Compose setup includes:

- **db**: PostgreSQL database

  - Port: 5432 (mapped to host)
  - Credentials: library_user/library_pass
  - Database: library_db
  - Initialization scripts mounted from ./docker/postgres/init.sql

- **backend**: Python gRPC server

  - Port: 50051 (mapped to host)
  - Depends on: db (with healthcheck)
  - Environment: Configured to connect to the database

- **proxy**: FastAPI REST API

  - Port: 8000 (mapped to host)
  - Depends on: backend (with healthcheck)
  - Provides REST API that communicates with the gRPC backend

- **frontend**: React application
  - Port: 3000 (mapped to host)
  - Live reload enabled with volume mounts
  - Depends on: proxy

### Services

After starting the application with Docker Compose, the following services will be available:

- **gRPC Server:** Internal service (not directly accessible)
- **REST API:** <http://localhost:8000>
- **Frontend:** <http://localhost:3000>
- **API Documentation:** <http://localhost:8000/docs> (Swagger UI)

### Development Setup

For development purposes, you can run each component separately. See [DEVELOPMENT.md](DEVELOPMENT.md) for detailed instructions on setting up development environments for each component.

## API Documentation

The REST API is available at `http://localhost:8000`. For detailed API documentation including request/response examples, schemas, and interactive testing, please use the Swagger UI:

- **Swagger UI:** [http://localhost:8000/docs](http://localhost:8000/docs)

## Database Schema

The system uses a PostgreSQL database with the following main tables. For the complete schema definition, see [`docker/postgres/init.sql`](docker/postgres/init.sql).

| Table       | Key Fields                                                                            | Description                                   |
| ----------- | ------------------------------------------------------------------------------------- | --------------------------------------------- |
| **Books**   | `id`, `title`, `author`, `isbn`, `published_year`, `total_copies`, `available_copies` | Stores information about books in the library |
| **Members** | `id`, `name`, `email`, `phone`, `address`, `membership_date`, `active`                | Stores information about library members      |
| **Borrows** | `id`, `book_id`, `member_id`, `borrow_date`, `due_date`, `return_date`                | Tracks book borrowing activity                |

All tables include `created_at` and `updated_at` timestamps.

### Database Initialization

The database schema is automatically created when the PostgreSQL container starts using the initialization script in `docker/postgres/init.sql`.

## gRPC Service Definitions

The system uses gRPC for communication between the backend server and the API gateway. The service definitions are in [`proto/library.proto`](proto/library.proto) and include:

### Main Services

- **BookService**: Manages book operations (create, get, list, update, delete)
- **MemberService**: Manages member operations (create, get, list, update, delete)
- **BorrowService**: Manages borrowing operations (borrow, return, list)

### Message Types

- **Book**: Represents a book in the library
- **Member**: Represents a library member
- **Borrow**: Represents a borrowing record

For detailed API definitions, see the proto file and the Swagger documentation at <http://localhost:8000/docs>.

## Code Quality

This project uses pre-commit hooks and various linting tools to ensure code quality. For detailed information on code quality tools and practices, see the [Code Quality section in DEVELOPMENT.md](DEVELOPMENT.md#code-quality-and-linting).
