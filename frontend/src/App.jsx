import { useEffect, useState } from "react";
import { Container, Stack, Text, TextInput, Title } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { getPopular, searchBooks } from "./api";
import BookGrid from "./components/BookGrid";
import Detail from "./components/Detail";

export default function App() {
  const [query, setQuery] = useState("");
  const [debounced] = useDebouncedValue(query.trim(), 300);
  const [popular, setPopular] = useState({ data: null, error: null });
  const [results, setResults] = useState({ data: null, error: null, loading: false });
  const [selected, setSelected] = useState(null);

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

  if (selected !== null) {
    return (
      <Container size="xl" py="xl">
        <Detail bookId={selected} onBack={() => setSelected(null)} onSelect={setSelected} />
      </Container>
    );
  }

  const searching = debounced.length >= 2;

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Stack gap="sm" align="center" ta="center" py="xl">
          <Title order={1} fz={{ base: 34, sm: 52 }}>Find your next read</Title>
          <Text c="dimmed" maw={520}>
            Search for a book you loved and get recommendations learned from 6 million reader ratings.
          </Text>
          <TextInput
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
            onSelect={setSelected}
            emptyText="No books match that search."
          />
        ) : (
          <BookGrid
            books={popular.data}
            loading={!popular.data && !popular.error}
            error={popular.error}
            onSelect={setSelected}
          />
        )}
      </Stack>
    </Container>
  );
}
