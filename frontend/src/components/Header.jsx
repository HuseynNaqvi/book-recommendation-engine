import { Button, Group, SegmentedControl, Text, Title } from "@mantine/core";

export default function Header({ view, onView, profile, onLoginClick, onLogout }) {
  return (
    <Group className="masthead" justify="space-between" wrap="wrap" gap="md" mb="md">
      <Title order={3}><svg aria-hidden="true" width="34" height="34" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M18 29Q12 25 2 26V8Q10 7 18 13Q26 7 34 8V26Q24 25 18 29ZM18 13V29M6 5Q12 5 18 10Q24 5 30 5"/></svg> Book Recommender</Title>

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
        <Button variant="filled" size="sm" onClick={onLoginClick}>Sign in</Button>
      )}
    </Group>
  );
}
