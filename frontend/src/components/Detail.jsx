import { useEffect, useState } from "react";
import { Badge, Box, Button, Group, Stack, Text, Title } from "@mantine/core";
import { getRecommendations } from "../api";
import { splitTitle } from "../utils";
import { Cover } from "./BookCard";
import BookGrid from "./BookGrid";

export default function Detail({ bookId, onBack, onSelect }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError(null);
    window.scrollTo({ top: 0 });
    getRecommendations(bookId)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [bookId]);

  const book = data?.book;
  const parts = book ? splitTitle(book.title) : null;

  return (
    <Stack gap="xl">
      <Button variant="subtle" onClick={onBack} w="fit-content">← Back to search</Button>

      {book && (
        <Group align="flex-start" gap="xl" wrap="wrap">
          <Box w={{ base: 150, sm: 220 }}>
            <Cover book={book} radius="md" />
          </Box>
          <Stack gap="xs" style={{ flex: 1, minWidth: 240 }}>
            <Title order={1}>{parts.title}</Title>
            {parts.series && <Text c="dimmed">{parts.series}</Text>}
            <Text size="lg">{book.authors}</Text>
            <Group gap="xs">
              <Badge variant="light" color="orange" size="lg">★ {Number(book.average_rating).toFixed(2)}</Badge>
              {book.original_publication_year && (
                <Badge variant="outline" color="gray" size="lg">{book.original_publication_year}</Badge>
              )}
            </Group>
            <Text c="dimmed" maw={520} mt="sm">
              Recommendations come from item-based collaborative filtering: books that
              the same readers tended to rate highly, learned from about 6 million ratings.
            </Text>
          </Stack>
        </Group>
      )}

      <Title order={2}>Readers also liked</Title>
      <BookGrid
        books={data?.recommendations}
        loading={!data && !error}
        error={error}
        onSelect={onSelect}
      />
    </Stack>
  );
}
