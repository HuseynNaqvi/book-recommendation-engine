import { SimpleGrid, Skeleton, Text } from "@mantine/core";
import BookCard from "./BookCard";

const COLS = { base: 2, sm: 3, md: 4, lg: 5 };

export default function BookGrid({ books, loading, error, onSelect, emptyText = "Nothing found." }) {
  if (error) return <Text c="red">Could not load books: {error}</Text>;
  if (loading) {
    return (
      <SimpleGrid cols={COLS} spacing="lg">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} height={340} radius="md" />
        ))}
      </SimpleGrid>
    );
  }
  if (!books || books.length === 0) return <Text c="dimmed">{emptyText}</Text>;
  return (
    <SimpleGrid cols={COLS} spacing="lg">
      {books.map((b) => (
        <BookCard key={b.book_id} book={b} onSelect={onSelect} />
      ))}
    </SimpleGrid>
  );
}
