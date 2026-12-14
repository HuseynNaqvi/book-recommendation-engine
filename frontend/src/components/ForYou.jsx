import { useEffect, useState } from "react";
import { Button, Stack, Text, Title } from "@mantine/core";
import { getForYou } from "../api";
import BookGrid from "./BookGrid";

export default function ForYou({ profile, onSelect, onNeedLogin }) {
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    setState({ data: null, error: null });
    getForYou(profile.profile_id)
      .then((data) => !cancelled && setState({ data, error: null }))
      .catch((e) => !cancelled && setState({ data: null, error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [profile]);

  if (!profile) {
    return (
      <Stack align="center" gap="md" py="xl">
        <Title order={2}>Picks just for you</Title>
        <Text c="dimmed" ta="center" maw={460}>
          Sign in with a username, rate a few books you have read, and this page fills up with
          recommendations based on your ratings.
        </Text>
        <Button onClick={onNeedLogin}>Sign in</Button>
      </Stack>
    );
  }

  const empty = state.data && state.data.length === 0;

  return (
    <Stack gap="xl">
      <Title order={2}>Picks for {profile.username}</Title>
      {empty ? (
        <Text c="dimmed">
          Nothing yet. Rate a few books you have read (open any book and use the stars), then come back.
        </Text>
      ) : (
        <BookGrid
          books={state.data}
          loading={!state.data && !state.error}
          error={state.error}
          onSelect={onSelect}
        />
      )}
    </Stack>
  );
}
