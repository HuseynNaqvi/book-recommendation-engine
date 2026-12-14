from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError

from src.db import engine

router = APIRouter(prefix="/profiles", tags=["profiles"])

BOOK_COLS = (
    "b.book_id, b.title, b.authors, b.image_url, "
    "b.average_rating, b.original_publication_year"
)


class LoginBody(BaseModel):
    username: str = Field(min_length=2, max_length=30)


class RatingBody(BaseModel):
    rating: int = Field(ge=1, le=5)


def rows(sql, **params):
    with engine.connect() as conn:
        result = conn.execute(text(sql), params)
        return [dict(r) for r in result.mappings()]


@router.post("/login")
def login(body: LoginBody):
    """Create the profile if the username is new, otherwise return the existing one."""
    username = body.username.strip().lower()
    if len(username) < 2:
        raise HTTPException(status_code=422, detail="Username too short")
    with engine.begin() as conn:
        conn.execute(
            text("INSERT INTO profiles (username) VALUES (:u) ON CONFLICT (username) DO NOTHING"),
            {"u": username},
        )
        row = conn.execute(
            text("SELECT profile_id, username FROM profiles WHERE username = :u"),
            {"u": username},
        ).mappings().one()
    return dict(row)


@router.put("/{profile_id}/ratings/{book_id}")
def set_rating(profile_id: int, book_id: int, body: RatingBody):
    try:
        with engine.begin() as conn:
            conn.execute(
                text(
                    "INSERT INTO profile_ratings (profile_id, book_id, rating) "
                    "VALUES (:p, :b, :r) "
                    "ON CONFLICT (profile_id, book_id) "
                    "DO UPDATE SET rating = EXCLUDED.rating, rated_at = now()"
                ),
                {"p": profile_id, "b": book_id, "r": body.rating},
            )
    except IntegrityError:
        raise HTTPException(status_code=404, detail="Profile or book not found")
    return {"profile_id": profile_id, "book_id": book_id, "rating": body.rating}


@router.delete("/{profile_id}/ratings/{book_id}")
def delete_rating(profile_id: int, book_id: int):
    with engine.begin() as conn:
        conn.execute(
            text("DELETE FROM profile_ratings WHERE profile_id = :p AND book_id = :b"),
            {"p": profile_id, "b": book_id},
        )
    return {"deleted": True}


@router.get("/{profile_id}/ratings")
def my_ratings(profile_id: int):
    return rows(
        f"SELECT {BOOK_COLS}, pr.rating AS my_rating "
        "FROM profile_ratings pr JOIN books b ON b.book_id = pr.book_id "
        "WHERE pr.profile_id = :p ORDER BY pr.rated_at DESC",
        p=profile_id,
    )


@router.get("/{profile_id}/recommendations")
def personalized(profile_id: int, limit: int = 20):
    """Same idea as the item-based CF model: weight each rated book's neighbours
    by the user's rating, add the scores up, and hide books already rated."""
    return rows(
        f"SELECT {BOOK_COLS}, SUM(pr.rating * r.score) AS affinity "
        "FROM profile_ratings pr "
        "JOIN recommendations r ON r.book_id = pr.book_id "
        "JOIN books b ON b.book_id = r.recommended_book_id "
        "WHERE pr.profile_id = :p "
        "AND r.recommended_book_id NOT IN "
        "(SELECT book_id FROM profile_ratings WHERE profile_id = :p) "
        "GROUP BY b.book_id, b.title, b.authors, b.image_url, "
        "b.average_rating, b.original_publication_year "
        "ORDER BY affinity DESC LIMIT :limit",
        p=profile_id, limit=limit,
    )
