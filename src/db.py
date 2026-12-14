import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine

# Find .env in the project root, no matter where the importing file runs from.
# On a host there is no .env file, so this does nothing there.
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

database_url = os.getenv("DATABASE_URL")

if database_url:
    # Hosts hand out postgres:// or postgresql:// URLs; SQLAlchemy needs the driver named
    if database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql+psycopg2://", 1)
    elif database_url.startswith("postgresql://"):
        database_url = database_url.replace("postgresql://", "postgresql+psycopg2://", 1)
else:
    host = os.getenv("POSTGRES_HOST")
    port = os.getenv("POSTGRES_PORT")
    dbname = os.getenv("POSTGRES_DB")
    user = os.getenv("POSTGRES_USER")
    password = os.getenv("POSTGRES_PASSWORD")
    database_url = f"postgresql+psycopg2://{user}:{password}@{host}:{port}/{dbname}"

# pool_pre_ping reconnects cleanly if the host restarted the database connection
engine = create_engine(database_url, pool_pre_ping=True)
