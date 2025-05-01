import logging
import os
import sys
from concurrent import futures

import grpc
import library_pb2_grpc
from models.base import Base, SessionLocal, engine
from services.library_service import LibraryService

# Debug information
logging.basicConfig(level=logging.INFO)
logging.info(f"Python path: {sys.path}")
logging.info(f"Current directory: {os.getcwd()}")
logging.info(f"Directory contents: {os.listdir('.')}")

# Configure logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


def serve():
    try:
        # We've already imported the modules at the top level
        logger.info("Using pre-imported gRPC modules")

        # Create gRPC server
        server = grpc.server(futures.ThreadPoolExecutor(max_workers=10))

        # Initialize database
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")

        # Create database session
        db = SessionLocal()

        try:
            # Add LibraryService to server
            library_service = LibraryService(db)
            library_pb2_grpc.add_LibraryServiceServicer_to_server(
                library_service, server
            )

            # Get port from environment or use default
            port = os.getenv("GRPC_PORT", "50051")
            server.add_insecure_port(f"[::]:{port}")

            # Start server
            server.start()
            logger.info(f"Server started on port {port}")

            # Keep thread alive
            server.wait_for_termination()

        except Exception as e:
            logger.error(f"Error starting server: {str(e)}")
            raise
        finally:
            db.close()
            logger.info("Database connection closed")

    except Exception as e:
        logger.error(f"Critical error: {str(e)}")
        raise


if __name__ == "__main__":
    try:
        serve()
    except KeyboardInterrupt:
        logger.info("Server stopped by user")
    except Exception as e:
        logger.error(f"Server failed: {str(e)}")
        exit(1)
