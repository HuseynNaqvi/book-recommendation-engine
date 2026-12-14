import { useEffect, useState } from "react";
import { Stack, Text, TextInput, Title } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { getPopular, searchBooks } from "../api";
import BookGrid from "./BookGrid";

export default function Discover({ onSelect }) {
  const [query, setQuery] = useState("");
  const [debounced] = useDebouncedValue(query.trim(), 300);
  const [popular, setPopular] = useState({ data: null, error: null });
  const [results, setResults] = useState({ data: null, error: null, loading: false });

  useEffect(() => {
    getPopular()
      .then((data) => setPopular({ data, error: null }))
      .catch((e) => setPopular({ data: null, error: e.message }));
  }, []);

  useEffect(() => {
    if (debounced.length < 2) {
      setResults({ data: null, error: null, loading: false });
      return;
    }
    let cancelled = false;
    setResults((r) => ({ ...r, loading: true }));
    searchBooks(debounced)
      .then((data) => !cancelled && setResults({ data, error: null, loading: false }))
      .catch((e) => !cancelled && setResults({ data: null, error: e.message, loading: false }));
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  const searching = debounced.length >= 2;

  return (
    <Stack gap="xl">
      <Stack className="hero" gap="sm">
        <Title order={1} fz={{ base: 34, sm: 52 }}>Find your <em>next read</em></Title>
        <Text c="dimmed" maw={520}>
          Search for a book you loved and get recommendations learned from 6 million reader ratings.
        </Text>
        <TextInput
          aria-label="Search by title or author"
          leftSection={<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          placeholder="Search by title or author…"
          size="lg"
          radius="xl"
          w="100%"
          maw={560}
          mt="md"
        />
      </Stack>

      <Title order={2}>{searching ? `Results for “${debounced}”` : "Most-rated books"}</Title>

      {searching ? (
        <BookGrid
          books={results.data}
          loading={results.loading}
          error={results.error}
          onSelect={onSelect}
          emptyText="No books match that search."
        />
      ) : (
        <BookGrid
          books={popular.data}
          loading={!popular.data && !popular.error}
          error={popular.error}
          onSelect={onSelect}
        />
      )}
    </Stack>
  );
}
