import { useState } from "react";
import { Container } from "@mantine/core";
import Detail from "./components/Detail";
import Discover from "./components/Discover";
import ForYou from "./components/ForYou";
import Header from "./components/Header";
import LoginModal from "./components/LoginModal";
import MyRatings from "./components/MyRatings";

const STORAGE_KEY = "bookrec_profile";

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveProfile(profile) {
  try {
    if (profile) localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable: the profile just won't persist */
  }
}

export default function App() {
  const [profile, setProfile] = useState(loadProfile);
  const [view, setView] = useState("discover");
  const [selected, setSelected] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);

  const changeView = (v) => {
    setSelected(null);
    setView(v);
  };

  const handleLogin = (p) => {
    setProfile(p);
    saveProfile(p);
    setLoginOpen(false);
  };

  const handleLogout = () => {
    setProfile(null);
    saveProfile(null);
  };

  const openLogin = () => setLoginOpen(true);

  let content;
  if (selected !== null) {
    content = (
      <Detail
        bookId={selected}
        profile={profile}
        onBack={() => setSelected(null)}
        onSelect={setSelected}
        onNeedLogin={openLogin}
      />
    );
  } else if (view === "foryou") {
    content = <ForYou profile={profile} onSelect={setSelected} onNeedLogin={openLogin} />;
  } else if (view === "ratings") {
    content = <MyRatings profile={profile} onSelect={setSelected} onNeedLogin={openLogin} />;
  } else {
    content = <Discover onSelect={setSelected} />;
  }

  return (
    <Container size="xl" py="lg">
      <Header
        view={view}
        onView={changeView}
        profile={profile}
        onLoginClick={openLogin}
        onLogout={handleLogout}
      />
      {content}
      <LoginModal opened={loginOpen} onClose={() => setLoginOpen(false)} onLogin={handleLogin} />
    </Container>
  );
}
