CREATE TABLE IF NOT EXISTS books (
    book_id                    INT PRIMARY KEY,
    goodreads_book_id          INT,
    title                      TEXT NOT NULL,
    original_title             TEXT,
    authors                    TEXT,
    original_publication_year  INT,
    language_code              VARCHAR(30),
    average_rating             FLOAT,
    ratings_count              BIGINT,
    image_url                  TEXT,
    small_image_url            TEXT
);

CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS ratings (
    user_id  INT NOT NULL,
    book_id  INT NOT NULL,
    rating   INT NOT NULL,
    PRIMARY KEY (user_id, book_id),
    FOREIGN KEY (user_id) REFERENCES users (user_id),
    FOREIGN KEY (book_id) REFERENCES books (book_id)
);

CREATE INDEX IF NOT EXISTS idx_ratings_book_id ON ratings (book_id);

CREATE TABLE IF NOT EXISTS recommendations (
    book_id              INT NOT NULL,
    recommended_book_id  INT NOT NULL,
    rec_rank             INT NOT NULL,
    score                FLOAT,
    PRIMARY KEY (book_id, recommended_book_id),
    FOREIGN KEY (book_id) REFERENCES books (book_id),
    FOREIGN KEY (recommended_book_id) REFERENCES books (book_id)
);
