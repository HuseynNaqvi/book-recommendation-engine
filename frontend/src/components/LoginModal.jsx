import { useState } from "react";
import { Button, Modal, Stack, Text, TextInput } from "@mantine/core";
import { loginProfile } from "../api";

export default function LoginModal({ opened, onClose, onLogin }) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (username.trim().length < 2) {
      setError("Pick a username with at least 2 characters.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const profile = await loginProfile(username);
      onLogin(profile);
      setUsername("");
    } catch (e) {
      setError("Could not sign in. Is the API running?");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Sign in" centered>
      <Stack gap="sm">
        <Text size="sm" c="dimmed">
          Pick any username. New names create a profile. This is a demo sign-in with no
          password, so anyone who knows a username can see its ratings.
        </Text>
        <TextInput
          label="Username"
          value={username}
          onChange={(e) => setUsername(e.currentTarget.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          data-autofocus
        />
        {error && <Text size="sm" c="red">{error}</Text>}
        <Button onClick={submit} loading={busy}>Continue</Button>
      </Stack>
    </Modal>
  );
}
