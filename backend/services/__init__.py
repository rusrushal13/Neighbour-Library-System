# Initialize services package
import os
import sys

# Add the parent directory to Python path to enable relative imports
service_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if service_dir not in sys.path:
    sys.path.append(service_dir)
