import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@mantine/core/styles.css";
import "./index.css";
import { MantineProvider, createTheme } from "@mantine/core";
import App from "./App.jsx";

const theme = createTheme({
  primaryColor: "forest",
  colors: { forest: ["#eef5ee", "#dae8de", "#b6d4c2", "#90b89f", "#67977d", "#43775f", "#245943", "#174632", "#123c2c", "#102f24"] },
  fontFamily: "Inter, sans-serif",
  headings: { fontFamily: '"Playfair Display", serif' },
  defaultRadius: "md",
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MantineProvider theme={theme} forceColorScheme="light">
      <App />
    </MantineProvider>
  </StrictMode>
);
