import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from src.db import engine

app = FastAPI(title="Book Recommendation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip().rstrip("/") for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",") if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)

BOOK_FIELDS = "book_id, title, authors, image_url, average_rating, original_publication_year"


def rows(sql, **params):
    with engine.connect() as conn:
        result = conn.execute(text(sql), params)
        return [dict(r) for r in result.mappings()]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/books/search")
def search_books(q: str, limit: int = 20):
    return rows(
        f"SELECT {BOOK_FIELDS} FROM books "
        "WHERE title ILIKE :pattern OR authors ILIKE :pattern "
        "ORDER BY ratings_count DESC LIMIT :limit",
        pattern=f"%{q}%", limit=limit,
    )


@app.get("/books/popular")
def popular_books(limit: int = 20):
    return rows(
        f"SELECT {BOOK_FIELDS} FROM books ORDER BY ratings_count DESC LIMIT :limit",
        limit=limit,
    )


@app.get("/books/{book_id}/recommendations")
def recommendations(book_id: int):
    book = rows(f"SELECT {BOOK_FIELDS} FROM books WHERE book_id = :id", id=book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    recs = rows(
        "SELECT b.book_id, b.title, b.authors, b.image_url, b.average_rating, "
        "b.original_publication_year, r.rec_rank, r.score "
        "FROM recommendations r JOIN books b ON b.book_id = r.recommended_book_id "
        "WHERE r.book_id = :id ORDER BY r.rec_rank",
        id=book_id,
    )
    return {"book": book[0], "recommendations": recs}

from backend.users import router as users_router  # noqa: E402

app.include_router(users_router)
