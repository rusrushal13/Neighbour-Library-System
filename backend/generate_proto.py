#!/usr/bin/env python3
"""
Script to generate gRPC Python code from the proto file.
This ensures tests can be run locally without container.
"""

import subprocess
import sys
from pathlib import Path


def generate_proto_files():
    """Generate the Python files from the proto definition."""
    print("Checking for gRPC generated files...")

    # Get the absolute path to the project root directory
    project_root = Path(__file__).parent.parent.absolute()
    backend_dir = Path(__file__).parent.absolute()

    # Check if the proto files already exist
    library_pb2_path = backend_dir / "library_pb2.py"
    library_pb2_grpc_path = backend_dir / "library_pb2_grpc.py"

    if library_pb2_path.exists() and library_pb2_grpc_path.exists():
        print("Proto files already exist. Skipping generation.")
        return True

    print("Proto files not found. Generating from .proto definition...")

    # Ensure grpc_tools is installed
    try:
        from importlib.util import find_spec

        if find_spec("grpc_tools") is None:
            raise ImportError("grpc_tools not found")
    except ImportError:
        print("grpc_tools not found. Installing...")
        install_result = subprocess.run(
            [sys.executable, "-m", "pip", "install", "grpcio-tools"],
            check=False,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        if install_result.returncode != 0:
            print(f"Failed to install grpcio-tools: {install_result.stderr.decode()}")
            return False
        print("grpcio-tools installed successfully.")

    # Path to the proto file
    proto_file = project_root / "proto" / "library.proto"
    if not proto_file.exists():
        print(f"Error: Proto file not found at {proto_file}")
        return False

    # Generate the Python code
    proto_cmd = [
        sys.executable,
        "-m",
        "grpc_tools.protoc",
        f"-I{project_root}",
        f"--python_out={backend_dir}",
        f"--grpc_python_out={backend_dir}",
        f"{proto_file}",
    ]

    print(f"Running command: {' '.join(proto_cmd)}")
    result = subprocess.run(
        proto_cmd,
        check=False,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )

    if result.returncode != 0:
        print(f"Failed to generate proto files: {result.stderr.decode()}")
        return False

    print("Successfully generated gRPC Python files.")
    return True


if __name__ == "__main__":
    # Run the generator when script is executed directly
    success = generate_proto_files()
    sys.exit(0 if success else 1)
