import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@mantine/core/styles.css";
import "./index.css";
import { MantineProvider, createTheme } from "@mantine/core";
import App from "./App.jsx";

const theme = createTheme({
  primaryColor: "orange",
  fontFamily: "Inter, sans-serif",
  headings: { fontFamily: '"Playfair Display", serif' },
  defaultRadius: "md",
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="dark">
      <App />
    </MantineProvider>
  </StrictMode>
);
