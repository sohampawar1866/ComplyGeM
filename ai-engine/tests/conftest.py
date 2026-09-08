"""
tests/conftest.py

Loads .env before pytest starts collecting tests,
so GROQ_API_KEY is available for the skip condition check.
"""
from pathlib import Path
from dotenv import load_dotenv

# Load .env from the project root (one level up from tests/)
load_dotenv(dotenv_path=Path(__file__).parent.parent / ".env")
