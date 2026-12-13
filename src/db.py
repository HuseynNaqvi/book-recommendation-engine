import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine

# Find .env in the project root, no matter where the importing file runs from
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

host = os.getenv("POSTGRES_HOST")
port = os.getenv("POSTGRES_PORT")
dbname = os.getenv("POSTGRES_DB")
user = os.getenv("POSTGRES_USER")
password = os.getenv("POSTGRES_PASSWORD")

engine = create_engine(
    f"postgresql+psycopg2://{user}:{password}@{host}:{port}/{dbname}"
)
