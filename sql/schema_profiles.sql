-- Demo profiles (username only, no passwords) and their ratings.
-- Kept separate from the dataset's users/ratings tables so evaluation data is untouched.

CREATE TABLE IF NOT EXISTS profiles (
    profile_id  SERIAL PRIMARY KEY,
    username    TEXT NOT NULL UNIQUE,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profile_ratings (
    profile_id  INT NOT NULL REFERENCES profiles (profile_id) ON DELETE CASCADE,
    book_id     INT NOT NULL REFERENCES books (book_id),
    rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    rated_at    TIMESTAMP NOT NULL DEFAULT now(),
    PRIMARY KEY (profile_id, book_id)
);

CREATE INDEX IF NOT EXISTS idx_profile_ratings_book_id ON profile_ratings (book_id);
