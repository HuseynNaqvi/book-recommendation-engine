import { Button, Group, SegmentedControl, Text, Title } from "@mantine/core";

export default function Header({ view, onView, profile, onLoginClick, onLogout }) {
  return (
    <Group justify="space-between" wrap="wrap" gap="md" mb="md">
      <Title order={3}>📚 Book Recommender</Title>

      <SegmentedControl
        value={view}
        onChange={onView}
        data={[
          { label: "Discover", value: "discover" },
          { label: "For you", value: "foryou" },
          { label: "My ratings", value: "ratings" },
        ]}
      />

      {profile ? (
        <Group gap="xs">
          <Text size="sm">{profile.username}</Text>
          <Button variant="subtle" color="gray" size="xs" onClick={onLogout}>Sign out</Button>
        </Group>
      ) : (
        <Button variant="light" size="xs" onClick={onLoginClick}>Sign in</Button>
      )}
    </Group>
  );
}
