import { useEffect, useState } from "react";
import { Badge, Box, Button, Group, Rating, Stack, Text, Title } from "@mantine/core";
import { deleteRating, getMyRatings, getRecommendations, rateBook } from "../api";
import { splitTitle } from "../utils";
import { Cover } from "./BookCard";
import BookGrid from "./BookGrid";

export default function Detail({ bookId, profile, onBack, onSelect, onNeedLogin }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [myRating, setMyRating] = useState(0);
  const [rateError, setRateError] = useState(null);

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

  useEffect(() => {
    setMyRating(0);
    setRateError(null);
    if (!profile) return;
    let cancelled = false;
    getMyRatings(profile.profile_id)
      .then((list) => {
        if (cancelled) return;
        const hit = list.find((b) => b.book_id === bookId);
        setMyRating(hit ? hit.my_rating : 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [bookId, profile]);

  const handleRate = async (value) => {
    if (!profile) {
      onNeedLogin();
      return;
    }
    if (!value) return;
    const previous = myRating;
    setMyRating(value);
    setRateError(null);
    try {
      await rateBook(profile.profile_id, bookId, value);
    } catch (e) {
      setMyRating(previous);
      setRateError("Could not save your rating.");
    }
  };

  const handleRemove = async () => {
    try {
      await deleteRating(profile.profile_id, bookId);
      setMyRating(0);
    } catch (e) {
      setRateError("Could not remove your rating.");
    }
  };

  const book = data?.book;
  const parts = book ? splitTitle(book.title) : null;

  return (
    <Stack gap="xl">
      <Button variant="subtle" onClick={onBack} w="fit-content">← Back</Button>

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

            <Stack gap={6} mt="sm">
              <Text fw={600}>{profile ? "Your rating" : "Rate this book"}</Text>
              <Group gap="md">
                <Rating value={myRating} onChange={handleRate} size="xl" />
                {myRating > 0 && (
                  <Button variant="subtle" color="gray" size="xs" onClick={handleRemove}>
                    Remove rating
                  </Button>
                )}
              </Group>
              {!profile && <Text size="sm" c="dimmed">Sign in (top right) to save ratings and get picks just for you.</Text>}
              {rateError && <Text size="sm" c="red">{rateError}</Text>}
            </Stack>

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
