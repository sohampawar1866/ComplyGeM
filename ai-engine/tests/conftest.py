"""
tests/conftest.py

Loads .env before pytest starts collecting tests,
so GROQ_API_KEY is available for the skip condition check.
"""
from pathlib import Path
from dotenv import load_dotenv

# Load .env from the project root (ComplyGeM/.env)
_ROOT_ENV = Path(__file__).resolve().parent.parent.parent / ".env"
load_dotenv(dotenv_path=_ROOT_ENV)
