import { useEffect, useState } from "react";
import { Button, Stack, Text, Title } from "@mantine/core";
import { getMyRatings } from "../api";
import BookGrid from "./BookGrid";

export default function MyRatings({ profile, onSelect, onNeedLogin }) {
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    setState({ data: null, error: null });
    getMyRatings(profile.profile_id)
      .then((data) => !cancelled && setState({ data, error: null }))
      .catch((e) => !cancelled && setState({ data: null, error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [profile]);

  if (!profile) {
    return (
      <Stack align="center" gap="md" py="xl">
        <Title order={2}>My ratings</Title>
        <Text c="dimmed" ta="center" maw={460}>Sign in to see the books you have rated.</Text>
        <Button onClick={onNeedLogin}>Sign in</Button>
      </Stack>
    );
  }

  const count = state.data ? state.data.length : 0;

  return (
    <Stack gap="xl">
      <Title order={2}>{state.data ? `${profile.username}'s ratings (${count})` : "My ratings"}</Title>
      <BookGrid
        books={state.data}
        loading={!state.data && !state.error}
        error={state.error}
        onSelect={onSelect}
        emptyText="You have not rated any books yet. Open a book and click the stars."
      />
    </Stack>
  );
}
