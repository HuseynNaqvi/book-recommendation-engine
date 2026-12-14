# Book Recommendation Engine

[Try the live demo](https://book-engine-ep6q.onrender.com) · [Explore the API](https://book-recommendation-engine-80wt.onrender.com/docs) · [View evaluation results](docs/results.csv)

[![Book Recommender homepage with title and author search and the five most-rated books](docs/homepage.png)](https://book-engine-ep6q.onrender.com)

Find books similar to a favorite title or rate several books to get a personalized reading list. The engine uses **5,976,479 ratings from 53,424 readers** to identify similarities among **10,000 books** in the [Goodbooks-10k dataset](https://github.com/zygmuntz/goodbooks-10k).

Try searching for *Animal Farm* and opening George Orwell’s book. Under **Readers also liked**, you’ll find titles such as *1984* and *Lord of the Flies*. To try **For you**, sign in with a demo username and rate a few books.

> Demo profiles use only a username. Anyone who enters the same name can access and change its ratings. Use a fictional name.

## How recommendations work

1. **Learn book similarities offline.** Each book is represented by a column of reader ratings in a sparse matrix. The model normalizes each column and computes cosine similarity between books. Two books score highly when many of the same readers give them similar ratings.
2. **Store the closest matches.** After evaluation, the model uses the full dataset to find each book’s 10 nearest neighbors. PostgreSQL stores the resulting 100,000 ranked pairs. FastAPI can serve a book’s recommendations with a database query.
3. **Personalize the ranking.** For each candidate, the API sums the user’s star rating for each rated book multiplied by its similarity to the candidate. It excludes books the user has already rated. New ratings change the ranking without retraining the model.

The **match percentage** on a book page is cosine similarity expressed as a percentage. It does not estimate the probability that a reader will like the book.

## Offline evaluation

The ratings-based model achieved **21.77% Precision@10**, about **2.75×** the strongest popularity baseline. On average, 2.18 of its 10 suggestions were books the reader had rated at least four stars in the held-out data.

| Ranking method | Precision@10 | Recall@10 |
| --- | ---: | ---: |
| Item-based collaborative filtering with star ratings | **21.77%** | **14.46%** |
| Item-based collaborative filtering with binary interactions | 20.46% | 13.57% |
| Most ratings | 7.91% | 5.23% |
| Highest mean rating, at least 100 training ratings | 0.12% | 0.08% |

The [split notebook](notebooks/01_split_baseline.ipynb) reserves 20% of ratings for testing, stratified by reader, with seed 42. It samples 5,000 readers who each have at least two held-out ratings of four stars or higher. The [model notebook](notebooks/02_models.ipynb) excludes training books from each reader’s recommendations and averages both metrics across readers.

- **Precision@10** measures how many of the ten suggestions were relevant, divided by ten.
- **Recall@10** measures what fraction of each reader’s relevant test books appeared in the ten suggestions.

The offline evaluation scores the full catalog. The live **For you** feature draws candidates from the stored top ten neighbors of each rated book. Its results can differ from the offline scores.

## Run locally

Use Python 3.12, Node.js 22.24 with npm, and Docker. The steps below assume Bash and a fresh local PostgreSQL database.

### 1. Install dependencies

```bash
git clone https://github.com/HuseynNaqvi/book-recommendation-engine.git
cd book-recommendation-engine
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
mkdir -p data/raw
```

Set a unique, URL-safe local password in `.env`. Keep the example database name, user and port for the commands below. Leave `DATABASE_URL` unset so the notebooks and API use the same local database as the loader.

### 2. Create the database

```bash
docker run -d --name book_db --env-file .env \\
  -p 127.0.0.1:5432:5432 \\
  -v book_pgdata:/var/lib/postgresql/data postgres:16

until docker exec book_db pg_isready -h 127.0.0.1 -U books -d book_engine; do sleep 2; done
docker exec -i book_db psql -U books -d book_engine -v ON_ERROR_STOP=1 < sql/schema.sql
docker exec -i book_db psql -U books -d book_engine -v ON_ERROR_STOP=1 < sql/schema_profiles.sql
```

For subsequent sessions, start the existing container with `docker start book_db`.

### 3. Load the data and generate recommendations

Download [books.csv](https://github.com/zygmuntz/goodbooks-10k/blob/master/books.csv) and [ratings.csv](https://github.com/zygmuntz/goodbooks-10k/blob/master/ratings.csv) using GitHub’s **Download raw file** option. Place both in `data/raw/`. The loader expects the ratings columns in the order `user_id,book_id,rating`.

> [!WARNING]
> Run the loader only on a database you intend to reset. It truncates books, users, ratings and recommendations with `CASCADE`, which also clears dependent profile ratings. Back up existing data first.

```bash
python src/load_data.py
python -m jupyter lab
```

Run all cells in each notebook in order, using the project environment.

1. [01_split_baseline.ipynb](notebooks/01_split_baseline.ipynb) writes the train, test and evaluation-user Parquet files under `data/`.
2. [02_models.ipynb](notebooks/02_models.ipynb) evaluates the four methods, writes `docs/results.csv` and rebuilds the `recommendations` table.

### 4. Start the API and frontend

From the repository root, run the API with the virtual environment active.

```bash
python -m uvicorn backend.main:app --reload
```

In a second terminal, from the repository root, start the frontend.

```bash
cd frontend
npm ci
npm run dev
```

Open [the app](http://localhost:5173) or [the interactive API docs](http://localhost:8000/docs). Check [popular books](http://localhost:8000/books/popular) and [recommendations for book 1](http://localhost:8000/books/1/recommendations) to verify that both tables are populated. The `/health` route only checks that the API is running.

## Deployment on Render

| Service | Configuration |
| --- | --- |
| PostgreSQL | Populate `books` and `recommendations`, then create the demo tables with [schema_profiles.sql](sql/schema_profiles.sql). Training data stays local. |
| FastAPI web service | Use the repository root. Build with `pip install -r requirements-api.txt` and start with `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`. |
| React static site | Set the root to `frontend`, build with `npm ci && npm run build` and publish `dist`. |

Set `DATABASE_URL` on the API to the same-region internal PostgreSQL URL. Set `ALLOWED_ORIGINS` to the frontend origin, adding `http://localhost:5173` after a comma if needed for development. Set `VITE_API_URL` on the static site to the public API URL without a trailing slash, then rebuild the frontend. Keep database credentials out of the frontend and version control.
