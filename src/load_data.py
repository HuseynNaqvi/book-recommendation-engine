import os
import pandas as pd
import psycopg2
from dotenv import load_dotenv
from sqlalchemy import create_engine

#WARNING: RERUNNING THE SCRIPT ALSO EMPTIES RECOMMENDATIONS TABLE

load_dotenv()

host=os.getenv("POSTGRES_HOST")
port=os.getenv("POSTGRES_PORT")
dbname=os.getenv("POSTGRES_DB")
user=os.getenv("POSTGRES_USER")
password=os.getenv("POSTGRES_PASSWORD")

conn = psycopg2.connect(
    host=host, 
    port=port, 
    dbname=dbname, 
    user=user, 
    password=password
)

cur = conn.cursor()

engine = create_engine(
    f'postgresql+psycopg2://{user}:{password}@{host}:{port}/{dbname}'
)

cur.execute('TRUNCATE books, users, ratings, recommendations CASCADE')

conn.commit()

book_cols = [
    'book_id',
    'goodreads_book_id',
    'title',
    'original_title',
    'authors',
    'original_publication_year',
    'language_code',
    'average_rating',
    'ratings_count',
    'image_url',
    'small_image_url'
]

data = pd.read_csv('data/raw/books.csv', usecols=book_cols)

books = data[book_cols]

books['original_publication_year'] = books['original_publication_year'].astype('Int64')

books.to_sql(
    name='books',
    con=engine,
    if_exists='append',
    index=False
)

users = pd.read_csv('data/raw/ratings.csv', usecols=['user_id']).drop_duplicates()

users.to_sql(
    name='users',
    con=engine,
    if_exists='append',
    index=False
)

with open('data/raw/ratings.csv') as f:
    cur.copy_expert(
        "COPY ratings (user_id, book_id, rating) FROM STDIN WITH CSV HEADER",
        f
    )
conn.commit()

for table in ['books', 'users', 'ratings']:
    cur.execute(f'SELECT COUNT(*) FROM {table}')
    print(table, cur.fetchone()[0])

cur.close()
conn.close()