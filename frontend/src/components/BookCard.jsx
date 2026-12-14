import { useState } from "react";
import { AspectRatio, Badge, Card, Group, Image, Stack, Text } from "@mantine/core";
import { hasCover, splitTitle } from "../utils";

export function Cover({ book, radius = 0 }) {
  const [failed, setFailed] = useState(false);
  const { title } = splitTitle(book.title);
  const show = hasCover(book.image_url) && !failed;
  return (
    <AspectRatio ratio={2 / 3}>
      {show ? (
        <Image src={book.image_url} alt={title} radius={radius} fit="cover" onError={() => setFailed(true)} />
      ) : (
        <div className="cover-fallback">
          <span>{title}</span>
        </div>
      )}
    </AspectRatio>
  );
}

export default function BookCard({ book, onSelect }) {
  const { title, series } = splitTitle(book.title);
  const match = book.score != null ? Math.round(book.score * 100) : null;
  return (
    <Card className="book-card" padding="sm" withBorder onClick={() => onSelect(book.book_id)}>
      <Card.Section>
        <Cover book={book} />
      </Card.Section>
      <Stack gap={4} mt="sm">
        <Text ff="heading" fw={700} lineClamp={2} lh={1.25}>{title}</Text>
        {series && <Text size="xs" c="dimmed" lineClamp={1}>{series}</Text>}
        <Text size="sm" c="dimmed" lineClamp={1}>{book.authors}</Text>
        <Group gap="xs" mt={4}>
          <Badge variant="light" color="orange">★ {Number(book.average_rating).toFixed(2)}</Badge>
          {match != null && <Badge variant="filled" color="teal">{match}% match</Badge>}
          {book.my_rating != null && <Badge variant="filled" color="yellow" c="dark">You: {book.my_rating}★</Badge>}
        </Group>
      </Stack>
    </Card>
  );
}
